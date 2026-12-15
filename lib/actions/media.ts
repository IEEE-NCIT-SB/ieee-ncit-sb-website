"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { media } from "@/lib/db/schema";
import { canAccessDashboard } from "@/lib/rbac";
import { deleteImage } from "@/lib/rustfs";
import { saveUploadedMedia } from "@/lib/media-upload-server";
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
  const files = formData
    .getAll("file")
    .filter((f): f is File => f instanceof File && f.size > 0);
  const alt = (formData.get("alt") as string) || "";
  const folder = (formData.get("folder") as string) || "general";

  if (files.length === 0) {
    throw new Error("No file provided");
  }

  // Sequential on purpose: sharp variants are memory-heavy, and the Media
  // Library UI now uploads one file per request via POST /api/media.
  const uploaded: Awaited<ReturnType<typeof saveUploadedMedia>>[] = [];
  let firstError: string | null = null;
  for (const file of files) {
    try {
      uploaded.push(
        await saveUploadedMedia({ file, alt, folder, uploadedBy: session.user.id }),
      );
    } catch (error) {
      firstError ??= error instanceof Error ? error.message : "Upload failed.";
    }
  }

  revalidatePath("/dashboard/media");

  const failed = files.length - uploaded.length;
  if (failed > 0) {
    throw new Error(
      `${failed} of ${files.length} images failed to upload (${uploaded.length} saved).${firstError ? ` ${firstError}` : ""}`,
    );
  }

  return { success: true as const, media: uploaded };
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
