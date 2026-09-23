import { db } from "@/lib/db";
import { events, posts, homepageSections, siteSettings } from "@/lib/db/schema";
import { clubConfig } from "@/config/club.config";
import { eq, desc, gte, and, asc } from "drizzle-orm";
import { HeroMotion } from "@/components/marketing/hero-motion";
import {
  HomeAnnouncementsStrip,
  HomeEventsSection,
  HomePostsSection,
  HomeProofStrip,
  HomeJoinSection,
} from "@/components/marketing/home-grids";

export const dynamic = "force-dynamic";

type Section = typeof homepageSections.$inferSelect;

function getSection(sections: Section[], type: Section["type"]) {
  return sections.find((s) => s.type === type && s.enabled);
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

  const announcementsItems =
    ((announcements?.content as { items?: { text: string; link?: string }[] })?.items) || [];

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
      <HeroMotion
        headline={heroContent.headline || "Build skills. Lead projects. Join IEEE."}
        subheadline={
          heroContent.subheadline ||
          `The official IEEE Student Branch at ${clubConfig.college.fullName} — workshops, hackathons, and a path into the global IEEE network.`
        }
        primaryCta={heroContent.primaryCta || { label: "Join the branch", href: "/membership" }}
        secondaryCta={heroContent.secondaryCta || { label: "See events", href: "/events" }}
      />

      {/* 1b. Announcements ticker strip */}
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
      <HomeJoinSection
        headline={ctaContent.headline || `Ready to join ${clubConfig.shortName}?`}
        body={
          ctaContent.body ||
          "Membership opens workshops, mentorship, competitions, and IEEE’s global community."
        }
        cta={ctaContent.cta || { label: "Membership guide", href: "/membership" }}
      />
    </div>
  );
}
