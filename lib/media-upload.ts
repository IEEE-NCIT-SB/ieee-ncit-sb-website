/**
 * Media Library multi-upload — shared pure logic + on-device image processing.
 *
 * This module is client-safe: it must not import server-only code (sharp,
 * the S3 client in `@/lib/rustfs`). The server upload ceiling below mirrors
 * `MAX_IMAGE_UPLOAD_BYTES` in `@/lib/rustfs` (asserted equal in tests) —
 * processed files must be under it before they are sent, one per request.
 */

/** Server ceiling for a single (already resized) upload. Keep in sync with rustfs. */
export const MEDIA_UPLOAD_MAX_BYTES = 10 * 1024 * 1024;

/** Largest original a browser may offer; on-device resizing shrinks it under the server ceiling. */
export const CLIENT_MAX_ORIGINAL_BYTES = 25 * 1024 * 1024;

/** Longest edge (px) after on-device downscaling. Never upscales. */
export const MAX_LONG_EDGE_PX = 2560;

/** Simultaneous uploads from one browser (also bounds on-device processing). */
export const UPLOAD_CONCURRENCY = 3;

export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/heic",
  "image/heif",
] as const;

const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".avif", ".heic", ".heif"] as const;

export function normalizeImageType(mimeType: string): string {
  return (mimeType || "")
    .split(";")[0]!
    .trim()
    .toLowerCase()
    .replace(/^image\/jpg$/, "image/jpeg");
}

/** Client/server-safe acceptance check, including HEIC/HEIF by type or extension. */
export function isAcceptedImageType(mimeType: string, filename?: string): boolean {
  const mime = normalizeImageType(mimeType);
  if ((ACCEPTED_IMAGE_TYPES as readonly string[]).includes(mime)) return true;

  const name = (filename || "").trim().toLowerCase();
  const hasImageExt = IMAGE_EXTENSIONS.some((suffix) => name.endsWith(suffix));
  if (!hasImageExt) return false;
  if (!mime || mime === "application/octet-stream") return true;
  if (mime.startsWith("image/") && (name.endsWith(".heic") || name.endsWith(".heif"))) return true;
  return false;
}

export type FileLike = { name: string; type: string; size: number };

export type FileValidation =
  | { ok: true }
  | { ok: false; error: string };

function formatMb(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  return Number.isInteger(mb) ? String(mb) : mb.toFixed(1);
}

/** Validate one picked file against a byte ceiling (client 25 MB, server 10 MB). */
export function validateImageFileInput(
  file: FileLike,
  options: { maxBytes: number },
): FileValidation {
  if (file.size === 0) return { ok: false, error: "This file is empty." };
  if (file.size > options.maxBytes) {
    return {
      ok: false,
      error: `This file is ${formatMb(options.maxBytes)} MB or larger at most — it is ${formatMb(file.size)} MB. Choose a smaller image.`,
    };
  }
  if (!isAcceptedImageType(file.type, file.name)) {
    return {
      ok: false,
      error: `“${file.type || file.name}” is not a supported image. Use JPEG, PNG, WebP, AVIF, or HEIC.`,
    };
  }
  return { ok: true };
}

/** Downscale dimensions so the longest edge fits `maxEdge`; never upscales. */
export function fitWithinBounds(
  width: number,
  height: number,
  maxEdge: number,
): { width: number; height: number; scaled: boolean } {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return { width: 0, height: 0, scaled: false };
  }
  const longest = Math.max(width, height);
  if (!Number.isFinite(maxEdge) || maxEdge <= 0 || longest <= maxEdge) {
    return { width: Math.round(width), height: Math.round(height), scaled: false };
  }
  const scale = maxEdge / longest;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
    scaled: true,
  };
}

export type SettledResult<R> =
  | { status: "fulfilled"; value: R }
  | { status: "rejected"; reason: unknown };

/**
 * Run `worker` over `items` with at most `limit` in flight. Results keep
 * input order and one failure never stops the rest (Promise.allSettled-style).
 */
export async function runWithConcurrency<T, R>(
  items: readonly T[],
  limit: number,
  worker: (item: T, index: number) => Promise<R>,
): Promise<Array<SettledResult<R>>> {
  const results: Array<SettledResult<R>> = new Array(items.length);
  if (items.length === 0) return results;

  const laneCount = Math.max(1, Math.min(Math.floor(limit) || 1, items.length));
  let nextIndex = 0;

  async function lane(): Promise<void> {
    for (;;) {
      const index = nextIndex;
      nextIndex += 1;
      if (index >= items.length) return;
      try {
        results[index] = { status: "fulfilled", value: await worker(items[index]!, index) };
      } catch (reason) {
        results[index] = { status: "rejected", reason };
      }
    }
  }

  await Promise.all(Array.from({ length: laneCount }, () => lane()));
  return results;
}

export type MediaFormValidation =
  | { ok: true; file: File; alt: string; folder: string }
  | { ok: false; status: number; error: string };

/**
 * Parse + validate the single-file form posted to `POST /api/media`
 * (`file`, shared `alt`, `folder`). Pure apart from FormData/File globals,
 * so the route and unit tests share exactly one implementation.
 */
export function validateMediaUploadForm(formData: FormData): MediaFormValidation {
  const file = formData.get("file");
  if (!file || !(file instanceof File)) {
    return { ok: false, status: 400, error: "No file provided. Upload a file with field name 'file'." };
  }
  if (file.size === 0) {
    return { ok: false, status: 400, error: "File is empty." };
  }
  if (file.size > MEDIA_UPLOAD_MAX_BYTES) {
    return {
      ok: false,
      status: 413,
      error: `File exceeds maximum size of ${formatMb(MEDIA_UPLOAD_MAX_BYTES)} MB. Resize the image and try again.`,
    };
  }
  if (!isAcceptedImageType(file.type, file.name)) {
    return {
      ok: false,
      status: 415,
      error: `Invalid file type: ${file.type || file.name}. Allowed: ${ACCEPTED_IMAGE_TYPES.join(", ")}.`,
    };
  }

  const alt = String(formData.get("alt") ?? "").trim().slice(0, 1000);
  const folder = String(formData.get("folder") ?? "").trim().slice(0, 100) || "general";
  return { ok: true, file, alt, folder };
}

/** HTTP status for a server-side upload failure message (sharp/S3/DB). */
export function statusForMediaUploadError(message: string): number {
  if (/exceeds maximum/i.test(message)) return 413;
  if (/invalid file type/i.test(message)) return 415;
  if (/not a valid image|heic conversion failed|unsupported input/i.test(message)) return 422;
  return 500;
}

export type ProcessedImage = {
  file: File;
  processed: boolean;
  originalBytes: number;
  outputBytes: number;
};

const ENCODE_ATTEMPTS: Array<{ maxEdge: number; quality: number; type: "image/webp" | "image/jpeg" }> = [
  { maxEdge: MAX_LONG_EDGE_PX, quality: 0.85, type: "image/webp" },
  { maxEdge: MAX_LONG_EDGE_PX, quality: 0.72, type: "image/webp" },
  { maxEdge: 1920, quality: 0.8, type: "image/jpeg" },
];

function outputName(sourceName: string, mime: string): string {
  const ext = mime === "image/webp" ? ".webp" : mime === "image/jpeg" ? ".jpg" : "";
  const base = sourceName.replace(/\.[^.]+$/, "") || "image";
  return `${base}${ext}`;
}

async function encodeBitmap(
  bitmap: ImageBitmap,
  width: number,
  height: number,
  mime: string,
  quality: number,
): Promise<Blob | null> {
  if (typeof OffscreenCanvas !== "undefined") {
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(bitmap, 0, 0, width, height);
    return canvas.convertToBlob({ type: mime, quality });
  }
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.drawImage(bitmap, 0, 0, width, height);
  return new Promise<Blob | null>((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mime, quality);
  });
}

/**
 * Resize + re-encode one image on the user's device:
 * EXIF orientation honoured, longest edge capped at 2560px (never upscale),
 * WebP at ~0.85 quality (JPEG fallback attempts). The original is kept when
 * re-encoding is not smaller. When the browser cannot decode the file at all
 * (e.g. HEIC in Chrome) or canvas APIs are unavailable, the original file is
 * returned untouched so the server (sharp) can convert it.
 */
export async function processImageFile(source: File): Promise<ProcessedImage> {
  const untouched: ProcessedImage = {
    file: source,
    processed: false,
    originalBytes: source.size,
    outputBytes: source.size,
  };

  // GIFs would lose animation when flattened to a still; never re-encode them here.
  if (normalizeImageType(source.type) === "image/gif" || /\.gif$/i.test(source.name)) {
    return untouched;
  }
  if (typeof createImageBitmap === "undefined") return untouched;

  async function decode(blob: Blob): Promise<ImageBitmap> {
    try {
      return await createImageBitmap(blob, { imageOrientation: "from-image" });
    } catch {
      return createImageBitmap(blob);
    }
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await decode(source);
  } catch {
    // HEIC/HEIF is not decodable in most desktop browsers and the server's
    // sharp build has no HEVC decoder, so convert it here on the device
    // (libheif WASM, loaded only when needed).
    if (!/^image\/hei[cf]$/.test(normalizeImageType(source.type)) && !/\.hei[cf]$/i.test(source.name)) {
      return untouched;
    }
    try {
      const { heicTo } = await import("heic-to");
      const jpeg = await heicTo({ blob: source, type: "image/jpeg", quality: 0.9 });
      bitmap = await decode(jpeg);
    } catch {
      return untouched; // Last resort: let the server try.
    }
  }

  try {
    let best: File | null = source.size < MEDIA_UPLOAD_MAX_BYTES ? source : null;

    for (const attempt of ENCODE_ATTEMPTS) {
      const fitted = fitWithinBounds(bitmap.width, bitmap.height, attempt.maxEdge);
      if (fitted.width === 0 || fitted.height === 0) break;
      const blob = await encodeBitmap(bitmap, fitted.width, fitted.height, attempt.type, attempt.quality);
      if (!blob || blob.size === 0) continue;

      if (!best || blob.size < best.size) {
        best = new File([blob], outputName(source.name, blob.type || attempt.type), {
          type: blob.type || attempt.type,
          lastModified: source.lastModified,
        });
      }
      // Good enough: smaller than the original and under the server ceiling.
      if (blob.size < source.size && blob.size < MEDIA_UPLOAD_MAX_BYTES) break;
    }

    if (!best) {
      throw new Error(
        `“${source.name}” is still larger than ${formatMb(MEDIA_UPLOAD_MAX_BYTES)} MB after on-device resizing. Try a smaller image.`,
      );
    }
    return {
      file: best,
      processed: best !== source,
      originalBytes: source.size,
      outputBytes: best.size,
    };
  } finally {
    bitmap.close?.();
  }
}
