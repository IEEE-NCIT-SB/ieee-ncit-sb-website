import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { posts, users, tags, postTags } from "@/lib/db/schema";
import { eq, desc, and, inArray } from "drizzle-orm";
import { Calendar, BookOpen, ArrowRight, User } from "lucide-react";
import { NewsletterForm } from "./newsletter-form";
import { clubConfig } from "@/config/club.config";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Technical Blogs & Newsletters | IEEE NCIT",
  description:
    "Read technical articles, research breakthroughs, and branch activities from IEEE NCIT members.",
};

export const dynamic = "force-dynamic";

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string; query?: string }>;
}) {
  if (!clubConfig.features.enableBlog) redirect("/");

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

  return (
    <div className="w-full bg-body min-h-screen">
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header Block */}
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <h1 className="font-display text-4xl font-bold tracking-tight text-ieee-navy sm:text-5xl lg:text-6xl">
              Technical Blogs & Newsletters
            </h1>
            <div className="mx-auto my-6 h-1 w-20 rounded bg-ieee-blue" />
            <p className="text-base text-slate-600 sm:text-lg">
              Discover student-authored technical deep dives, official campus announcements, and event reviews from our branch officers.
            </p>
          </div>

          {/* Filters controls bar */}
          <div className="mb-10 space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm md:flex md:items-center md:justify-between md:space-y-0 md:space-x-4">
            {/* Category pills */}
            <div className="flex flex-wrap gap-2">
              <Link
                href="/blog"
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${
                  !tagFilter
                    ? "bg-ieee-blue text-white shadow-sm"
                    : "bg-stone-100 text-stone-600 hover:text-stone-900"
                }`}
              >
                All Articles
              </Link>
              {allTags.map((tag) => (
                <Link
                  key={tag.id}
                  href={`?tag=${tag.slug}`}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition-all duration-200 capitalize ${
                    tagFilter === tag.slug
                      ? "bg-ieee-blue text-white shadow-sm"
                      : "bg-stone-100 text-stone-600 hover:text-stone-900"
                  }`}
                >
                  {tag.name}
                </Link>
              ))}
            </div>

            {/* Search Input Box */}
            <form method="GET" className="relative w-full max-w-xs">
              {tagFilter && <input type="hidden" name="tag" value={tagFilter} />}
              <input
                type="text"
                name="query"
                placeholder="Search articles..."
                defaultValue={searchQuery}
                className="w-full rounded-xl border border-stone-200 bg-stone-50/50 py-2 pl-4 pr-10 text-sm focus:border-ieee-blue focus:outline-none focus:ring-1 focus:ring-ieee-blue"
              />
              <button
                type="submit"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-ieee-blue"
                aria-label="Search"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
            </form>
          </div>

          {/* Blogs Grid */}
          {blogPosts.length === 0 ? (
            <div className="mx-auto max-w-md rounded-2xl border border-stone-200 bg-white p-12 text-center text-slate-600 shadow-sm">
              <BookOpen className="mx-auto mb-3 h-10 w-10 text-stone-300" />
              <h3 className="font-display text-xl font-bold text-ieee-navy">No Articles Found</h3>
              <p className="mt-1 text-sm text-slate-600">No publications matched your search criteria.</p>
            </div>
          ) : (
            <div className="mb-16 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {blogPosts.map((post) => {
                const author = authorMap[post.authorId];
                return (
                  <div
                    key={post.id}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-all duration-300 hover:shadow-md"
                  >
                    {/* Image */}
                    <div className="relative h-52 overflow-hidden bg-stone-100">
                      {post.coverImage ? (
                        <img
                          src={post.coverImage}
                          alt={post.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-brand-50">
                          <BookOpen className="h-12 w-12 text-ieee-blue/40" />
                        </div>
                      )}
                      <span className="absolute bottom-3 left-3 rounded-md bg-white/95 px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-ieee-navy shadow-sm backdrop-blur">
                        NCIT Branch
                      </span>
                    </div>

                    {/* Content */}
                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div className="space-y-3">
                        <div className="flex items-center space-x-2 font-mono text-xs font-semibold text-slate-600">
                          <Calendar className="h-4 w-4 text-ieee-blue" />
                          <span>
                            {post.publishedAt
                              ? new Date(post.publishedAt).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })
                              : "Draft"}
                          </span>
                          <span>•</span>
                          <span>By {author?.name.split(" ")[0] || "Author"}</span>
                        </div>

                        <h3 className="font-display text-xl font-bold leading-snug text-ieee-navy transition-colors group-hover:text-ieee-blue line-clamp-2">
                          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                        </h3>

                        <p className="pt-1 text-sm leading-relaxed text-slate-600 line-clamp-3">
                          {post.excerpt}
                        </p>
                      </div>

                      {/* Read More link */}
                      <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-4 text-xs">
                        <span className="flex items-center space-x-1.5 font-medium text-stone-600">
                          {author?.image && (
                            <img src={author.image} alt="" className="h-5 w-5 rounded-full object-cover" />
                          )}
                          <span>{author?.role || "Member"}</span>
                        </span>
                        <Link
                          href={`/blog/${post.slug}`}
                          className="inline-flex items-center space-x-1 text-sm font-bold text-ieee-blue transition-colors hover:text-ieee-navy hover:underline"
                        >
                          <span>Read Article</span>
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* NEWSLETTER SUBSCRIPTION CARD */}
          <div className="relative mx-auto max-w-4xl overflow-hidden rounded-2xl border border-stone-200 bg-white p-7 shadow-sm sm:p-10">
            <div className="relative z-10 grid items-center gap-8 md:grid-cols-12">
              <div className="space-y-3 md:col-span-7">
                <span className="rounded bg-brand-50 px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-ieee-blue">
                  IEEE Newsletter System
                </span>
                <h3 className="font-display text-2xl font-bold text-ieee-navy sm:text-3xl">
                  Subscribe for Technical Insights
                </h3>
                <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                  Stay updated on upcoming branch activities, technical articles, recruitment notices, and guest lecture links delivered directly to your inbox.
                </p>
              </div>

              <div className="md:col-span-5">
                <NewsletterForm />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
