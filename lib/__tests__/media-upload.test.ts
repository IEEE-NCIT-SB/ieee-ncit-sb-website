import { describe, expect, it } from "vitest";
import {
  CLIENT_MAX_ORIGINAL_BYTES,
  MEDIA_UPLOAD_MAX_BYTES,
  UPLOAD_CONCURRENCY,
  fitWithinBounds,
  isAcceptedImageType,
  processImageFile,
  runWithConcurrency,
  statusForMediaUploadError,
  validateImageFileInput,
  validateMediaUploadForm,
} from "@/lib/media-upload";
import { MAX_IMAGE_UPLOAD_BYTES, isAllowedImageType } from "@/lib/rustfs";

const MB = 1024 * 1024;

describe("fitWithinBounds", () => {
  it("downscales landscape and portrait to the longest edge", () => {
    expect(fitWithinBounds(4000, 3000, 2560)).toEqual({ width: 2560, height: 1920, scaled: true });
    expect(fitWithinBounds(3000, 4000, 2560)).toEqual({ width: 1920, height: 2560, scaled: true });
  });

  it("never upscales and leaves small images untouched", () => {
    expect(fitWithinBounds(800, 600, 2560)).toEqual({ width: 800, height: 600, scaled: false });
    expect(fitWithinBounds(2560, 2560, 2560)).toEqual({ width: 2560, height: 2560, scaled: false });
  });

  it("handles square, tiny, and invalid dimensions", () => {
    expect(fitWithinBounds(5000, 5000, 1000)).toEqual({ width: 1000, height: 1000, scaled: true });
    expect(fitWithinBounds(3, 2, 2)).toEqual({ width: 2, height: 1, scaled: true });
    expect(fitWithinBounds(0, 100, 2560)).toEqual({ width: 0, height: 0, scaled: false });
    expect(fitWithinBounds(Number.NaN, 100, 2560)).toEqual({ width: 0, height: 0, scaled: false });
  });
});

describe("validateImageFileInput", () => {
  it("accepts ordinary images under the client ceiling", () => {
    expect(
      validateImageFileInput({ name: "a.jpg", type: "image/jpeg", size: 5 * MB }, { maxBytes: CLIENT_MAX_ORIGINAL_BYTES }),
    ).toEqual({ ok: true });
    // > server ceiling but OK client-side: it gets resized on-device first.
    expect(
      validateImageFileInput({ name: "big.jpg", type: "image/jpeg", size: 15 * MB }, { maxBytes: CLIENT_MAX_ORIGINAL_BYTES }),
    ).toEqual({ ok: true });
  });

  it("accepts HEIC/HEIF by type and by extension (iPhone photos)", () => {
    expect(isAcceptedImageType("image/heic", "IMG_1.heic")).toBe(true);
    expect(isAcceptedImageType("image/heif", "IMG_2.heif")).toBe(true);
    expect(isAcceptedImageType("", "IMG_3.heic")).toBe(true);
    expect(isAcceptedImageType("image/jpg", "photo.jpg")).toBe(true);
    expect(
      validateImageFileInput({ name: "IMG_1.heic", type: "image/heic", size: 4 * MB }, { maxBytes: CLIENT_MAX_ORIGINAL_BYTES }),
    ).toEqual({ ok: true });
  });

  it("rejects empty, oversize, and non-image files with a readable reason", () => {
    expect(
      validateImageFileInput({ name: "a.jpg", type: "image/jpeg", size: 0 }, { maxBytes: CLIENT_MAX_ORIGINAL_BYTES }),
    ).toMatchObject({ ok: false });
    expect(
      validateImageFileInput({ name: "a.jpg", type: "image/jpeg", size: 26 * MB }, { maxBytes: CLIENT_MAX_ORIGINAL_BYTES }),
    ).toMatchObject({ ok: false });
    const bad = validateImageFileInput(
      { name: "notes.txt", type: "text/plain", size: 100 },
      { maxBytes: CLIENT_MAX_ORIGINAL_BYTES },
    );
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.error).toContain("not a supported image");
  });
});

describe("runWithConcurrency", () => {
  it("never exceeds the limit, keeps order, and isolates failures", async () => {
    let inFlight = 0;
    let maxInFlight = 0;
    const items = [1, 2, 3, 4, 5, 6, 7, 8];
    const results = await runWithConcurrency(items, UPLOAD_CONCURRENCY, async (n) => {
      inFlight += 1;
      maxInFlight = Math.max(maxInFlight, inFlight);
      await new Promise((resolve) => setTimeout(resolve, 5));
      inFlight -= 1;
      if (n === 4) throw new Error("boom-4");
      return n * 10;
    });

    expect(maxInFlight).toBeLessThanOrEqual(3);
    expect(maxInFlight).toBeGreaterThan(1);
    expect(results.map((r) => (r.status === "fulfilled" ? r.value : "failed"))).toEqual([
      10, 20, 30, "failed", 50, 60, 70, 80,
    ]);
    const failed = results[3]!;
    expect(failed.status).toBe("rejected");
    if (failed.status === "rejected") expect((failed.reason as Error).message).toBe("boom-4");
  });

  it("handles empty input and a limit of 1", async () => {
    await expect(runWithConcurrency([], 3, async (n: number) => n)).resolves.toEqual([]);
    const order: number[] = [];
    await runWithConcurrency([1, 2, 3], 1, async (n) => {
      order.push(n);
      return n;
    });
    expect(order).toEqual([1, 2, 3]);
  });
});

describe("validateMediaUploadForm (POST /api/media)", () => {
  function formWith(file: File, extra: Record<string, string> = {}): FormData {
    const form = new FormData();
    form.append("file", file);
    for (const [k, v] of Object.entries(extra)) form.append(k, v);
    return form;
  }

  it("accepts a valid image with shared alt and folder", () => {
    const file = new File([new Uint8Array(1024)], "photo.jpg", { type: "image/jpeg" });
    const result = validateMediaUploadForm(formWith(file, { alt: "  Team photo ", folder: "events" }));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.file.name).toBe("photo.jpg");
      expect(result.alt).toBe("Team photo");
      expect(result.folder).toBe("events");
    }
  });

  it("defaults folder to general and accepts HEIC", () => {
    const file = new File([new Uint8Array(10)], "IMG.heic", { type: "image/heic" });
    const result = validateMediaUploadForm(formWith(file));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.folder).toBe("general");
  });

  it("rejects missing, empty, oversize, and wrong-type files with HTTP statuses", () => {
    expect(validateMediaUploadForm(new FormData())).toMatchObject({ ok: false, status: 400 });

    const empty = new File([], "a.jpg", { type: "image/jpeg" });
    expect(validateMediaUploadForm(formWith(empty))).toMatchObject({ ok: false, status: 400 });

    const big = new File([new Uint8Array(11 * MB)], "big.jpg", { type: "image/jpeg" });
    expect(validateMediaUploadForm(formWith(big))).toMatchObject({ ok: false, status: 413 });

    const txt = new File(["hello"], "notes.txt", { type: "text/plain" });
    const wrongType = validateMediaUploadForm(formWith(txt));
    expect(wrongType).toMatchObject({ ok: false, status: 415 });
    if (!wrongType.ok) expect(wrongType.error).toContain("Invalid file type");
  });

  it("maps server error messages to statuses", () => {
    expect(statusForMediaUploadError("File exceeds maximum allowed size of 10 MB.")).toBe(413);
    expect(statusForMediaUploadError("Invalid file type: x. Allowed: y")).toBe(415);
    expect(statusForMediaUploadError("Uploaded file is not a valid image.")).toBe(422);
    expect(statusForMediaUploadError("HEIC conversion failed (a.heic). ...")).toBe(422);
    expect(statusForMediaUploadError("connect ECONNREFUSED")).toBe(500);
  });
});

describe("server/client ceilings stay in sync", () => {
  it("matches MAX_IMAGE_UPLOAD_BYTES and the pool size is 3", () => {
    expect(MEDIA_UPLOAD_MAX_BYTES).toBe(MAX_IMAGE_UPLOAD_BYTES);
    expect(UPLOAD_CONCURRENCY).toBe(3);
    expect(CLIENT_MAX_ORIGINAL_BYTES).toBeGreaterThan(MEDIA_UPLOAD_MAX_BYTES);
  });

  it("rustfs accepts HEIC in the File path before conversion", () => {
    expect(isAllowedImageType("image/heic", "IMG_1.heic")).toBe(true);
    expect(isAllowedImageType("image/heif", "IMG_2.heif")).toBe(true);
    expect(isAllowedImageType("text/plain", "notes.txt")).toBe(false);
  });
});

describe("processImageFile (no canvas in node)", () => {
  it("returns the original untouched when decoding is unavailable", async () => {
    const file = new File([new Uint8Array(100)], "photo.jpg", { type: "image/jpeg" });
    const result = await processImageFile(file);
    expect(result.processed).toBe(false);
    expect(result.file).toBe(file);
    expect(result.outputBytes).toBe(100);
  });
});
