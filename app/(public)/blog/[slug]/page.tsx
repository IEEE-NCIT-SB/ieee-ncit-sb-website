import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { posts, users, tags, postTags } from "@/lib/db/schema";
import { eq, desc, and, not, inArray } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { sanitizeHtml } from "@/lib/sanitize";
import { clubConfig } from "@/config/club.config";
import { redirect } from "next/navigation";

export const dynamic = 'force-dynamic';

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

  if (!post) return { title: "Post Not Found" };

  return {
    title: post.title,
    description: post.excerpt || post.content.slice(0, 160),
    openGraph: post.coverImage ? { images: [{ url: post.coverImage }] } : undefined,
  };
}

export default async function BlogDetailPage({ params }: Props) {
  if (!clubConfig.features.enableBlog) redirect("/");

  const { slug } = await params;
  const post = await db
    .select()
    .from(posts)
    .where(eq(posts.slug, slug))
    .then((r) => r[0] ?? null);

  if (!post || post.status !== "published") notFound();

  const [author, postTagRows] = await Promise.all([
    db.select().from(users).where(eq(users.id, post.authorId)).then((r) => r[0] ?? null),
    db
      .select({ tag: tags })
      .from(postTags)
      .innerJoin(tags, eq(postTags.tagId, tags.id))
      .where(eq(postTags.postId, post.id)),
  ]);

  const postTagsList = postTagRows.map((r) => r.tag);

  const relatedPosts = postTagsList.length > 0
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
              postTagsList.map((t) => t.id),
            ),
          ),
        )
        .orderBy(desc(posts.publishedAt))
        .limit(3)
        .then((rows) => {
          const seen = new Set<number>();
          return rows.filter((r) => {
            if (seen.has(r.posts.id)) return false;
            seen.add(r.posts.id);
            return true;
          }).map((r) => r.posts);
        })
    : [];

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      {post.coverImage && (
        <img src={post.coverImage} alt={post.title} className="mb-8 h-72 w-full rounded-xl object-cover" />
      )}

      <h1 className="mb-4 text-4xl font-bold text-gray-900">{post.title}</h1>

      <div className="mb-6 flex flex-wrap items-center gap-4 text-sm text-gray-500">
        {author && (
          <div className="flex items-center gap-2">
            {author.image && (
              <img src={author.image} alt={author.name} className="h-8 w-8 rounded-full" />
            )}
            <span>{author.name}</span>
          </div>
        )}
        {post.publishedAt && (
          <span>
            {new Date(post.publishedAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </span>
        )}
      </div>

      {postTagsList.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {postTagsList.map((tag) => (
            <Link key={tag.id} href={`/blog?tag=${tag.slug}`}>
              <Badge variant="default">{tag.name}</Badge>
            </Link>
          ))}
        </div>
      )}

      <div
        className="prose-ieee prose prose-slate max-w-none"
        dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.content) }}
      />

      {author && (
        <section className="mt-12 rounded-xl bg-gray-50 p-6">
          <div className="flex items-start gap-4">
            {author.image && (
              <img src={author.image} alt={author.name} className="h-16 w-16 rounded-full object-cover" />
            )}
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{author.name}</h3>
              {author.bio && <p className="mt-1 text-sm text-gray-600">{author.bio}</p>}
            </div>
          </div>
        </section>
      )}

      {relatedPosts.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-2xl font-bold text-gray-900">Related Posts</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {relatedPosts.map((rp) => (
              <Link key={rp.id} href={`/blog/${rp.slug}`}>
                <Card className="h-full transition-shadow hover:shadow-lg">
                  {rp.coverImage && (
                    <img src={rp.coverImage} alt={rp.title} className="h-40 w-full rounded-t-xl object-cover" />
                  )}
                  <CardHeader>
                    <CardTitle>{rp.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-gray-500">
                      {rp.publishedAt
                        ? new Date(rp.publishedAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })
                        : null}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="mt-8">
        <Link href="/blog">
          <Button variant="outline">&larr; Back to Blog</Button>
        </Link>
      </div>
    </div>
  );
}
