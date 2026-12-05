import { db } from "@/lib/db";
import { events, posts, homepageSections } from "@/lib/db/schema";
import { resolveSite } from "@/lib/tenant/resolve";
import { eq, desc, gte, and, asc, ne } from "drizzle-orm";
import { HomeHero } from "@/components/marketing/home-hero";
import {
  HomeCampaignBanner,
  HomeAnnouncementsStrip,
  HomeEventsSection,
  HomePostsSection,
  HomeWaysToTakePart,
  HomeJoinSection,
} from "@/components/marketing/home-grids";

export const dynamic = "force-dynamic";

type Section = typeof homepageSections.$inferSelect;

function getSection(sections: Section[], type: Section["type"]) {
  return sections.find((s) => s.type === type);
}

type HomepageAnnouncement = {
  kind: "notice" | "banner";
  title: string;
  text: string;
  link?: string;
  linkLabel?: string;
  enabled: boolean;
  schedule: "always" | "once" | "yearly";
  startDate?: string;
  endDate?: string;
};

function localDateParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kathmandu",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return {
    date: `${values.year}-${values.month}-${values.day}`,
    monthDay: `${values.month}-${values.day}`,
  };
}

function readActiveAnnouncements(value: unknown, now: Date): HomepageAnnouncement[] {
  if (!Array.isArray(value)) return [];
  const today = localDateParts(now);

  return value.flatMap((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return [];
    const raw = item as Record<string, unknown>;
    const text = typeof raw.text === "string" ? raw.text.trim() :
      typeof raw.message === "string" ? raw.message.trim() : "";
    if (!text || raw.enabled === false) return [];

    const schedule = raw.schedule === "once" || raw.schedule === "yearly"
      ? raw.schedule
      : raw.startDate || raw.endDate
        ? "once"
        : "always";
    const startDate = typeof raw.startDate === "string" ? raw.startDate : "";
    const endDate = typeof raw.endDate === "string" ? raw.endDate : "";

    if (schedule === "once") {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) return [];
      if (today.date < startDate || today.date > endDate) return [];
    }
    if (schedule === "yearly") {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) return [];
      const start = startDate.slice(5);
      const end = endDate.slice(5);
      const inWindow = start <= end
        ? today.monthDay >= start && today.monthDay <= end
        : today.monthDay >= start || today.monthDay <= end;
      if (!inWindow) return [];
    }

    return [{
      kind: raw.kind === "banner" ? "banner" : "notice",
      title: typeof raw.title === "string" ? raw.title.trim() : "",
      text,
      link: typeof raw.link === "string" ? raw.link.trim() : "",
      linkLabel: typeof raw.linkLabel === "string" ? raw.linkLabel.trim() : "",
      enabled: true,
      schedule,
      startDate,
      endDate,
    }];
  });
}

export default async function HomePage() {
  const site = resolveSite();
  const now = new Date();

  let sections: Section[] = [];
  try {
    sections = await db
      .select()
      .from(homepageSections)
      .where(ne(homepageSections.type, "stats"))
      .orderBy(asc(homepageSections.displayOrder));
  } catch {
    sections = [];
  }

  const [upcomingEvents, recentPosts] = await Promise.all([
    db
      .select()
      .from(events)
      .where(and(eq(events.status, "published"), gte(events.startDate, now)))
      .orderBy(events.startDate)
      .limit(4),
    site.features.enableBlog
      ? db          .select()
          .from(posts)
          .where(eq(posts.status, "published"))
          .orderBy(desc(posts.publishedAt))
          .limit(4)
      : Promise.resolve([]),
  ]);

  const hero = getSection(sections, "hero");
  const announcements = getSection(sections, "announcements");
  const eventsSection = getSection(sections, "events_preview");
  const postsSection = getSection(sections, "posts_preview");
  const cta = getSection(sections, "cta");

  const heroContent = (hero?.content ?? {}) as {
    headline?: string;
    subheadline?: string;
    primaryCta?: { label: string; href: string };
    secondaryCta?: { label: string; href: string };
  };

  const announcementsContent = (announcements?.content ?? {}) as { items?: unknown };
  const activeAnnouncements = announcements?.enabled
    ? readActiveAnnouncements(announcementsContent.items, now)
    : [];
  const campaignBanners = activeAnnouncements.filter((item) => item.kind === "banner");
  const announcementsItems = activeAnnouncements
    .filter((item) => item.kind === "notice")
    .map(({ text, link }) => ({ text, link }));

  const ctaContent = (cta?.content ?? {}) as {
    headline?: string;
    body?: string;
    cta?: { label: string; href: string };
  };

  return (
    <div className="w-full">
      {/* 1. Brand-led hero — one composition */}
      {(!hero || hero.enabled) ? <HomeHero
        headline={heroContent.headline || `Learn and build with ${site.identity.shortName}`}
        subheadline={
          heroContent.subheadline ||
          `Workshops, student projects, and IEEE activities at ${site.identity.college.fullName}.`
        }
        primaryCta={heroContent.primaryCta || { label: "Membership guide", href: "/membership" }}
        secondaryCta={heroContent.secondaryCta || { label: "See events", href: "/events" }}
      /> : null}

      {/* 1b. Active notices and scheduled campaign banners */}
      {campaignBanners.map((banner, index) => (
        <HomeCampaignBanner
          key={`${banner.title}-${banner.startDate}-${index}`}
          title={banner.title || "A special announcement"}
          text={banner.text}
          link={banner.link}
          linkLabel={banner.linkLabel}
        />
      ))}
      {announcementsItems.length > 0 && (
        <HomeAnnouncementsStrip items={announcementsItems} />
      )}

      {/* 2. Calendar */}
      {(!eventsSection || eventsSection.enabled) && (
        <HomeEventsSection
          title={eventsSection?.title || "Upcoming Events"}
          events={upcomingEvents.map((e) => ({
            id: e.id,
            title: e.title,
            slug: e.slug,
            category: e.category,
            startDate: e.startDate,
            venue: e.venue,
            isOnline: e.isOnline,
            coverImage: e.coverImage,
            registrationOpen: e.registrationOpen,
            status: e.status,
            mode: e.mode,
            fee: e.fee,
            registrationStatus: e.registrationStatus,
            registrationDeadline: e.registrationDeadline,
            maxAttendees: e.maxAttendees,
          }))}
        />
      )}

      {/* 4. Insights */}
      {site.features.enableBlog && (!postsSection || postsSection.enabled) && (
        <HomePostsSection
          title={postsSection?.title || "From the branch"}
          posts={recentPosts.map((p) => ({
            id: p.id,
            title: p.title,
            slug: p.slug,
            excerpt: p.excerpt,
            coverImage: p.coverImage,
            publishedAt: p.publishedAt,
          }))}
        />
      )}

      {/* 5. Useful next steps instead of unsupported branch statistics */}
      <HomeWaysToTakePart />

      {/* 6. Membership */}
      {(!cta || cta.enabled) ? <HomeJoinSection
        headline={ctaContent.headline || `Ready to join ${site.identity.shortName}?`}
        body={
          ctaContent.body ||
          `Explore membership options and find out how to take part in ${site.identity.shortName} activities.`
        }
        cta={ctaContent.cta || { label: "Membership guide", href: "/membership" }}
      /> : null}
    </div>
  );
}
