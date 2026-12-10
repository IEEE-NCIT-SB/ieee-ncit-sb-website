import Link from "next/link";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { posts, users, tags, postTags } from "@/lib/db/schema";
import { eq, desc, and, not, inArray } from "drizzle-orm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SafeContent } from "@/components/content/safe-content";
import { resolveSite } from "@/lib/tenant/resolve";
import { ShareButtons } from "@/components/marketing/share-buttons";
import { JsonLdScript } from "@/components/seo/json-ld";
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { absoluteSiteUrl } from "@/lib/site-url";
import { htmlToPlainText } from "@/lib/content";
import {
  Calendar,
  Clock,
  BookOpen,
  ArrowLeft,
  ArrowRight,
  User as UserIcon,
  Bookmark,
} from "lucide-react";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  try {
    const allPosts = await db
      .select({ slug: posts.slug })
      .from(posts)
      .where(eq(posts.status, "published"));

    return allPosts.map((p) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await db
    .select()
    .from(posts)
    .where(eq(posts.slug, slug))
    .then((r) => r[0] ?? null);

  if (!post) return { title: "Article not found" };

  const description = (post.excerpt || post.content)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 160);

  return {
    title: post.title,
    description,
    openGraph: post.coverImage
      ? {
          title: post.title,
          description,
          images: [{ url: post.coverImage }],
        }
      : undefined,
  };
}

export default async function BlogDetailPage({ params }: Props) {
  const site = resolveSite();
  if (!site.features.enableBlog) redirect("/");

  const { slug } = await params;
  const post = await db
    .select()
    .from(posts)
    .where(eq(posts.slug, slug))
    .then((r) => r[0] ?? null);

  if (!post || post.status !== "published") notFound();

  const [author, postTagRows] = await Promise.all([
    db
      .select()
      .from(users)
      .where(eq(users.id, post.authorId))
      .then((r) => r[0] ?? null),
    db
      .select({ tag: tags })
      .from(postTags)
      .innerJoin(tags, eq(postTags.tagId, tags.id))
      .where(eq(postTags.postId, post.id)),
  ]);

  const postTagsList = postTagRows.map((r) => r.tag);

  const relatedPosts =
    postTagsList.length > 0
      ? await db
          .select()
          .from(posts)
          .innerJoin(postTags, eq(posts.id, postTags.postId))
          .where(
            and(
              eq(posts.status, "published"),
              not(eq(posts.id, post.id)),
              inArray(
                postTags.tagId,
                postTagsList.map((t) => t.id)
              )
            )
          )
          .orderBy(desc(posts.publishedAt))
          .limit(3)
          .then((rows) => {
            const seen = new Set<number>();
            return rows
              .filter((r) => {
                if (seen.has(r.posts.id)) return false;
                seen.add(r.posts.id);
                return true;
              })
              .map((r) => r.posts);
          })
      : await db
          .select()
          .from(posts)
          .where(and(eq(posts.status, "published"), not(eq(posts.id, post.id))))
          .orderBy(desc(posts.publishedAt))
          .limit(3);

  // Approximate reading time (200 words per min)
  const wordCount = post.content.split(/\s+/).filter(Boolean).length;
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

  const formattedDate = post.publishedAt
    ? new Date(post.publishedAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  const articleLd = articleJsonLd(post, site, {
    url: absoluteSiteUrl(`blog/${post.slug}`),
    author: author?.name,
  });
  const breadcrumbLd = breadcrumbJsonLd([
    { name: "Home", url: absoluteSiteUrl("") },
    { name: "Blog", url: absoluteSiteUrl("blog") },
    { name: post.title, url: absoluteSiteUrl(`blog/${post.slug}`) },
  ]);

  return (
    <div className="w-full bg-body min-h-screen">
      <JsonLdScript data={[articleLd, breadcrumbLd]} />
      {/* Sub-header Breadcrumb Bar */}
      <div className="border-b border-site-line/80 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex min-w-0 flex-1 items-center space-x-2 overflow-hidden text-xs font-semibold text-site-muted sm:text-sm">
            <Link href="/" className="shrink-0 transition-colors hover:text-ieee-blue">
              Home
            </Link>
            <span className="text-site-muted/70">/</span>
            <Link href="/blog" className="shrink-0 transition-colors hover:text-ieee-blue">
              Blog &amp; Publications
            </Link>
            <span className="text-site-muted/70">/</span>
            <span className="min-w-0 max-w-[calc(100vw-10rem)] flex-1 truncate font-bold text-ieee-navy sm:max-w-md">
              {post.title}
            </span>
          </nav>

          <Button href="/blog" variant="ghost" size="sm" className="hidden sm:inline-flex">
            <ArrowLeft className="h-4 w-4" />
            <span>All Articles</span>
          </Button>
        </div>
      </div>

      {/* Article Header Hero Block */}
      <header className="border-b border-site-line/80 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="space-y-6">
            {/* Tag Pills */}
            {postTagsList.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {postTagsList.map((tag) => (
                  <Link
                    key={tag.id}
                    href={`/blog?tag=${tag.slug}`}
                    className="max-w-full rounded-md bg-brand-50 px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-ieee-blue border border-ieee-blue/20 hover:bg-brand-100 hover:border-ieee-blue transition-colors [overflow-wrap:anywhere]"
                  >
                    #{tag.name}
                  </Link>
                ))}
              </div>
            )}

            {/* Article Headline */}
            <h1 className="font-display text-3xl font-bold tracking-tight text-ieee-navy sm:text-4xl lg:text-5xl leading-tight">
              {post.title}
            </h1>

            {/* Subtitle / Excerpt */}
            {post.excerpt && (
              <p className="text-lg sm:text-xl text-site-muted leading-relaxed font-sans">
                {post.excerpt}
              </p>
            )}

            {/* Author Byline & Reading Metadata Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-site-line pt-6">
              <div className="flex items-center space-x-3">
                {author?.image ? (
                  <img
                    src={author.image}
                    alt={author.name}
                    className="h-11 w-11 rounded-full object-cover border border-site-line"
                  />
                ) : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-ieee-blue font-bold text-sm border border-ieee-blue/20">
                    {author?.name ? author.name.charAt(0) : "A"}
                  </div>
                )}
                <div>
                  <div className="font-bold text-sm sm:text-base text-ieee-navy">
                    {author?.name || `${site.identity.shortName} Contributor`}
                  </div>
                  <div className="text-xs text-site-muted">
                    {author?.role || "Student Branch Member"} · {site.identity.shortName}
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-4 text-xs sm:text-sm text-site-muted">
                {formattedDate && (
                  <div className="flex items-center space-x-1.5">
                    <Calendar className="h-4 w-4 text-ieee-blue" />
                    <span>{formattedDate}</span>
                  </div>
                )}
                <div className="flex items-center space-x-1.5">
                  <Clock className="h-4 w-4 text-ieee-blue" />
                  <span>{readingTimeMinutes} min read</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Article Container */}
      <article className="py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Featured Cover Banner */}
          {post.coverImage && (
            <div className="overflow-hidden rounded-2xl border border-site-line bg-white shadow-sm">
              <img
                src={post.coverImage}
                alt={post.title}
                className="h-72 w-full object-cover sm:h-96"
              />
              <div className="flex items-center justify-between bg-site-canvas px-4 py-2.5 text-xs text-site-muted border-t border-site-line">
                <span className="font-mono text-xs uppercase tracking-wider text-site-muted">
                  {site.identity.shortName} Publications · Research & Technical Series
                </span>
                <span className="font-medium text-site-muted">{site.identity.branch.code}</span>
              </div>
            </div>
          )}

          {/* Article Prose Content */}
          <div className="rounded-2xl border border-site-line bg-white p-6 sm:p-10 shadow-sm">
            <SafeContent
              content={post.content}
              className="prose-ieee max-w-none text-site-ink leading-relaxed text-base sm:text-lg"
            />
          </div>

          {/* Share & Quick Actions Strip */}
          <div className="rounded-2xl border border-site-line bg-white p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <ShareButtons title={`${post.title} - ${site.identity.shortName} Technical Blog`} />

            <Button href="/blog" variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-1.5" />
              <span>Back to Articles</span>
            </Button>
          </div>

          {/* Author Profile Bio Box */}
          {author && (
            <div className="rounded-2xl border border-site-line bg-white p-6 sm:p-8 shadow-sm">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                {author.image ? (
                  <img
                    src={author.image}
                    alt={author.name}
                    className="h-16 w-16 rounded-full object-cover border-2 border-ieee-blue/20 shrink-0"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-ieee-blue text-xl font-bold border border-ieee-blue/20 shrink-0">
                    {author.name.charAt(0)}
                  </div>
                )}
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-lg font-bold text-ieee-navy">
                      {author.name}
                    </h3>
                    <span className="rounded bg-brand-50 px-2 py-0.5 font-mono text-xs font-bold text-ieee-blue border border-ieee-blue/20">
                      Author & Contributor
                    </span>
                  </div>
                  <p className="text-sm text-site-muted leading-relaxed">
                    {author.bio ||
                      `Branch member contributing to technical publications, workshops, and research initiatives at ${site.identity.name} (${site.identity.branch.code}).`}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </article>

      {/* Related Articles Section */}
      {relatedPosts.length > 0 && (
        <section className="border-t border-site-line/80 bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold text-ieee-navy sm:text-3xl">
                  More Technical Publications
                </h2>
              </div>
              <Button href="/blog" variant="outline" size="sm">
                <span>View All Articles</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedPosts.map((rp) => (
                <div
                  key={rp.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-site-line bg-white shadow-sm transition-shadow duration-300 hover:shadow-md motion-reduce:transition-none"
                >
                  <div className="relative h-44 overflow-hidden bg-site-tint">
                    {rp.coverImage ? (
                      <img
                        src={rp.coverImage}
                        alt={rp.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-brand-50">
                        <BookOpen className="h-10 w-10 text-ieee-blue/40" />
                      </div>
                    )}
                    <span className="absolute bottom-2.5 left-2.5 rounded-md bg-white/95 px-2 py-0.5 font-mono text-xs font-bold uppercase tracking-wider text-ieee-navy shadow-sm backdrop-blur">
                      {site.identity.college.name} Publication
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2 text-xs text-site-muted">
                        <Calendar className="h-3.5 w-3.5 text-ieee-blue" />
                        <span>
                          {rp.publishedAt
                            ? new Date(rp.publishedAt).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })
                            : "Draft"}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-ieee-navy transition-colors group-hover:text-ieee-blue line-clamp-2">
                        <Link href={`/blog/${rp.slug}`}>{rp.title}</Link>
                      </h3>
                      <p className="text-xs text-site-muted line-clamp-2">
                        {htmlToPlainText(rp.excerpt || rp.content)}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-site-line">
                      <Link
                        href={`/blog/${rp.slug}`}
                        className="inline-flex items-center space-x-1 text-xs font-bold text-ieee-blue hover:text-ieee-navy hover:underline"
                      >
                        <span>Read Article</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
