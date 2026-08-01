"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { media } from "@/lib/db/schema";
import { canAccessDashboard } from "@/lib/rbac";
import { uploadImage, deleteImage } from "@/lib/rustfs";
import { revalidatePath } from "next/cache";
import { desc, eq, ilike, or } from "drizzle-orm";

async function requireOfficer() {
  const session = await auth();
  if (!session?.user || !canAccessDashboard(session.user.role as "member" | "officer" | "admin" | undefined)) {
    throw new Error("Unauthorized");
  }
  return session;
}

export async function uploadMedia(formData: FormData) {
  const session = await requireOfficer();
  const file = formData.get("file");
  const alt = (formData.get("alt") as string) || "";
  const folder = (formData.get("folder") as string) || "general";

  if (!(file instanceof File) || file.size === 0) {
    throw new Error("No file provided");
  }

  try {
    const result = await uploadImage(file, folder);
    const key = result.url.split(`/${process.env.RUSTFS_BUCKET}/`)[1] || result.url;

    const [row] = await db
      .insert(media)
      .values({
        url: result.url,
        key,
        thumbnail: result.thumbnail,
        alt,
        mime: file.type,
        size: file.size,
        folder,
        uploadedBy: session.user.id,
      })
      .returning();

    revalidatePath("/dashboard/media");
    return { success: true as const, media: row };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Upload failed. Check storage configuration.",
    };
  }
}

export async function listMedia(query?: string) {
  await requireOfficer();
  if (query?.trim()) {
    const q = `%${query.trim()}%`;
    return db
      .select()
      .from(media)
      .where(or(ilike(media.alt, q), ilike(media.key, q), ilike(media.folder, q)))
      .orderBy(desc(media.createdAt))
      .limit(100);
  }
  return db.select().from(media).orderBy(desc(media.createdAt)).limit(100);
}

export async function deleteMedia(id: number) {
  await requireOfficer();
  const [row] = await db.select().from(media).where(eq(media.id, id));
  if (!row) throw new Error("Media not found");

  try {
    await deleteImage(row.key);
  } catch {
    // Continue deleting DB record even if storage delete fails
  }

  await db.delete(media).where(eq(media.id, id));
  revalidatePath("/dashboard/media");
}

export async function updateMediaAlt(id: number, alt: string) {
  await requireOfficer();
  await db.update(media).set({ alt }).where(eq(media.id, id));
  revalidatePath("/dashboard/media");
}
