import { db } from "@/lib/db";
import { posts, events, users } from "@/lib/db/schema";
import { sql, like, or, and, eq } from "drizzle-orm";

type SearchResult = {
  type: "event" | "post" | "member";
  id: string | number;
  title: string;
  description: string;
  slug?: string;
  url: string;
  image?: string | null;
};

type SearchParams = {
  q: string;
  type?: "all" | "events" | "posts" | "members";
  limit?: number;
  offset?: number;
};

export async function searchContent(params: SearchParams): Promise<{ results: SearchResult[]; total: number }> {
  const { q, type = "all", limit = 10, offset = 0 } = params;
  const searchTerm = `%${q.toLowerCase()}%`;
  const results: SearchResult[] = [];

  if (type === "all" || type === "events") {
    const eventResults = await db
      .select({
        id: events.id,
        title: events.title,
        description: events.shortDescription,
        slug: events.slug,
        image: events.coverImage,
      })
      .from(events)
      .where(
        and(
          eq(events.status, "published"),
          or(
            sql`LOWER(${events.title}) LIKE ${searchTerm}`,
            sql`LOWER(${events.description}) LIKE ${searchTerm}`,
          ),
        ),
      )
      .limit(limit)
      .offset(offset);

    results.push(
      ...eventResults.map((e) => ({
        type: "event" as const,
        id: e.id,
        title: e.title,
        description: e.description || e.title,
        slug: e.slug,
        url: `/events/${e.slug}`,
        image: e.image,
      })),
    );
  }

  if (type === "all" || type === "posts") {
    const postResults = await db
      .select({
        id: posts.id,
        title: posts.title,
        description: posts.excerpt,
        slug: posts.slug,
        image: posts.coverImage,
      })
      .from(posts)
      .where(
        and(
          eq(posts.status, "published"),
          or(
            sql`LOWER(${posts.title}) LIKE ${searchTerm}`,
            sql`LOWER(${posts.content}) LIKE ${searchTerm}`,
          ),
        ),
      )
      .limit(limit)
      .offset(offset);

    results.push(
      ...postResults.map((p) => ({
        type: "post" as const,
        id: p.id,
        title: p.title,
        description: p.description || p.title,
        slug: p.slug,
        url: `/blog/${p.slug}`,
        image: p.image,
      })),
    );
  }

  if (type === "all" || type === "members") {
    const memberResults = await db
      .select({
        id: users.id,
        name: users.name,
        image: users.image,
        bio: users.bio,
      })
      .from(users)
      .where(
        and(
          eq(users.isActive, true),
          or(
            sql`LOWER(${users.name}) LIKE ${searchTerm}`,
            sql`LOWER(${users.bio}) LIKE ${searchTerm}`,
          ),
        ),
      )
      .limit(limit)
      .offset(offset);

    results.push(
      ...memberResults.map((m) => ({
        type: "member" as const,
        id: m.id,
        title: m.name,
        description: m.bio || "IEEE NCIT Member",
        url: `/team`,
        image: m.image,
      })),
    );
  }

  return {
    results: results.slice(0, limit),
    total: results.length,
  };
}
