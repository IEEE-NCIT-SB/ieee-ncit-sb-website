"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { events } from "@/lib/db/schema";
import { insertEventSchema } from "@/lib/validators";
import { canAccessDashboard } from "@/lib/rbac";
import { uploadImage } from "@/lib/rustfs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 200);
}

export async function saveEvent(formData: FormData) {
  const session = await auth();
  if (!session?.user || !canAccessDashboard(session.user.role as "member" | "officer" | "admin" | undefined)) {
    throw new Error("Unauthorized");
  }

  const id = formData.get("id") as string | null;
  const rawData: Record<string, unknown> = {};
  for (const [key, value] of formData.entries()) {
    if (key === "coverImage" && value instanceof File && value.size === 0) continue;
    if (key === "id") continue;
    rawData[key] = value;
  }

  if (!rawData.slug || typeof rawData.slug === "string" && rawData.slug.trim() === "") {
    rawData.slug = slugify(rawData.title as string);
  }

  let coverImageUrl: string | null = null;
  const coverImageFile = formData.get("coverImage");
  if (coverImageFile instanceof File && coverImageFile.size > 0) {
    const uploadResult = await uploadImage(coverImageFile, "events");
    coverImageUrl = uploadResult.url;
  }

  const parsed = insertEventSchema.safeParse({
    ...rawData,
    startDate: rawData.startDate ? new Date(rawData.startDate as string) : undefined,
    endDate: rawData.endDate ? new Date(rawData.endDate as string) : undefined,
    maxAttendees: rawData.maxAttendees ? Number(rawData.maxAttendees) : null,
    coverImage: coverImageUrl || rawData.coverImage || null,
  });

  if (!parsed.success) {
    throw new Error(`Validation failed: ${parsed.error.message}`);
  }

  const userId = session.user.id;

  if (id && id !== "new") {
    await db.update(events)
      .set({ ...parsed.data, updatedAt: new Date() } as typeof events.$inferInsert)
      .where(eq(events.id, Number(id)));
  } else {
    await db.insert(events).values({
      ...parsed.data,
      createdBy: userId,
    } as typeof events.$inferInsert);
  }

  revalidatePath("/dashboard/events");
  redirect("/dashboard/events");
}

export async function getEvent(id: number) {
  const session = await auth();
  if (!session?.user || !canAccessDashboard(session.user.role as "member" | "officer" | "admin" | undefined)) {
    throw new Error("Unauthorized");
  }

  const event = await db.query.events.findFirst({
    where: eq(events.id, id),
    with: {
      creator: { columns: { id: true, name: true, email: true } },
    },
  });

  return event;
}

export async function deleteEvent(id: number) {
  const session = await auth();
  if (!session?.user || !canAccessDashboard(session.user.role as "member" | "officer" | "admin" | undefined)) {
    throw new Error("Unauthorized");
  }

  await db.delete(events).where(eq(events.id, id));
  revalidatePath("/dashboard/events");
}
