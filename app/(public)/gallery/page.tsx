import type { Metadata } from "next";
import { db } from "@/lib/db";
import { events } from "@/lib/db/schema";
import { eq, and, isNotNull } from "drizzle-orm";
import { GalleryClient } from "./gallery-client";
import { PageIntro } from "@/components/marketing/page-intro";
import { clubConfig } from "@/config/club.config";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Browse photos from IEEE NCIT events and activities",
};

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  if (!clubConfig.features.enableGallery) redirect("/");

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

  return (
    <>
      <PageIntro
        eyebrow="IEEE NCIT activities"
        title="Photo gallery"
        description="Photos shared with published event listings from the student branch."
      />
      <GalleryClient events={galleryEvents} />
    </>
  );
}
