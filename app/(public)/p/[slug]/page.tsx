import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { pages } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { sanitizeHtml } from "@/lib/sanitize";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

const RESERVED = new Set([
  "about", "events", "blog", "team", "gallery", "contact", "membership",
  "achievements", "login", "search", "profile", "dashboard", "api", "p",
]);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await db.select().from(pages).where(eq(pages.slug, slug)).then((r) => r[0] ?? null);
  if (!page || page.status !== "published") return { title: "Page Not Found" };
  return {
    title: page.seoTitle || page.title,
    description: page.seoDescription || page.excerpt || undefined,
  };
}

export default async function CmsPage({ params }: Props) {
  const { slug } = await params;
  if (RESERVED.has(slug)) notFound();

  const page = await db.select().from(pages).where(eq(pages.slug, slug)).then((r) => r[0] ?? null);
  if (!page || page.status !== "published") notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-4xl font-bold text-ieee-navy">{page.title}</h1>
      {page.excerpt && <p className="mt-3 text-lg text-slate-600">{page.excerpt}</p>}
      <div
        className="prose-ieee prose prose-slate mt-10 max-w-none"
        dangerouslySetInnerHTML={{ __html: sanitizeHtml(page.content) }}
      />
    </article>
  );
}
