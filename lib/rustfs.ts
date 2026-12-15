import { S3Client, PutObjectCommand, DeleteObjectCommand, ListObjectsV2Command } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import sharp from "sharp";

export const MAX_IMAGE_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

function getS3() {
  return new S3Client({
    endpoint: process.env.RUSTFS_ENDPOINT!,
    region: process.env.RUSTFS_REGION || "us-east-1",
    credentials: {
      accessKeyId: process.env.RUSTFS_ACCESS_KEY!,
      secretAccessKey: process.env.RUSTFS_SECRET_KEY!,
    },
    forcePathStyle: true,
  });
}

function getBucket() {
  return process.env.RUSTFS_BUCKET!;
}

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/heic", "image/heif"];

const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".avif", ".heic", ".heif"];

/**
 * Whether an upload's declared type (or, when the browser sends no usable
 * type, its filename extension) is an allowed image — including HEIC/HEIF,
 * which {@link uploadImageBuffer} converts to JPEG before storing variants.
 */
export function isAllowedImageType(mimeType: string, filename?: string): boolean {
  const mime = (mimeType || "").split(";")[0]!.trim().toLowerCase().replace(/^image\/jpg$/, "image/jpeg");
  if (ALLOWED_TYPES.includes(mime)) return true;

  const ext = (filename || "").trim().toLowerCase();
  const hasImageExt = IMAGE_EXTENSIONS.some((suffix) => ext.endsWith(suffix));
  if (!hasImageExt) return false;
  // No usable MIME (or a generic binary type): trust a known image extension.
  if (!mime || mime === "application/octet-stream") return true;
  // HEIC/HEIF under a non-standard image/* type (some mobile browsers).
  if (mime.startsWith("image/") && (ext.endsWith(".heic") || ext.endsWith(".heif"))) return true;
  return false;
}

export function allowedImageTypesLabel(): string {
  return ALLOWED_TYPES.join(", ");
}

type ImageSize = { width: number; height: number; suffix: string };

const SIZES: ImageSize[] = [
  { width: 1920, height: 1080, suffix: "lg" },
  { width: 800, height: 600, suffix: "md" },
  { width: 400, height: 300, suffix: "sm" },
  { width: 150, height: 150, suffix: "thumb" },
];

export function sanitizeUploadFolder(folder: string): string {
  const cleaned = folder.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 50);
  return cleaned || "general";
}

/**
 * Extract the shared object-key prefix for variant cleanup only when `key`
 * matches `<prefix>_(original|lg|md|sm|thumb).<ext>`. Returns `null` otherwise
 * so callers never list with an empty prefix and wipe unrelated bucket objects.
 */
export function getImageKeyPrefix(key: string): string | null {
  const trimmed = key.trim();
  if (!trimmed) return null;
  const match = trimmed.match(/^(.+)_(original|lg|md|sm|thumb)\.[a-z0-9]+$/i);
  return match?.[1] || null;
}

export async function uploadImage(
  file: File,
  folder: string = "general",
): Promise<{ url: string; thumbnail: string; key: string; sizes: Record<string, string> }> {
  if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
    throw new Error(`File exceeds maximum allowed size of ${MAX_IMAGE_UPLOAD_BYTES / (1024 * 1024)} MB.`);
  }
  if (!isAllowedImageType(file.type, file.name)) {
    throw new Error(`Invalid file type: ${file.type || file.name}. Allowed: ${allowedImageTypesLabel()}`);
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  return uploadImageBuffer(buffer, file.type, folder, file.name);
}

/** Upload from a Buffer (scripts / Discord sync). Converts HEIC → JPEG when needed. */
export async function uploadImageBuffer(
  buffer: Buffer,
  mimeType: string,
  folder: string = "general",
  filenameHint?: string,
): Promise<{ url: string; thumbnail: string; key: string; sizes: Record<string, string> }> {
  if (buffer.byteLength > MAX_IMAGE_UPLOAD_BYTES) {
    throw new Error(`File exceeds maximum allowed size of ${MAX_IMAGE_UPLOAD_BYTES / (1024 * 1024)} MB.`);
  }

  let working = buffer;
  let mime = mimeType.split(";")[0]!.trim().toLowerCase();

  if (mime === "image/heic" || mime === "image/heif" || /\.(heic|heif)$/i.test(filenameHint || "")) {
    try {
      working = await sharp(buffer).jpeg({ quality: 88 }).toBuffer();
      mime = "image/jpeg";
    } catch (err) {
      throw new Error(
        `HEIC conversion failed (${filenameHint || "file"}). Install libheif support or convert offline. ${
          err instanceof Error ? err.message : ""
        }`,
      );
    }
  }

  if (!isAllowedImageType(mime, filenameHint)) {
    throw new Error(`Invalid file type: ${mime}. Allowed: ${allowedImageTypesLabel()}`);
  }

  // Verify the payload is a valid image before writing anything to object storage.
  try {
    const metadata = await sharp(working).metadata();
    if (!metadata.format || !metadata.width || !metadata.height) {
      throw new Error("Missing image dimensions");
    }
  } catch {
    throw new Error("Uploaded file is not a valid image.");
  }

  const s3 = getS3();
  const BUCKET = getBucket();
  const safeFolder = sanitizeUploadFolder(folder);
  const ext = mime.split("/")[1]?.replace("jpeg", "jpg") || "jpg";
  const safeHint = (filenameHint || "img")
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .slice(0, 40);
  const key = `${safeFolder}/${Date.now()}-${safeHint}-${Math.random().toString(36).substring(2, 8)}`;
  const publicBase =
    (process.env.RUSTFS_PUBLIC_URL || `${process.env.RUSTFS_ENDPOINT}/${BUCKET}`).replace(/\/+$/, "");

  const sizes: Record<string, string> = {};

  for (const size of SIZES) {
    const resized = await sharp(working)
      .resize(size.width, size.height, { fit: "cover", position: "center" })
      .webp({ quality: 80 })
      .toBuffer();

    const sizeKey = `${key}_${size.suffix}.webp`;
    await s3.send(
      new PutObjectCommand({
        Bucket: BUCKET,
        Key: sizeKey,
        Body: resized,
        ContentType: "image/webp",
        CacheControl: "public, max-age=31536000, immutable",
      }),
    );

    sizes[size.suffix] = `${publicBase}/${sizeKey}`;
  }

  const originalKey = `${key}_original.${ext}`;
  await s3.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: originalKey,
      Body: working,
      ContentType: mime,
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );

  return {
    url: `${publicBase}/${originalKey}`,
    thumbnail: sizes.thumb,
    key: originalKey,
    sizes,
  };
}

export async function deleteImage(key: string): Promise<void> {
  const trimmed = key.trim();
  if (!trimmed) return;

  const s3 = getS3();
  const BUCKET = getBucket();
  const prefix = getImageKeyPrefix(trimmed);

  if (!prefix) {
    await s3.send(
      new DeleteObjectCommand({
        Bucket: BUCKET,
        Key: trimmed,
      }),
    );
    return;
  }

  const list = await s3.send(
    new ListObjectsV2Command({
      Bucket: BUCKET,
      Prefix: prefix,
    }),
  );

  if (list.Contents) {
    await Promise.all(
      list.Contents.map((item) =>
        s3.send(
          new DeleteObjectCommand({
            Bucket: BUCKET,
            Key: item.Key!,
          }),
        ),
      ),
    );
  }
}

export async function getUploadUrl(key: string, contentType: string): Promise<string> {
  const s3 = getS3();
  const BUCKET = getBucket();
  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    ContentType: contentType,
  });

  return getSignedUrl(s3, command, { expiresIn: 3600 });
}
