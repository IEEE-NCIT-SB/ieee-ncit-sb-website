import { db } from "@/lib/db";
import { posts, events, teamMembers, teamBodies, teamRoles } from "@/lib/db/schema";
import { resolveSite } from "@/lib/tenant/resolve";
import { resolveEventMode } from "@/lib/events/registration-policy";
import { rankSearchResults } from "@/lib/search-ranking";
import { sql, or, and, eq, count, asc, desc } from "drizzle-orm";

export type SearchResult = {
  type: "event" | "post" | "member" | "page";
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

function buildPublicPages(shortName: string) {
  return [
    {
      id: "membership",
      title: "IEEE student membership",
      description: `Eligibility, current dues, and how to associate your IEEE membership with the ${shortName} student branch.`,
      terms: "ieee student membership dues join eligibility register student grade branch code",
    },
    {
      id: "about",
      title: `About ${shortName}`,
      description: `Learn about the ${shortName} Student Branch and the activities available to students.`,
      terms: "about ieee ncit student branch region section college",
    },
    {
      id: "contact",
      title: "Contact the branch",
      description: "Send a question about membership, events, projects, or portal access.",
      terms: "contact email question help message branch portal account",
    },
    {
      id: "team",
      title: "Branch team",
      description: "Find the current student officers and branch coordinators.",
      terms: "team officers committee chair counselor coordinator people",
    },
    {
      id: "gallery",
      title: "Photo gallery",
      description: `Browse photos published with ${shortName} event listings.`,
      terms: "gallery photo pictures images",
    },
  ];
}

const takeForPage = (limit: number, offset: number) => Math.min(limit + offset, 5_000);

export type SearchCounts = { events: number; posts: number; members: number; pages: number };

export async function searchContent(
  params: SearchParams,
): Promise<{ results: SearchResult[]; total: number; counts: SearchCounts }> {
  const site = resolveSite();
  const publicPages = buildPublicPages(site.identity.shortName);
  const q = params.q.trim().toLowerCase();
  const type = params.type ?? "all";
  const limit = Math.min(Math.max(params.limit ?? 10, 1), 50);
  const offset = Math.min(Math.max(params.offset ?? 0, 0), 5_000);
  const candidateLimit = takeForPage(limit, offset);
  const searchTerm = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
  const results: SearchResult[] = [];
  const counts: SearchCounts = { events: 0, posts: 0, members: 0, pages: 0 };
  let total = 0;

  // Match conditions hoisted so counts can be computed for every type even
  // when only one type's rows are fetched (filter pills show all counts).
  const eventMatches = and(
    eq(events.status, "published"),
    or(
      sql`LOWER(${events.title}) LIKE ${searchTerm}`,
      sql`LOWER(${events.description}) LIKE ${searchTerm}`,
      sql`LOWER(coalesce(${events.shortDescription}, '')) LIKE ${searchTerm}`,
    ),
  );
  const postMatches = and(
    eq(posts.status, "published"),
    or(
      sql`LOWER(${posts.title}) LIKE ${searchTerm}`,
      sql`LOWER(${posts.content}) LIKE ${searchTerm}`,
      sql`LOWER(coalesce(${posts.excerpt}, '')) LIKE ${searchTerm}`,
    ),
  );
  const memberMatches = and(
    eq(teamMembers.isActive, true),
    or(
      sql`LOWER(${teamMembers.name}) LIKE ${searchTerm}`,
      sql`LOWER(${teamMembers.role}) LIKE ${searchTerm}`,
      sql`LOWER(coalesce(${teamMembers.bio}, '')) LIKE ${searchTerm}`,
    ),
  );

  if (type === "all" || type === "events") {
    const matches = eventMatches;
    const [rows, [{ value: eventCount }]] = await Promise.all([
      db.select({
        id: events.id,
        title: events.title,
        description: events.shortDescription,
        slug: events.slug,
        image: events.coverImage,
        startDate: events.startDate,
        isOnline: events.isOnline,
        venue: events.venue,
        mode: events.mode,
      }).from(events).where(matches).orderBy(asc(events.startDate)).limit(candidateLimit),
      db.select({ value: count() }).from(events).where(matches),
    ]);
    total += eventCount;
    counts.events = eventCount;
    results.push(...rows.map((event) => {
      const mode = resolveEventMode({ mode: event.mode, isOnline: event.isOnline, venue: event.venue });
      return {
        type: "event" as const,
        id: event.id,
        title: event.title,
        description: event.description || event.title,
        slug: event.slug,
        url: `/events/${event.slug}`,
        image: event.image,
        date: event.startDate.toISOString(),
        badge: mode === "online" ? "Online event" : mode === "hybrid" ? "Hybrid event" : "In-person event",
      };
    }));
  }

  if (type === "all" || type === "posts") {
    const matches = postMatches;
    const [rows, [{ value: postCount }]] = await Promise.all([
      db.select({
        id: posts.id,
        title: posts.title,
        description: posts.excerpt,
        slug: posts.slug,
        image: posts.coverImage,
        publishedAt: posts.publishedAt,
      }).from(posts).where(matches).orderBy(desc(posts.publishedAt)).limit(candidateLimit),
      db.select({ value: count() }).from(posts).where(matches),
    ]);
    total += postCount;
    counts.posts = postCount;
    results.push(...rows.map((post) => ({
      type: "post" as const,
      id: post.id,
      title: post.title,
      description: post.description || post.title,
      slug: post.slug,
      url: `/blog/${post.slug}`,
      image: post.image,
      date: post.publishedAt?.toISOString() ?? null,
      badge: "Article",
    })));
  }

  if (type === "all" || type === "members") {
    const matches = memberMatches;
    const [rows, [{ value: memberCount }]] = await Promise.all([
      db.select({
        id: teamMembers.id,
        name: teamMembers.name,
        role: teamMembers.role,
        bio: teamMembers.bio,
        photo: teamMembers.photo,
        bodySlug: teamBodies.slug,
        isCurrent: teamBodies.isCurrent,
        isAdvisor: teamRoles.isAdvisor,
      })
        .from(teamMembers)
        .leftJoin(teamBodies, eq(teamMembers.bodyId, teamBodies.id))
        .leftJoin(teamRoles, eq(teamMembers.role, teamRoles.title))
        .where(matches)
        .orderBy(asc(teamMembers.name))
        .limit(candidateLimit),
      db.select({ value: count() }).from(teamMembers).where(matches),
    ]);
    total += memberCount;
    counts.members = memberCount;
    results.push(...rows.map((member) => {
      const role = member.role.toLowerCase();
      const anchor = !member.isCurrent
        ? member.bodySlug ? `term-${member.bodySlug}` : ""
        : member.isAdvisor || role.includes("advisor")
          ? "faculty-advisor"
          : ["chair", "vice chair", "secretary", "treasurer", "webmaster"].includes(role)
            ? "executive-board"
            : role.includes("coordinator")
              ? "coordinators"
              : "committees";
      return {
        type: "member" as const,
        id: member.id,
        title: member.name,
        description: `${member.role} · ${member.bio || site.identity.name}`,
        url: anchor ? `/team#${anchor}` : "/team",
        image: member.photo,
        badge: member.role,
      };
    }));
  }

  if (type === "all") {
    const pages = publicPages.filter((page) =>
      `${page.title} ${page.description} ${page.terms}`.toLowerCase().includes(q),
    );
    total += pages.length;
    counts.pages = pages.length;
    results.push(...pages.map((page) => ({
      type: "page" as const,
      id: page.id,
      title: page.title,
      description: page.description,
      url: `/${page.id}`,
      badge: "Guide",
    })));
  }

  // Filter pills show every type's count, so fill in the types whose rows
  // were not fetched (count-only queries; rows stay type-scoped).
  if (type !== "all") {
    counts.pages = publicPages.filter((page) =>
      `${page.title} ${page.description} ${page.terms}`.toLowerCase().includes(q),
    ).length;
    const jobs: Promise<void>[] = [];
    if (type !== "events") {
      jobs.push(db.select({ value: count() }).from(events).where(eventMatches).then(([r]) => { counts.events = r.value; }));
    }
    if (type !== "posts") {
      jobs.push(db.select({ value: count() }).from(posts).where(postMatches).then(([r]) => { counts.posts = r.value; }));
    }
    if (type !== "members") {
      jobs.push(db.select({ value: count() }).from(teamMembers).where(memberMatches).then(([r]) => { counts.members = r.value; }));
    }
    await Promise.all(jobs);
  }

  const ranked = rankSearchResults(results, q);
  return { results: ranked.slice(offset, offset + limit), total, counts };
}
