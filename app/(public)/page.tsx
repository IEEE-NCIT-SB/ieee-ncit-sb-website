import { db } from "@/lib/db";
import { events, posts, homepageSections } from "@/lib/db/schema";
import { resolveSite } from "@/lib/tenant/resolve";
import { getHomeContent } from "@/lib/site-content";
import { siteOverrides } from "@/site/overrides";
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
import {
  SiteCardsGridSection,
  SiteHighlightBandSection,
} from "@/components/marketing/site-section-blocks";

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
    const text =
      typeof raw.text === "string"
        ? raw.text.trim()
        : typeof raw.message === "string"
          ? raw.message.trim()
          : "";
    if (!text || raw.enabled === false) return [];

    const schedule =
      raw.schedule === "once" || raw.schedule === "yearly"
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
      const inWindow =
        start <= end
          ? today.monthDay >= start && today.monthDay <= end
          : today.monthDay >= start || today.monthDay <= end;
      if (!inWindow) return [];
    }

    return [
      {
        kind: raw.kind === "banner" ? "banner" : "notice",
        title: typeof raw.title === "string" ? raw.title.trim() : "",
        text,
        link: typeof raw.link === "string" ? raw.link.trim() : "",
        linkLabel: typeof raw.linkLabel === "string" ? raw.linkLabel.trim() : "",
        enabled: true,
        schedule,
        startDate,
        endDate,
      },
    ];
  });
}

export default async function HomePage() {
  const site = resolveSite();
  const homeConfig = getHomeContent(site);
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

  const eventsSectionDef = homeConfig.sections.find((s) => s.type === "events");
  const postsSectionDef = homeConfig.sections.find((s) => s.type === "posts");
  const eventsLimit = eventsSectionDef && "limit" in eventsSectionDef ? eventsSectionDef.limit : 4;
  const postsLimit = postsSectionDef && "limit" in postsSectionDef ? postsSectionDef.limit : 4;

  const [upcomingEvents, recentPosts] = await Promise.all([
    db
      .select()
      .from(events)
      .where(and(eq(events.status, "published"), gte(events.startDate, now)))
      .orderBy(events.startDate)
      .limit(eventsLimit),
    site.features.enableBlog
      ? db
          .select()
          .from(posts)
          .where(eq(posts.status, "published"))
          .orderBy(desc(posts.publishedAt))
          .limit(postsLimit)
      : Promise.resolve([]),
  ]);

  const showingRecentFallback = upcomingEvents.length === 0;
  const displayedEvents = showingRecentFallback
    ? await db
        .select()
        .from(events)
        .where(eq(events.status, "published"))
        .orderBy(desc(events.startDate))
        .limit(eventsLimit)
    : upcomingEvents;
  const heroNextEvent = upcomingEvents[0]
    ? {
        title: upcomingEvents[0].title,
        slug: upcomingEvents[0].slug,
        category: upcomingEvents[0].category,
        startDate: upcomingEvents[0].startDate,
        venue: upcomingEvents[0].venue,
        isOnline: upcomingEvents[0].isOnline,
        mode: upcomingEvents[0].mode,
      }
    : null;

  const dbHero = getSection(sections, "hero");
  const dbAnnouncements = getSection(sections, "announcements");
  const dbEventsSection = getSection(sections, "events_preview");
  const dbPostsSection = getSection(sections, "posts_preview");
  const dbCta = getSection(sections, "cta");

  const heroContent = (dbHero?.content ?? {}) as {
    headline?: string;
    subheadline?: string;
    primaryCta?: { label: string; href: string };
    secondaryCta?: { label: string; href: string };
  };

  const announcementsContent = (dbAnnouncements?.content ?? {}) as { items?: unknown };
  const activeAnnouncements = dbAnnouncements?.enabled
    ? readActiveAnnouncements(announcementsContent.items, now)
    : [];
  const campaignBanners = activeAnnouncements.filter((item) => item.kind === "banner");
  const announcementsItems = activeAnnouncements
    .filter((item) => item.kind === "notice")
    .map(({ text, link }) => ({ text, link }));

  const ctaContent = (dbCta?.content ?? {}) as {
    headline?: string;
    body?: string;
    cta?: { label: string; href: string };
  };

  const HeroComponent = siteOverrides.HomeHero ?? HomeHero;
  const JoinComponent = siteOverrides.HomeJoinSection ?? HomeJoinSection;

  return (
    <div className="w-full">
      {homeConfig.sections.map((section, index) => {
        if (section.enabled === false) return null;
        const key = section.id || `${section.type}-${index}`;

        switch (section.type) {
          case "hero": {
            if (dbHero && !dbHero.enabled) return null;
            return (
              <HeroComponent
                key={key}
                headline={
                  heroContent.headline ||
                  section.headline ||
                  `Learn and build with ${site.identity.shortName}`
                }
                subheadline={
                  heroContent.subheadline ||
                  section.subheadline ||
                  `Workshops, student projects, and IEEE activities at ${site.identity.college.fullName}.`
                }
                primaryCta={
                  heroContent.primaryCta ||
                  section.primaryCta || { label: "Membership guide", href: "/membership" }
                }
                secondaryCta={
                  heroContent.secondaryCta ||
                  section.secondaryCta || { label: "See events", href: "/events" }
                }
                nextEvent={heroNextEvent}
              />
            );
          }

          case "announcements": {
            return (
              <div key={key}>
                {campaignBanners.map((banner, bIdx) => (
                  <HomeCampaignBanner
                    key={`${banner.title}-${banner.startDate}-${bIdx}`}
                    title={banner.title || "A special announcement"}
                    text={banner.text}
                    link={banner.link}
                    linkLabel={banner.linkLabel}
                  />
                ))}
                {announcementsItems.length > 0 ? (
                  <HomeAnnouncementsStrip items={announcementsItems} />
                ) : null}
              </div>
            );
          }

          case "events": {
            if (dbEventsSection && !dbEventsSection.enabled) return null;
            return (
              <HomeEventsSection
                key={key}
                title={dbEventsSection?.title || section.title || "Upcoming Events"}
                showingRecentFallback={showingRecentFallback}
                events={displayedEvents.map((e) => ({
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
            );
          }

          case "posts": {
            if (!site.features.enableBlog || (dbPostsSection && !dbPostsSection.enabled)) {
              return null;
            }
            return (
              <HomePostsSection
                key={key}
                title={dbPostsSection?.title || section.title || "From the branch"}
                posts={recentPosts.map((p) => ({
                  id: p.id,
                  title: p.title,
                  slug: p.slug,
                  excerpt: p.excerpt,
                  coverImage: p.coverImage,
                  publishedAt: p.publishedAt,
                }))}
              />
            );
          }

          case "ways_to_take_part":
            return (
              <HomeWaysToTakePart
                key={key}
                eyebrow={section.eyebrow}
                title={section.title}
                description={section.description}
                items={section.items}
              />
            );

          case "cards_grid":
            return (
              <SiteCardsGridSection
                key={key}
                eyebrow={section.eyebrow}
                title={section.title}
                description={section.description}
                columns={section.columns}
                tone={section.tone}
                items={section.items}
              />
            );

          case "highlight_band":
            return (
              <SiteHighlightBandSection
                key={key}
                eyebrow={section.eyebrow}
                title={section.title}
                body={section.body}
                tone={section.tone}
                primaryCta={section.primaryCta}
                secondaryCta={section.secondaryCta}
              />
            );

          case "cta": {
            if (dbCta && !dbCta.enabled) return null;
            return (
              <JoinComponent
                key={key}
                eyebrow={section.eyebrow}
                headline={
                  ctaContent.headline ||
                  section.headline ||
                  `Ready to join ${site.identity.shortName}?`
                }
                body={
                  ctaContent.body ||
                  section.body ||
                  `Explore membership options and find out how to take part in ${site.identity.shortName} activities.`
                }
                cta={
                  ctaContent.cta ||
                  section.cta || { label: "Membership guide", href: "/membership" }
                }
              />
            );
          }

          case "custom": {
            const CustomBlock = siteOverrides.customSections?.[section.component];
            if (!CustomBlock) return null;
            return <CustomBlock key={key} id={section.id} props={section.props} />;
          }

          default:
            return null;
        }
      })}
    </div>
  );
}
