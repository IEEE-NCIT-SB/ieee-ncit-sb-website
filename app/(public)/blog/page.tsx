import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { posts, users, tags, postTags } from "@/lib/db/schema";
import { eq, desc, and, inArray } from "drizzle-orm";
import { Calendar, BookOpen, ArrowRight, Search } from "lucide-react";
import { resolveSite } from "@/lib/tenant/resolve";
import { redirect } from "next/navigation";
import { ui } from "@/lib/design";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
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
          <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-site-line bg-site-tint/60 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
            <nav aria-label="Filter articles by topic" className="flex flex-wrap gap-2">
              <Link
                href="/blog"
                className={!tagFilter ? ui.chipActive : ui.chip}
              >
                All topics
              </Link>
              {allTags.map((tag) => (
                <Link
                  key={tag.id}
                  href={`?tag=${tag.slug}`}
                  className={cn(tagFilter === tag.slug ? ui.chipActive : ui.chip, "capitalize")}
                >
                  {tag.name}
                </Link>
              ))}
            </nav>

            <form method="GET" className="relative w-full lg:max-w-xs">
              {tagFilter && <input type="hidden" name="tag" value={tagFilter} />}
              <input
                type="text"
                name="query"
                placeholder="Search articles..."
                defaultValue={searchQuery}
                className="h-12 w-full rounded-lg border border-site-ink/25 bg-white pl-3.5 pr-12 text-base text-site-ink shadow-2xs transition-colors placeholder:text-site-muted hover:border-site-ink/40 focus:border-ieee-blue focus:outline-none focus:ring-2 focus:ring-ieee-cyan/35"
              />
              <button
                type="submit"
                className="absolute right-1 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-site-muted transition-colors hover:bg-site-tint hover:text-ieee-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan"
                aria-label="Search"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </div>

          {blogPosts.length === 0 ? (
            <div className="mb-14 rounded-2xl border border-site-line bg-white p-8 text-site-muted shadow-2xs sm:p-10">
              <BookOpen className="mb-3 h-8 w-8 text-site-brand" />
              <h2 className="font-display text-xl font-bold text-site-ink">No articles found</h2>
              <p className="mt-1 text-base text-site-muted">No publications matched your search.</p>
              {tagFilter || searchQuery ? (
                <div className="mt-5">
                  <Button href="/blog" variant="outline" size="sm">
                    Show all articles
                  </Button>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="mb-14 space-y-4">
              {blogPosts.map((post) => {
                const author = authorMap[post.authorId];
                return (
                  <article
                    key={post.id}
                    className="rounded-2xl border border-site-line bg-white p-4 shadow-2xs transition-[border-color,box-shadow] duration-150 hover:border-ieee-blue/40 hover:shadow-sm motion-reduce:transition-none sm:p-6"
                  >
                    <div
                      className={cn(
                        "grid gap-4 sm:items-start sm:gap-5",
                        post.coverImage
                          ? "grid-cols-1 sm:grid-cols-[8rem_minmax(0,1fr)]"
                          : "grid-cols-1",
                      )}
                    >
                      {post.coverImage ? (
                        <img
                          src={post.coverImage}
                          alt=""
                          loading="lazy"
                          className="aspect-[16/9] w-full rounded-xl object-cover sm:aspect-auto sm:h-24 sm:w-32"
                        />
                      ) : null}
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-site-muted">
                          <Calendar className="h-4 w-4 text-site-brand" aria-hidden="true" />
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
                          <Link href={`/blog/${post.slug}`} className="hover:text-site-brand hover:underline">
                            {post.title}
                          </Link>
                        </h2>
                        {post.excerpt ? (
                          <p className="mt-2 max-w-3xl text-base leading-relaxed text-site-muted line-clamp-2">
                            {post.excerpt}
                          </p>
                        ) : null}
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                          <span className="rounded-md bg-site-tint px-2.5 py-1 text-xs font-semibold text-site-muted">
                            {author?.role || "Member"}
                          </span>
                          <Button href={`/blog/${post.slug}`} variant="outline" size="sm">
                            <span>Read article</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <section className="rounded-2xl border border-site-line bg-site-tint/50 p-6 sm:p-8">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl space-y-2">
                <h2 className="font-display text-2xl font-bold text-site-ink sm:text-3xl">
                  Follow current branch activity
                </h2>
                <p className="text-base leading-relaxed text-site-muted">
                  Explore upcoming branch events or reach out to our officers with questions and ideas.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Button href="/events" variant="primary" size="md" className="w-full sm:w-auto">
                  <span>View events</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button href="/contact" variant="outline" size="md" className="w-full sm:w-auto">
                  <span>Contact the branch</span>
                </Button>
              </div>
            </div>
          </section>
        </div>
      </section>
    </div>
  );
}
