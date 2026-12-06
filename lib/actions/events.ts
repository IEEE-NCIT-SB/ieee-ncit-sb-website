"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { events } from "@/lib/db/schema";
import { insertEventSchema } from "@/lib/validators";
import { canAccessDashboard, type Role } from "@/lib/rbac";
import { uploadImage } from "@/lib/rustfs";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 200);
}

/** Normalise an empty form value to an explicit `null` so clearing a field persists. */
function emptyToNull(value: unknown): unknown {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed === "" ? null : trimmed;
  }
  return value ?? null;
}

export async function saveEvent(formData: FormData) {
  const session = await auth();
  if (!session?.user || !canAccessDashboard(session.user.role as Role | undefined)) {
    throw new Error("Unauthorized");
  }

  const id = formData.get("id") as string | null;
  const existing =
    id && id !== "new"
      ? await db.query.events.findFirst({
          where: eq(events.id, Number(id)),
          columns: { id: true, coverImage: true, slug: true },
        })
      : null;

  if (id && id !== "new" && !existing) {
    throw new Error("Event not found");
  }

  const rawData: Record<string, unknown> = {};
  for (const [key, value] of formData.entries()) {
    if (key === "coverImage" && value instanceof File && value.size === 0) continue;
    if (key === "galleryFiles" || key === "gallery") continue;
    if (key === "id") continue;
    if (value instanceof File) continue;
    rawData[key] = value;
  }

  if (!rawData.slug || (typeof rawData.slug === "string" && rawData.slug.trim() === "")) {
    rawData.slug = slugify(rawData.title as string);
  }

  let coverImageUrl: string | null = null;
  const coverImageFile = formData.get("coverImage");
  if (coverImageFile instanceof File && coverImageFile.size > 0) {
    const uploadResult = await uploadImage(coverImageFile, "events");
    coverImageUrl = uploadResult.url;
  }

  // Gallery: one URL per line + optional new uploads (public /gallery reads this)
  const galleryFromText = String(formData.get("gallery") ?? "")
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  const galleryUrls = [...galleryFromText];
  for (const file of formData.getAll("galleryFiles")) {
    if (file instanceof File && file.size > 0) {
      const uploaded = await uploadImage(file, "events");
      galleryUrls.push(uploaded.url);
    }
  }

  if (galleryUrls.some((url) => /(?:^|\/)images\/team\//i.test(url.split(/[?#]/, 1)[0]))) {
    throw new Error("Use event photos in this gallery. Team profile portraits belong on the team page.");
  }

  const parsed = insertEventSchema.safeParse({
    ...rawData,
    startDate: rawData.startDate ? new Date(rawData.startDate as string) : undefined,
    endDate: rawData.endDate ? new Date(rawData.endDate as string) : null,
    maxAttendees: rawData.maxAttendees ? Number(rawData.maxAttendees) : null,
    isOnline: rawData.isOnline === "true" || rawData.isOnline === true,
    registrationOpen: rawData.registrationOpen === "true" || rawData.registrationOpen === true,
    // Event facts (W2.1) — empty form values become explicit NULL so a cleared field is saved.
    fee: emptyToNull(rawData.fee),
    eligibility: emptyToNull(rawData.eligibility),
    registrationDeadline: rawData.registrationDeadline
      ? new Date(rawData.registrationDeadline as string)
      : null,
    mode: emptyToNull(rawData.mode),
    skillLevel: emptyToNull(rawData.skillLevel),
    registrationStatus: emptyToNull(rawData.registrationStatus),
    coverImage:
      coverImageUrl ??
      (typeof rawData.coverImage === "string" && rawData.coverImage.trim()
        ? rawData.coverImage.trim()
        : existing?.coverImage ?? null),
    gallery: galleryUrls.length > 0 ? galleryUrls : null,
  });

  if (!parsed.success) {
    throw new Error(`Validation failed: ${parsed.error.message}`);
  }

  const userId = session.user.id;

  if (existing) {
    await db
      .update(events)
      .set({ ...parsed.data, updatedAt: new Date() } as typeof events.$inferInsert)
      .where(eq(events.id, existing.id));
    if (existing.slug !== parsed.data.slug) {
      revalidatePath(`/events/${existing.slug}`);
    }
  } else {
    await db.insert(events).values({
      ...parsed.data,
      createdBy: userId,
    } as typeof events.$inferInsert);
  }

  revalidatePath("/");
  revalidatePath("/dashboard/events");
  revalidatePath("/gallery");
  revalidatePath("/events");
  revalidatePath(`/events/${parsed.data.slug}`);
}

export async function getEvent(id: number) {
  const session = await auth();
  if (!session?.user || !canAccessDashboard(session.user.role as Role | undefined)) {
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
  if (!session?.user || !canAccessDashboard(session.user.role as Role | undefined)) {
    throw new Error("Unauthorized");
  }

  const existing = await db.query.events.findFirst({
    where: eq(events.id, id),
    columns: { slug: true },
  });

  await db.delete(events).where(eq(events.id, id));

  revalidatePath("/");
  revalidatePath("/dashboard/events");
  revalidatePath("/events");
  revalidatePath("/gallery");
  if (existing?.slug) {
    revalidatePath(`/events/${existing.slug}`);
  }
}
