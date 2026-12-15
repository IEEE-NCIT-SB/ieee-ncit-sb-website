import { db } from "@/lib/db";
import { media } from "@/lib/db/schema";
import { sanitizeUploadFolder, uploadImage } from "@/lib/rustfs";

/**
 * Store one already-validated image in RustFS (sharp resizes variants there)
 * and insert its Media Library row. Shared by `POST /api/media` and the
 * legacy `uploadMedia` server action so both paths behave identically.
 */
export async function saveUploadedMedia({
  file,
  alt,
  folder,
  uploadedBy,
}: {
  file: File;
  alt: string;
  folder: string;
  uploadedBy: string;
}) {
  const safeFolder = sanitizeUploadFolder(folder);
  const result = await uploadImage(file, safeFolder);
  const [row] = await db
    .insert(media)
    .values({
      url: result.url,
      key: result.key,
      thumbnail: result.thumbnail,
      alt,
      mime: file.type,
      size: file.size,
      folder: safeFolder,
      uploadedBy,
    })
    .returning();
  return row!;
}
