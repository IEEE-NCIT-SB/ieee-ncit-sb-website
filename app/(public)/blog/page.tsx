import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { posts, users, tags, postTags } from "@/lib/db/schema";
import { eq, desc, and, inArray } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Blog",
  description: "Read the latest articles and updates from IEEE NCIT Student Branch",
};

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string }>;
}) {
  const params = await searchParams;
  const tagFilter = params.tag;

  const allTags = await db.select().from(tags);

  let blogPosts: typeof posts.$inferSelect[] = [];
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

      blogPosts = await db
        .select()
        .from(posts)
        .where(
          and(
            eq(posts.status, "published"),
            postIds.length > 0 ? inArray(posts.id, postIds) : inArray(posts.id, [-1]),
          ),
        )
        .orderBy(desc(posts.publishedAt));
    } else {
      blogPosts = [];
    }
  } else {
    blogPosts = await db
      .select()
      .from(posts)
      .where(eq(posts.status, "published"))
      .orderBy(desc(posts.publishedAt));
  }

  const authorIds = [...new Set(blogPosts.map((p) => p.authorId))];
  const authors = await Promise.all(
    authorIds.map((id) =>
      db.select().from(users).where(eq(users.id, id)).then((r) => r[0] ?? null),
    ),
  );
  const authorMap = Object.fromEntries(
    authors.filter(Boolean).map((a) => [a!.id, a]),
  );

  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <h1 className="mb-2 text-3xl font-bold text-gray-900">Blog</h1>
      <p className="mb-8 text-gray-600">Articles, tutorials, and updates from our community.</p>

      {allTags.length > 0 && (
        <div className="mb-8 flex flex-wrap gap-2">
          <Link href="/blog">
            <Button variant={!tagFilter ? "primary" : "outline"} size="sm">All</Button>
          </Link>
          {allTags.map((tag) => (
            <Link key={tag.id} href={`?tag=${tag.slug}`}>
              <Button variant={tagFilter === tag.slug ? "primary" : "outline"} size="sm">
                {tag.name}
              </Button>
            </Link>
          ))}
        </div>
      )}

      {blogPosts.length === 0 ? (
        <p className="py-12 text-center text-gray-500">No posts found.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {blogPosts.map((post) => {
            const author = authorMap[post.authorId];
            return (
              <Link key={post.id} href={`/blog/${post.slug}`}>
                <Card className="h-full transition-shadow hover:shadow-lg">
                  {post.coverImage && (
                    <img src={post.coverImage} alt={post.title} className="h-48 w-full rounded-t-xl object-cover" />
                  )}
                  <CardHeader>
                    <CardTitle>{post.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="mb-3 text-sm text-gray-600">{post.excerpt}</p>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      {author?.image && (
                        <img src={author.image} alt="" className="h-5 w-5 rounded-full" />
                      )}
                      <span>{author?.name || "Unknown"}</span>
                      <span>&middot;</span>
                      <span>
                        {post.publishedAt
                          ? new Date(post.publishedAt).toLocaleDateString("en-US", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })
                          : null}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
