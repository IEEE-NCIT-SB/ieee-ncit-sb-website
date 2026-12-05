import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { posts, users, tags, postTags } from "@/lib/db/schema";
import { eq, desc, and, inArray } from "drizzle-orm";
import { Calendar, BookOpen, ArrowRight, User } from "lucide-react";
import { resolveSite } from "@/lib/tenant/resolve";
import { redirect } from "next/navigation";
import { PageIntro } from "@/components/marketing/page-intro";
import { JsonLdScript } from "@/components/seo/json-ld";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { absoluteSiteUrl } from "@/lib/site-url";

const site = resolveSite();

export const metadata: Metadata = {
  title: "Articles and news",
  description: `Technical articles and updates from the ${site.identity.name}.`,
};

export const dynamic = "force-dynamic";

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string; query?: string }>;
}) {
  if (!site.features.enableBlog) redirect("/");

  const params = await searchParams;
  const tagFilter = params.tag;
  const searchQuery = params.query || "";

  const allTags = await db.select().from(tags);

  let blogPosts: (typeof posts.$inferSelect)[] = [];

  // Build query conditions
  const conditions = [eq(posts.status, "published")];

  if (tagFilter) {
    const matchedTag = await db
      .select()
      .from(tags)
      .where(eq(tags.slug, tagFilter))
      .then((r) => r[0] ?? null);

    if (matchedTag) {
      const postTagRows = await db
        .select({ postId: postTags.postId })
        .from(postTags)
        .where(eq(postTags.tagId, matchedTag.id));

      const postIds = postTagRows.map((r) => r.postId);
      if (postIds.length > 0) {
        conditions.push(inArray(posts.id, postIds));
      } else {
        conditions.push(inArray(posts.id, [-1])); // force empty
      }
    } else {
      conditions.push(inArray(posts.id, [-1])); // force empty
    }
  }

  blogPosts = await db
    .select()
    .from(posts)
    .where(and(...conditions))
    .orderBy(desc(posts.publishedAt));

  // Client side search filter
  if (searchQuery.trim() !== "") {
    const query = searchQuery.toLowerCase();
    blogPosts = blogPosts.filter(
      (p) =>
        p.title.toLowerCase().includes(query) ||
        (p.excerpt && p.excerpt.toLowerCase().includes(query)) ||
        p.content.toLowerCase().includes(query)
    );
  }

  const authorIds = [...new Set(blogPosts.map((p) => p.authorId))];
  const authors = await Promise.all(
    authorIds.map((id) =>
      db.select().from(users).where(eq(users.id, id)).then((r) => r[0] ?? null)
    )
  );
  const authorMap = Object.fromEntries(
    authors.filter(Boolean).map((a) => [a!.id, a])
  );

  const breadcrumbLd = breadcrumbJsonLd([
    { name: "Home", url: absoluteSiteUrl("") },
    { name: "Blog", url: absoluteSiteUrl("blog") },
  ]);

  return (
    <div className="min-h-screen w-full bg-site-canvas">
      <JsonLdScript data={breadcrumbLd} />
      <PageIntro
        eyebrow={`Articles from ${site.identity.shortName} members`}
        title="Articles and updates"
        description="Technical articles, event reports, and branch news from students and officers."
      />
      <section className="py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-4 border-y border-site-line py-4 sm:flex-row sm:items-center sm:justify-between">
            <nav aria-label="Filter articles by topic" className="flex flex-wrap gap-x-4 gap-y-2">
              <Link
                href="/blog"
                className={`text-sm transition-colors ${
                  !tagFilter
                    ? "font-semibold text-site-brand underline decoration-2 underline-offset-4"
                    : "text-site-muted hover:text-site-ink"
                }`}
              >
                All topics
              </Link>
              {allTags.map((tag) => (
                <Link
                  key={tag.id}
                  href={`?tag=${tag.slug}`}
                  className={`text-sm capitalize transition-colors ${
                    tagFilter === tag.slug
                      ? "font-semibold text-site-brand underline decoration-2 underline-offset-4"
                      : "text-site-muted hover:text-site-ink"
                  }`}
                >
                  {tag.name}
                </Link>
              ))}
            </nav>

            <form method="GET" className="relative w-full sm:max-w-xs">
              {tagFilter && <input type="hidden" name="tag" value={tagFilter} />}
              <input
                type="text"
                name="query"
                placeholder="Search articles..."
                defaultValue={searchQuery}
                className="w-full rounded-md border border-site-line bg-site-canvas px-3 py-2 text-sm text-site-ink placeholder:text-site-muted focus:border-site-brand focus:outline-none focus:ring-2 focus:ring-site-accent/30"
              />
              <button
                type="submit"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-site-muted hover:text-site-brand"
                aria-label="Search"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
            </form>
          </div>

          {blogPosts.length === 0 ? (
            <div className="border-y border-site-line py-12 text-site-muted">
              <BookOpen className="mb-3 h-8 w-8 text-site-brand" />
              <h2 className="font-display text-xl font-bold text-site-ink">No articles found</h2>
              <p className="mt-1 text-base text-site-muted">No publications matched your search.</p>
            </div>
          ) : (
            <div className="mb-16 divide-y divide-site-line border-y border-site-line">
              {blogPosts.map((post) => {
                const author = authorMap[post.authorId];
                return (
                  <article key={post.id} className="py-6 sm:py-8">
                    <div className={`grid gap-x-5 gap-y-4 ${
                      post.coverImage
                        ? "grid-cols-[5rem_minmax(0,1fr)] sm:grid-cols-[7rem_minmax(0,1fr)]"
                        : "grid-cols-1"
                    }`}>
                      {post.coverImage ? (
                        <img
                          src={post.coverImage}
                          alt=""
                          loading="lazy"
                          className="h-20 w-20 rounded-md object-cover sm:h-[5.5rem] sm:w-28"
                        />
                      ) : null}
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-x-2 text-sm text-site-muted">
                          <Calendar className="h-4 w-4 text-site-brand" />
                          <time>
                            {post.publishedAt
                              ? new Date(post.publishedAt).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })
                              : "Recently published"}
                          </time>
                          <span aria-hidden="true">·</span>
                          <span>By {author?.name.split(" ")[0] || `${site.identity.shortName} member`}</span>
                        </p>
                        <h2 className="mt-2 font-display text-heading font-bold leading-tight text-site-ink">
                          <Link href={`/blog/${post.slug}`} className="hover:text-site-brand">
                            {post.title}
                          </Link>
                        </h2>
                        {post.excerpt ? (
                          <p className="mt-2 max-w-3xl text-base leading-relaxed text-site-muted line-clamp-2">
                            {post.excerpt}
                          </p>
                        ) : null}
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                          <span className="text-sm text-site-muted">{author?.role || "Member"}</span>
                          <Link
                            href={`/blog/${post.slug}`}
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-site-brand hover:underline"
                          >
                            Read article <ArrowRight className="h-4 w-4" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <section className="border-y border-site-line py-8 sm:py-10">
            <div className="max-w-2xl space-y-3">
              <p className="text-sm font-semibold text-site-brand">Stay connected</p>
              <h2 className="font-display text-2xl font-bold text-site-ink sm:text-3xl">
                Follow current branch activity
              </h2>
              <p className="text-base leading-relaxed text-site-muted">
                Email subscriptions are not available on this site. Published event details and contact information are kept up to date here.
              </p>
              <div className="flex flex-wrap gap-x-6 gap-y-3 pt-2">
                <Link href="/events" className="inline-flex items-center gap-1.5 font-semibold text-site-brand hover:underline">
                  View events <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href="/contact" className="inline-flex items-center gap-1.5 font-semibold text-site-brand hover:underline">
                  Contact the branch <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>
        </div>
      </section>
    </div>
  );
}
