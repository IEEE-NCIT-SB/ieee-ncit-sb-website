"use client";

import Link from "next/link";
import { ArrowRight, Bell, Building2, Calendar, MapPin, Ticket, Users, Video } from "lucide-react";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { useTrack } from "@/lib/analytics";
import { resolveSite } from "@/lib/tenant/resolve";
import { getSiteIcon, type SiteIconName } from "@/lib/site-content/icons";
import { ui } from "@/lib/design";
import { cn } from "@/lib/utils";
import {
  deriveRegistrationState,
  resolveEventMode,
  type EventRegistrationStatus,
} from "@/lib/events/registration-policy";

type EventItem = {
  id: number;
  title: string;
  slug: string;
  category: string;
  startDate: string | Date;
  venue: string | null;
  isOnline: boolean;
  coverImage: string | null;
  registrationOpen: boolean;
  status?: string;
  mode?: "in_person" | "online" | "hybrid" | null;
  fee?: string | null;
  registrationStatus?: EventRegistrationStatus | null;
  registrationDeadline?: string | Date | null;
  maxAttendees?: number | null;
};

type PostItem = {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImage: string | null;
  publishedAt?: string | Date | null;
};

function formatEventDate(date: string | Date) {
  return new Date(date).toLocaleDateString("en-US", {
    timeZone: "Asia/Kathmandu",
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatMonthDay(date: string | Date) {
  const d = new Date(date);
  return {
    month: d.toLocaleDateString("en-US", { timeZone: "Asia/Kathmandu", month: "short" }).toUpperCase(),
    day: new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kathmandu", day: "2-digit" }).format(d),
  };
}

/** Upcoming events (with fallback to recent published activities) */
export function HomeEventsSection({
  events,
  title,
  showingRecentFallback = false,
}: {
  events: EventItem[];
  title: string;
  showingRecentFallback?: boolean;
}) {
  const [featured, ...rest] = events;
  const site = resolveSite();
  const track = useTrack();
  const headingTitle =
    showingRecentFallback && title === "Upcoming Events"
      ? "Recent Events & Activities"
      : title;

  const featuredMode = featured ? resolveEventMode(featured) : "in_person";
  const featuredState = featured
    ? deriveRegistrationState(
        {
          status: featured.status ?? "published",
          registrationOpen: featured.registrationOpen,
          startDate: new Date(featured.startDate),
          registrationStatus: featured.registrationStatus ?? null,
          registrationDeadline: featured.registrationDeadline
            ? new Date(featured.registrationDeadline)
            : null,
          maxAttendees: featured.maxAttendees ?? null,
          isOnline: featured.isOnline,
          venue: featured.venue,
          mode: featured.mode ?? null,
        },
        new Date(),
        site.features.enableEventRegistration,
      )
    : null;
  const featuredBadge = featured
    ? `${featuredState?.isPast ? "Completed" : "Next up"} · ${featured.category}`
    : "";

  return (
    <Reveal>
      <section className="border-b border-site-line bg-site-tint py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col gap-5 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <h2 className="font-display text-section font-bold tracking-tight text-site-ink">
                {headingTitle}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-site-muted sm:text-lg">
                {showingRecentFallback
                  ? "Highlights from recent branch workshops, seminars, and student activities."
                  : "Confirmed branch events with dates, venue details, and registration."}
              </p>
            </div>
            <Button href="/events" variant="outline" size="lg" className="w-full sm:w-auto">
              All events
            </Button>
          </div>

          {events.length === 0 ? (
            <div className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-site-line bg-white p-6 shadow-2xs sm:flex-row sm:items-center sm:p-8">
              <div>
                <p className="font-display text-lg font-bold text-site-ink">
                  No upcoming events have been published yet
                </p>
                <p className="mt-1 text-base text-site-muted">
                  Browse the archive or reach out to our officers for upcoming activities.
                </p>
              </div>
              <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:gap-3">
                <Button href="/events" variant="outline" size="md" className="w-full sm:w-auto">
                  Browse archive
                </Button>
                <Button href="/contact" variant="primary" size="md" className="w-full sm:w-auto">
                  Contact branch
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <article className="grid overflow-hidden rounded-2xl border border-site-line bg-white shadow-2xs lg:grid-cols-[0.618fr_1fr]">
                <div className="relative min-h-[14rem] border-b border-site-line bg-site-tint lg:min-h-[20rem] lg:border-b-0 lg:border-r">
                  {featured.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={featured.coverImage}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : (
                    <div aria-hidden className="absolute inset-0 flex items-center justify-center bg-brand-50">
                      <Calendar className="h-10 w-10 text-site-brand/50" />
                    </div>
                  )}
                  <div className="absolute bottom-4 left-4 sm:bottom-5 sm:left-5">
                    <p className="rounded-lg border border-site-line bg-white px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-site-brand shadow-2xs">
                      {featuredBadge}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col justify-center bg-site-canvas px-6 py-10 sm:px-10 sm:py-12">
                  <h3 className="font-display text-heading font-bold leading-tight tracking-tight text-site-ink">
                    <Link href={`/events/${featured.slug}`} className="hover:text-ieee-blue">
                      {featured.title}
                    </Link>
                  </h3>
                  <div className="mt-5 flex flex-wrap gap-x-8 gap-y-3 text-base text-site-muted">
                    <span className="inline-flex items-center gap-2.5">
                      <Calendar className="h-5 w-5 shrink-0 text-site-brand" />
                      {formatEventDate(featured.startDate)}
                    </span>
                    <span className="inline-flex items-center gap-2.5">
                      {featuredMode === "in_person" ? (
                        <Building2 className="h-5 w-5 shrink-0 text-site-brand" />
                      ) : (
                        <Video className="h-5 w-5 shrink-0 text-site-brand" />
                      )}
                      {featuredMode === "in_person"
                        ? "In person"
                        : featuredMode === "hybrid"
                          ? "Hybrid"
                          : "Online"}
                    </span>
                    <span className="inline-flex items-center gap-2.5">
                      <MapPin className="h-5 w-5 shrink-0 text-site-brand" />
                      {featured.venue || (featuredMode === "in_person" ? "Venue TBA" : "Online")}
                    </span>
                    {featured.fee ? (
                      <span className="inline-flex items-center gap-2.5">
                        <Ticket className="h-5 w-5 shrink-0 text-site-brand" />
                        {featured.fee}
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-10 flex flex-wrap gap-3">
                    <Button href={`/events/${featured.slug}`} variant="primary" size="lg">
                      Event details
                    </Button>
                    {featuredState?.canRegister && (
                      <Button
                        href={`/events/${featured.slug}/register`}
                        variant="outline"
                        size="lg"
                        onClick={() =>
                          track({
                            name: "cta_click",
                            props: { target: "get_involved", location: "home_featured_event" },
                          })
                        }
                      >
                        Register
                      </Button>
                    )}
                  </div>
                </div>
              </article>

              {rest.length > 0 && (
                <Stagger className="mt-0 divide-y divide-site-line overflow-hidden rounded-2xl border border-site-line bg-site-canvas shadow-2xs">
                  {rest.map((event) => {
                    const md = formatMonthDay(event.startDate);
                    return (
                      <StaggerItem key={event.id}>
                        <Link
                          href={`/events/${event.slug}`}
                          className="group grid grid-cols-[3.75rem_minmax(0,1fr)_auto] items-center gap-3 px-4 py-4 transition-colors hover:bg-body focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ieee-cyan sm:grid-cols-[5rem_1fr_auto] sm:gap-6 sm:px-8 sm:py-6"
                        >
                          <div className="text-center">
                            <p className="text-sm font-bold uppercase tracking-wider text-site-brand">
                              {md.month}
                            </p>
                            <p className="mt-0.5 font-display text-heading font-bold leading-none text-site-ink">
                              {md.day}
                            </p>
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-display text-heading font-semibold leading-tight text-site-ink group-hover:text-site-brand">
                              {event.title}
                            </p>
                            <p className="mt-1 truncate text-sm text-site-muted sm:text-base">
                              {event.category}
                              {" · "}
                              {event.venue || (resolveEventMode(event) === "in_person" ? "Venue TBA" : "Online")}
                            </p>
                          </div>
                          <ArrowRight className="h-5 w-5 shrink-0 text-site-muted/40 transition group-hover:translate-x-0.5 group-hover:text-site-brand" />
                        </Link>
                      </StaggerItem>
                    );
                  })}
                </Stagger>
              )}
            </div>
          )}
        </div>
      </section>
    </Reveal>
  );
}

export function HomePostsSection({ posts, title }: { posts: PostItem[]; title: string }) {
  return (
    <Reveal>
      <section className="border-b border-site-line bg-site-canvas py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col gap-5 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <h2 className="font-display text-section font-bold tracking-tight text-site-ink">
                {title}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-site-muted sm:text-lg">
                Articles and project reports published by the student branch.
              </p>
            </div>
            <Button href="/blog" variant="outline" size="lg" className="w-full sm:w-auto">
              All posts
            </Button>
          </div>

          {posts.length === 0 ? (
            <div className="rounded-2xl border border-site-line bg-site-tint/50 p-6 sm:p-8">
              <p className="font-display text-lg font-bold text-site-ink">
                No articles have been published yet
              </p>
              <p className="mt-1 text-base text-site-muted">
                Verified technical writing and branch reports will appear here when published.
              </p>
            </div>
          ) : (
            <Stagger className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {posts.map((post) => (
                <StaggerItem key={post.id}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className={cn(ui.interactiveCard, "group flex h-full flex-col overflow-hidden")}
                  >
                    {post.coverImage ? (
                      <div className="aspect-[16/9] w-full overflow-hidden border-b border-site-line bg-site-tint">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={post.coverImage}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      </div>
                    ) : null}
                    <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                      <div>
                        {post.publishedAt ? (
                          <p className="text-xs font-semibold text-site-muted">
                            {new Date(post.publishedAt).toLocaleDateString("en-US", {
                              timeZone: "Asia/Kathmandu",
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </p>
                        ) : null}
                        <h3 className="mt-1.5 font-display text-heading font-bold leading-snug text-site-ink transition-colors group-hover:text-ieee-blue">
                          {post.title}
                        </h3>
                        {post.excerpt ? (
                          <p className="mt-2.5 line-clamp-2 text-base leading-relaxed text-site-muted">
                            {post.excerpt}
                          </p>
                        ) : null}
                      </div>
                      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-ieee-blue group-hover:underline">
                        <span>Read article</span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </StaggerItem>
              ))}
            </Stagger>
          )}
        </div>
      </section>
    </Reveal>
  );
}

export function HomeWaysToTakePart({
  eyebrow: _eyebrow = "Take part",
  title = "Find your next step",
  description = "Start with current information, then contact the branch if you need help choosing where to begin.",
  items,
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
  items?: {
    href: string;
    label: string;
    detail: string;
    icon: SiteIconName;
  }[];
} = {}) {
  const track = useTrack();
  const paths = items && items.length > 0
    ? items
    : [
        {
          href: "/events",
          label: "Attend an event",
          detail: "See activities with confirmed dates and registration details.",
          icon: "calendar" as SiteIconName,
        },
        {
          href: "/membership",
          label: "Explore membership",
          detail: "Understand IEEE student membership and how to get involved.",
          icon: "users" as SiteIconName,
        },
        {
          href: "/contact",
          label: "Bring an idea",
          detail: "Ask the branch about projects, volunteering, or collaboration.",
          icon: "mail" as SiteIconName,
        },
      ];
  return (
    <Reveal>
      <section className="border-b border-site-line bg-site-canvas py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl sm:mb-10">
            <h2 className="font-display text-section font-bold tracking-tight text-site-ink">{title}</h2>
            <p className="mt-3 text-base leading-relaxed text-site-muted">
              {description}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:gap-6">
            {paths.map(({ href, label, detail, icon }) => {
              const Icon = getSiteIcon(icon);
              return (
              <Link
                key={href}
                href={href}
                onClick={() => track({ name: "cta_click", props: { target: "get_involved", location: href } })}
                className={cn(ui.interactiveCard, "group flex h-full items-start gap-4 p-5 sm:p-6")}
              >
                <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-ieee-blue">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 font-display text-lg font-bold text-site-ink group-hover:text-ieee-blue">
                    {label}
                    <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                  <span className="mt-2 block text-base leading-relaxed text-site-muted">{detail}</span>
                </span>
              </Link>
              );
            })}
          </div>
        </div>
      </section>
    </Reveal>
  );
}

export function HomeJoinSection({
  eyebrow: _eyebrow = "Membership",
  headline,
  body,
  cta,
}: {
  eyebrow?: string;
  headline: string;
  body: string;
  cta: { label: string; href: string };
}) {
  const track = useTrack();
  return (
    <Reveal>
      <section className="bg-site-canvas py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 rounded-2xl bg-ieee-blue px-6 py-10 text-white shadow-sm sm:px-10 sm:py-12 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="font-display text-section font-bold tracking-tight text-white">
                {headline}
              </h2>
              <p className="m-0 mt-3 text-base leading-relaxed text-white/90 sm:text-lg">
                {body}
              </p>
            </div>
            <div className="flex flex-col gap-3 shrink-0 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href={cta.href}
                onClick={() => track({ name: "cta_click", props: { target: "join", location: "home_membership" } })}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-base font-semibold text-ieee-navy shadow-2xs transition-colors hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan"
              >
                <span>{cta.label}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/35 bg-white/10 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan"
              >
                Contact us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Reveal>
  );
}

export function HomeAnnouncementsStrip({
  items,
}: {
  items: { text: string; link?: string }[];
}) {
  if (!items.length) return null;

  return (
    <aside aria-label="Branch Announcements" className="border-b border-site-line bg-site-tint py-3.5">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4">
          <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-site-brand px-3 py-1 text-sm font-bold uppercase tracking-wider text-white shadow-xs">
            <Bell className="h-3.5 w-3.5" />
            <span>Notices</span>
          </div>
          <div className="flex flex-1 flex-wrap items-center gap-x-6 gap-y-2 text-sm text-site-muted">
            {items.map((item, idx) => (
              <div key={idx} className="inline-flex items-center gap-2">
                {idx > 0 && <span className="hidden text-site-muted/60 sm:inline" aria-hidden>•</span>}
                {item.link ? (
                  <Link
                    href={item.link}
                    className="font-medium text-site-ink hover:text-site-brand hover:underline"
                  >
                    {item.text}
                  </Link>
                ) : (
                  <span className="font-medium text-site-ink">{item.text}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}

export function HomeCampaignBanner({
  title,
  text,
  link,
  linkLabel,
}: {
  title: string;
  text: string;
  link?: string;
  linkLabel?: string;
}) {
  return (
    <aside aria-label={title} className="border-y border-site-line bg-site-tint">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-7 sm:px-6 sm:py-9 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex min-w-0 items-start gap-4">
          <span className="mt-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-site-canvas text-site-brand ring-1 ring-site-line">
            <Bell className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="break-words font-display text-heading font-bold leading-tight text-site-ink">
              {title}
            </h2>
            <p className="mt-2 break-words text-base leading-relaxed text-site-muted">{text}</p>
          </div>
        </div>
        {link ? (
          <Button href={link} variant="primary" size="md" className="w-full shrink-0 sm:w-auto lg:ml-8">
            {linkLabel || "Learn more"}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        ) : null}
      </div>
    </aside>
  );
}
