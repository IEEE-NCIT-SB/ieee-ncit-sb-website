import { db } from "@/lib/db";
import { events, posts, homepageSections, siteSettings } from "@/lib/db/schema";
import { clubConfig } from "@/config/club.config";
import { eq, desc, gte, and, asc } from "drizzle-orm";
import { HeroMotion } from "@/components/marketing/hero-motion";
import {
  HomeCampaignBanner,
  HomeAnnouncementsStrip,
  HomeEventsSection,
  HomePostsSection,
  HomeProofStrip,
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
  const now = new Date();

  let sections: Section[] = [];
  let settings: (typeof siteSettings.$inferSelect)[] = [];
  try {
    sections = await db.select().from(homepageSections).orderBy(asc(homepageSections.displayOrder));
  } catch {
    sections = [];
  }
  try {
    settings = await db.select().from(siteSettings);
  } catch {
    settings = [];
  }

  const [upcomingEvents, recentPosts] = await Promise.all([
    db
      .select()
      .from(events)
      .where(and(eq(events.status, "published"), gte(events.startDate, now)))
      .orderBy(events.startDate)
      .limit(4),
    clubConfig.features.enableBlog
      ? db
          .select()
          .from(posts)
          .where(eq(posts.status, "published"))
          .orderBy(desc(posts.publishedAt))
          .limit(4)
      : Promise.resolve([]),
  ]);

  const settingsMap = Object.fromEntries(settings.map((s) => [s.key, s.value]));
  const hero = getSection(sections, "hero");
  const stats = getSection(sections, "stats");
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

  const statsItems =
    ((stats?.content as { items?: { label: string; value: string }[] })?.items) ||
    [
      { label: "Active Members", value: settingsMap.stat_members || "140+" },
      { label: "Events Organized", value: settingsMap.stat_events || "48+" },
      { label: "Awards & Honors", value: settingsMap.stat_awards || "10+" },
      { label: "Years Active", value: settingsMap.stat_years || "5+" },
    ];

  const ctaContent = (cta?.content ?? {}) as {
    headline?: string;
    body?: string;
    cta?: { label: string; href: string };
  };

  return (
    <div className="w-full">
      {/* 1. Brand-led hero — one composition */}
      {(!hero || hero.enabled) ? <HeroMotion
        headline={heroContent.headline || "Build skills. Lead projects. Join IEEE."}
        subheadline={
          heroContent.subheadline ||
          `The official IEEE Student Branch at ${clubConfig.college.fullName} — workshops, hackathons, and a path into the global IEEE network.`
        }
        primaryCta={heroContent.primaryCta || { label: "Join the branch", href: "/membership" }}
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
          }))}
        />
      )}

      {/* 4. Insights */}
      {clubConfig.features.enableBlog && (!postsSection || postsSection.enabled) && (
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

      {/* 5. Quiet proof — after the story, not in the hero */}
      {(!stats || stats.enabled) && <HomeProofStrip items={statsItems} />}

      {/* 6. Membership */}
      {(!cta || cta.enabled) ? <HomeJoinSection
        headline={ctaContent.headline || `Ready to join ${clubConfig.shortName}?`}
        body={
          ctaContent.body ||
          "Membership opens workshops, mentorship, competitions, and IEEE’s global community."
        }
        cta={ctaContent.cta || { label: "Membership guide", href: "/membership" }}
      /> : null}
    </div>
  );
}
