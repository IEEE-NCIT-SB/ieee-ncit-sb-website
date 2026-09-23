import { db } from "@/lib/db";
import { posts, events, users, teamMembers } from "@/lib/db/schema";
import { sql, or, and, eq } from "drizzle-orm";

export type SearchResult = {
  type: "event" | "post" | "member";
  id: string | number;
  title: string;
  description: string;
  slug?: string;
  url: string;
  image?: string | null;
  date?: string | null;
  badge?: string | null;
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
        startDate: events.startDate,
        isOnline: events.isOnline,
        venue: events.venue,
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
        date: e.startDate ? new Date(e.startDate).toISOString() : null,
        badge: e.isOnline ? "Virtual Event" : "In-Person Event",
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
        publishedAt: posts.publishedAt,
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
        date: p.publishedAt ? new Date(p.publishedAt).toISOString() : null,
        badge: "Technical Article",
      })),
    );
  }

  if (type === "all" || type === "members") {
    // 1. Search team roster members
    const teamResults = await db
      .select({
        id: teamMembers.id,
        name: teamMembers.name,
        role: teamMembers.role,
        bio: teamMembers.bio,
        photo: teamMembers.photo,
      })
      .from(teamMembers)
      .where(
        and(
          eq(teamMembers.isActive, true),
          or(
            sql`LOWER(${teamMembers.name}) LIKE ${searchTerm}`,
            sql`LOWER(${teamMembers.role}) LIKE ${searchTerm}`,
            sql`LOWER(coalesce(${teamMembers.bio}, '')) LIKE ${searchTerm}`,
          ),
        ),
      )
      .limit(limit);

    results.push(
      ...teamResults.map((t) => ({
        type: "member" as const,
        id: `team-${t.id}`,
        title: t.name,
        description: `${t.role} • ${t.bio || "IEEE NCIT Student Branch Officer"}`,
        url: `/team`,
        image: t.photo,
        badge: t.role,
      })),
    );

    // 2. Also search registered members if not in team roster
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
            sql`LOWER(coalesce(${users.bio}, '')) LIKE ${searchTerm}`,
          ),
        ),
      )
      .limit(limit)
      .offset(offset);

    const seenNames = new Set(teamResults.map((t) => t.name.toLowerCase()));
    for (const m of memberResults) {
      if (!seenNames.has(m.name.toLowerCase())) {
        results.push({
          type: "member" as const,
          id: m.id,
          title: m.name,
          description: m.bio || "IEEE NCIT Member",
          url: `/team`,
          image: m.image,
          badge: "Member",
        });
      }
    }
  }

  return {
    results: results.slice(0, limit),
    total: results.length,
  };
}

