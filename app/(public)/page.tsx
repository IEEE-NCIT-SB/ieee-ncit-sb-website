import { db } from "@/lib/db";
import { events, posts, homepageSections, siteSettings } from "@/lib/db/schema";
import { clubConfig } from "@/config/club.config";
import { eq, desc, gte, and, asc } from "drizzle-orm";
import { HeroMotion } from "@/components/marketing/hero-motion";
import { HomeEventsGrid, HomePostsGrid } from "@/components/marketing/home-grids";
import { AnnouncementTicker } from "@/components/marketing/announcement-ticker";
import { Button } from "@/components/ui/button";
import { Users, Award } from "lucide-react";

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
      .limit(3),
    clubConfig.features.enableBlog
      ? db
          .select()
          .from(posts)
          .where(eq(posts.status, "published"))
          .orderBy(desc(posts.publishedAt))
          .limit(3)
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

  const statsItems = ((stats?.content as { items?: { label: string; value: string }[] })?.items) || [
    { label: "Active Members", value: settingsMap.stat_members || "120+" },
    { label: "Events Organized", value: settingsMap.stat_events || "45+" },
    { label: "Awards & Grants", value: settingsMap.stat_awards || "8+" },
    { label: "Years Active", value: settingsMap.stat_years || "4+" },
  ];

  const announcementItems =
    ((announcements?.content as { items?: { text: string; link?: string }[] })?.items) || [];

  return (
    <div className="w-full">
      <HeroMotion
        headline={heroContent.headline || "Fostering Technical Innovation & Leadership"}
        subheadline={
          heroContent.subheadline ||
          `Welcome to the IEEE Student Branch at ${clubConfig.college.fullName}. Workshops, hackathons, and professional growth.`
        }
        primaryCta={heroContent.primaryCta || { label: "Join Student Branch", href: "/membership" }}
        secondaryCta={heroContent.secondaryCta || { label: "Explore Events", href: "/events" }}
      />

      {stats && (
        <section className="border-b border-stone-200 bg-surface py-10">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 text-center md:grid-cols-4 sm:px-6 lg:px-8">
            {statsItems.map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="font-display text-3xl font-bold text-ieee-navy">{item.value}</div>
                <p className="text-xs font-semibold uppercase tracking-wider text-secondary">{item.label}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {announcements && announcementItems.length > 0 && (
        <AnnouncementTicker items={announcementItems} />
      )}

      {(!eventsSection || eventsSection.enabled) && (
        <HomeEventsGrid
          title={eventsSection?.title || "Upcoming Events & Activities"}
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

      {clubConfig.features.enableBlog && (!postsSection || postsSection.enabled) && (
        <HomePostsGrid
          title={postsSection?.title || "Latest from the Blog"}
          posts={recentPosts.map((p) => ({
            id: p.id,
            title: p.title,
            slug: p.slug,
            excerpt: p.excerpt,
            coverImage: p.coverImage,
          }))}
        />
      )}

      {cta && (
        <section className="border-t border-stone-200 bg-surface py-16">
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
            <Users className="mx-auto mb-4 h-8 w-8 text-ieee-blue" />
            <h2 className="font-display text-3xl font-bold text-ieee-navy">
              {(cta.content as { headline?: string }).headline || "Ready to join IEEE NCIT?"}
            </h2>
            <p className="mt-3 text-secondary">
              {(cta.content as { body?: string }).body ||
                "Become a member and access workshops, mentorship, and a global network."}
            </p>
            <div className="mt-8 flex justify-center">
              <Button
                href={(cta.content as { cta?: { href: string } }).cta?.href || "/membership"}
                size="lg"
              >
                {(cta.content as { cta?: { label: string } }).cta?.label || "Membership Guide"}
              </Button>
            </div>
            <Award className="mx-auto mt-4 h-4 w-4 text-ieee-gold" />
          </div>
        </section>
      )}
    </div>
  );
}
