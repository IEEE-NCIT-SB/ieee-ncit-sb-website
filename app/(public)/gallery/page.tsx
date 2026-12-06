import type { Metadata } from "next";
import { db } from "@/lib/db";
import { events } from "@/lib/db/schema";
import { eq, and, isNotNull } from "drizzle-orm";
import { GalleryClient } from "./gallery-client";
import { PageIntro } from "@/components/marketing/page-intro";
import { resolveSite } from "@/lib/tenant/resolve";
import { getPagesContent } from "@/lib/site-content";
import { siteOverrides } from "@/site/overrides";
import { redirect } from "next/navigation";

const initialGallery = getPagesContent(resolveSite()).gallery;

export const metadata: Metadata = {
  title: initialGallery.metadata.title,
  description: initialGallery.metadata.description,
};

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const site = resolveSite();
  if (!site.features.enableGallery) redirect("/");

  const content = getPagesContent(site).gallery;
  const IntroComponent = siteOverrides.PageIntro ?? PageIntro;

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
      rows.filter((r) => r.gallery && (r.gallery as string[]).length > 0),
    );

  return (
    <>
      <IntroComponent
        eyebrow={content.intro.eyebrow}
        title={content.intro.title}
        description={content.intro.description}
      />
      <GalleryClient events={galleryEvents} />
    </>
  );
}
