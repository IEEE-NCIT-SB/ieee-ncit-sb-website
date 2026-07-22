import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { posts, users, tags, postTags } from "@/lib/db/schema";
import { eq, desc, and, inArray } from "drizzle-orm";
import { Calendar, BookOpen, ArrowRight, User } from "lucide-react";
import { NewsletterForm } from "./newsletter-form";

export const metadata: Metadata = {
  title: "Technical Blogs & Newsletters",
  description: "Read technical articles, bootcamps, and official reports from IEEE NCIT members.",
};

export const dynamic = "force-dynamic";

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string; query?: string }>;
}) {
  const params = await searchParams;
  const tagFilter = params.tag;
  const searchQuery = params.query || "";

  const allTags = await db.select().from(tags);

  let blogPosts: typeof posts.$inferSelect[] = [];
  
  // Build query conditions
  let conditions = [eq(posts.status, "published")];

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

  // Client side search filter emulation (or query level)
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
    <div className="w-full bg-slate-50/50 pt-24 min-h-screen">
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header Block */}
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h1 className="font-display font-bold text-4xl text-ieee-navy">
              Technical Blogs & Newsletters
            </h1>
            <div className="w-16 h-1 bg-ieee-blue mx-auto my-4 rounded"></div>
            <p className="text-slate-500 text-sm">
              Discover student-authored technical deep dives, official campus announcements, and event reviews from our branch officers.
            </p>
          </div>

          {/* Filters controls bar */}
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm mb-10 space-y-4 md:space-y-0 md:flex md:items-center md:justify-between md:space-x-4">
            
            {/* Category pills */}
            <div className="flex flex-wrap gap-2">
              <Link
                href="/blog"
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                  !tagFilter
                    ? "bg-ieee-blue text-white shadow-sm"
                    : "bg-slate-50 text-slate-500 hover:text-slate-700"
                }`}
              >
                All Articles
              </Link>
              {allTags.map((tag) => (
                <Link
                  key={tag.id}
                  href={`?tag=${tag.slug}`}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 capitalize ${
                    tagFilter === tag.slug
                      ? "bg-ieee-blue text-white shadow-sm"
                      : "bg-slate-50 text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {tag.name}
                </Link>
              ))}
            </div>

            {/* Search Input Box */}
            <form method="GET" className="relative max-w-xs w-full">
              {tagFilter && <input type="hidden" name="tag" value={tagFilter} />}
              <input
                type="text"
                name="query"
                placeholder="Search articles..."
                defaultValue={searchQuery}
                className="w-full pl-4 pr-10 py-2 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-ieee-blue focus:outline-none focus:border-ieee-blue bg-slate-50/50"
              />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-ieee-blue">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
            </form>
          </div>

          {/* Blogs Grid */}
          {blogPosts.length === 0 ? (
            <div className="text-center py-12 text-slate-400 bg-white border border-slate-100 rounded-2xl p-6 max-w-md mx-auto shadow-sm">
              <BookOpen className="h-8 w-8 mx-auto text-slate-300 mb-2" />
              <p className="text-xs">No publications matched your search criteria.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
              {blogPosts.map((post) => {
                const author = authorMap[post.authorId];
                return (
                  <div
                    key={post.id}
                    className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col group h-full"
                  >
                    {/* Image */}
                    <div className="h-48 bg-slate-100 overflow-hidden relative">
                      {post.coverImage ? (
                        <img
                          src={post.coverImage}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-ieee-blue/90 to-ieee-navy flex items-center justify-center">
                          <BookOpen className="h-12 w-12 text-white/40" />
                        </div>
                      )}
                      <span className="absolute bottom-3 left-3 bg-white/95 backdrop-blur text-ieee-navy text-[9px] font-bold px-2 py-0.5 rounded shadow uppercase font-mono tracking-wider">
                        NCIT Branch
                      </span>
                    </div>

                    {/* Content */}
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex items-center space-x-2 text-[10px] text-slate-400 font-mono font-medium">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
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

                        <h3 className="font-display font-bold text-base text-slate-800 line-clamp-2 leading-snug group-hover:text-ieee-blue transition-colors">
                          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                        </h3>

                        <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">
                          {post.excerpt}
                        </p>
                      </div>

                      {/* Read More link */}
                      <div className="border-t border-slate-50 pt-4 mt-5 flex items-center justify-between text-xs text-slate-400">
                        <span className="font-medium text-slate-500 text-[10px] flex items-center space-x-1">
                          {author?.image && (
                            <img src={author.image} alt="" className="h-4 w-4 rounded-full" />
                          )}
                          <span>{author?.role || "Member"}</span>
                        </span>
                        <Link
                          href={`/blog/${post.slug}`}
                          className="text-ieee-blue font-bold group-hover:underline flex items-center space-x-1"
                        >
                          <span>Read Full Article</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* NEWSLETTER SUBSCRIPTION CARD */}
          <div className="max-w-4xl mx-auto bg-gradient-to-br from-ieee-navy to-slate-900 text-white rounded-2xl p-6 sm:p-10 shadow-xl relative overflow-hidden">
            {/* Grid overlay */}
            <div className="absolute inset-0 z-0 opacity-10">
              <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
                <pattern id="bgrid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <rect width="20" height="20" fill="none" stroke="#fff" strokeWidth="0.5" />
                </pattern>
                <rect width="100%" height="100%" fill="url(#bgrid)" />
              </svg>
            </div>

            <div className="relative z-10 grid md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-7 space-y-3">
                <span className="text-[10px] bg-ieee-blue/60 text-ieee-cyan px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
                  IEEE Newsletter System
                </span>
                <h3 className="font-display font-bold text-xl sm:text-2xl text-white">
                  Subscribe for Technical Insights
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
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
