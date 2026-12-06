import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { events, posts, pages } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { absoluteSiteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

const publicRoutes = [
  "",
  "about",
  "events",
  "membership",
  "team",
  "achievements",
  "gallery",
  "blog",
  "contact",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fixedRoutes: MetadataRoute.Sitemap = publicRoutes.map((route) => ({
    url: absoluteSiteUrl(route),
  }));

  try {
    const [publicEvents, publicPosts, publicPages] = await Promise.all([
      db.select({ slug: events.slug, updatedAt: events.updatedAt })
        .from(events)
        .where(eq(events.status, "published")),
      db.select({ slug: posts.slug, updatedAt: posts.updatedAt })
        .from(posts)
        .where(eq(posts.status, "published")),
      db.select({ slug: pages.slug }).from(pages).where(eq(pages.status, "published")),
    ]);

    return [
      ...fixedRoutes,
      ...publicEvents.map((event) => ({
        url: absoluteSiteUrl(`events/${event.slug}`),
        lastModified: event.updatedAt,
      })),
      ...publicPosts.map((post) => ({
        url: absoluteSiteUrl(`blog/${post.slug}`),
        lastModified: post.updatedAt,
      })),
      ...publicPages.map((page) => ({
        url: absoluteSiteUrl(`p/${page.slug}`),
      })),
    ];
  } catch {
    return fixedRoutes;
  }
}
