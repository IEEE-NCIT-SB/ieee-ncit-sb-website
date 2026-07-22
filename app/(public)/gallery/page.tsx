import type { Metadata } from "next";
import { db } from "@/lib/db";
import { events } from "@/lib/db/schema";
import { eq, and, isNotNull } from "drizzle-orm";
import { GalleryClient } from "./gallery-client";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Browse photos from IEEE NCIT events and activities",
};

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const galleryEvents = await db
    .select({
      id: events.id,
      title: events.title,
      slug: events.slug,
      gallery: events.gallery,
      startDate: events.startDate,
    })
    .from(events)
    .where(and(eq(events.status, "published"), isNotNull(events.gallery)))
    .then((rows) =>
      rows.filter((r) => r.gallery && (r.gallery as string[]).length > 0)
    );

  return <GalleryClient events={galleryEvents} />;
}
