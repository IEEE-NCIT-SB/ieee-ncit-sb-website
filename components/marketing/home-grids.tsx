"use client";

import Link from "next/link";
import { ArrowRight, Bell, Calendar, MapPin } from "lucide-react";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { clubConfig } from "@/config/club.config";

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
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatMonthDay(date: string | Date) {
  const d = new Date(date);
  return {
    month: d.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
    day: d.getDate().toString().padStart(2, "0"),
  };
}

/** Upcoming events — light surfaces throughout */
export function HomeEventsSection({
  events,
  title,
}: {
  events: EventItem[];
  title: string;
}) {
  const [featured, ...rest] = events;

  return (
    <Reveal>
      <section className="border-b border-stone-200 bg-surface py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex flex-col gap-5 sm:mb-14 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-ieee-blue">
                Calendar
              </p>
              <h2 className="mt-3 font-display text-4xl font-bold tracking-tight text-ieee-navy sm:text-5xl">
                {title}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
                Workshops, talks, and competitions from the student branch.
              </p>
            </div>
            <Button href="/events" variant="outline" size="lg">
              All events
            </Button>
          </div>

          {events.length === 0 ? (
            <p className="border-t border-stone-200 py-12 text-base text-slate-600">
              No upcoming events yet. Check back soon or{" "}
              <Link href="/contact" className="font-semibold text-ieee-blue hover:underline">
                contact the branch
              </Link>
              .
            </p>
          ) : (
            <div>
              <article className="grid overflow-hidden border border-stone-200 bg-body lg:grid-cols-12">
                <div className="relative min-h-[14rem] border-b border-stone-200 bg-brand-50 lg:col-span-5 lg:min-h-[20rem] lg:border-b-0 lg:border-r">
                  {featured.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={featured.coverImage}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : (
                    <div
                      aria-hidden
                      className="absolute inset-0"
                      style={{
                        backgroundImage:
                          "linear-gradient(135deg, rgba(0,98,155,0.08), rgba(0,181,226,0.12)), linear-gradient(rgba(0,98,155,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(0,98,155,0.06) 1px, transparent 1px)",
                        backgroundSize: "auto, 24px 24px, 24px 24px",
                      }}
                    />
                  )}
                  <div className="absolute bottom-5 left-5">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-ieee-blue sm:text-sm">
                      Next up · {featured.category}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col justify-center bg-surface px-6 py-10 sm:px-10 sm:py-12 lg:col-span-7">
                  <h3 className="font-display text-3xl font-bold leading-[1.15] tracking-tight text-ieee-navy sm:text-4xl">
                    <Link href={`/events/${featured.slug}`} className="hover:text-ieee-blue">
                      {featured.title}
                    </Link>
                  </h3>
                  <div className="mt-5 flex flex-wrap gap-x-8 gap-y-3 text-base text-slate-600">
                    <span className="inline-flex items-center gap-2.5">
                      <Calendar className="h-5 w-5 shrink-0 text-ieee-blue" />
                      {formatEventDate(featured.startDate)}
                    </span>
                    <span className="inline-flex items-center gap-2.5">
                      <MapPin className="h-5 w-5 shrink-0 text-ieee-blue" />
                      {featured.venue || (featured.isOnline ? "Online" : "Venue TBA")}
                    </span>
                  </div>
                  <div className="mt-10 flex flex-wrap gap-3">
                    <Button href={`/events/${featured.slug}`} variant="primary" size="lg">
                      Event details
                    </Button>
                    {featured.registrationOpen && clubConfig.features.enableEventRegistration && (
                      <Button href={`/events/${featured.slug}/register`} variant="outline" size="lg">
                        Register
                      </Button>
                    )}
                  </div>
                </div>
              </article>

              {rest.length > 0 && (
                <Stagger className="mt-0 divide-y divide-stone-200 border-x border-b border-stone-200 bg-surface">
                  {rest.map((event) => {
                    const md = formatMonthDay(event.startDate);
                    return (
                      <StaggerItem key={event.id}>
                        <Link
                          href={`/events/${event.slug}`}
                          className="group grid grid-cols-[5rem_1fr_auto] items-center gap-4 px-5 py-6 transition-colors hover:bg-body sm:gap-6 sm:px-8"
                        >
                          <div className="text-center">
                            <p className="text-xs font-bold uppercase tracking-wider text-ieee-blue">
                              {md.month}
                            </p>
                            <p className="mt-0.5 font-display text-3xl font-bold leading-none text-ieee-navy">
                              {md.day}
                            </p>
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-display text-lg font-semibold text-ieee-navy group-hover:text-ieee-blue sm:text-xl">
                              {event.title}
                            </p>
                            <p className="mt-1 truncate text-sm text-slate-600 sm:text-base">
                              {event.category}
                              {" · "}
                              {event.venue || (event.isOnline ? "Online" : "Venue TBA")}
                            </p>
                          </div>
                          <ArrowRight className="h-5 w-5 shrink-0 text-stone-300 transition group-hover:translate-x-0.5 group-hover:text-ieee-blue" />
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
      <section className="border-b border-stone-200 bg-body py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex flex-col gap-5 sm:mb-14 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-ieee-blue">
                Insights
              </p>
              <h2 className="mt-3 font-display text-4xl font-bold tracking-tight text-ieee-navy sm:text-5xl">
                {title}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
                Notes and stories from members of the branch.
              </p>
            </div>
            <Button href="/blog" variant="outline" size="lg">
              All posts
            </Button>
          </div>

          {posts.length === 0 ? (
            <p className="border-t border-stone-200 py-12 text-base text-slate-600">
              No published posts yet.
            </p>
          ) : (
            <Stagger className="divide-y divide-stone-200 border-y border-stone-200 bg-surface">
              {posts.map((post) => (
                <StaggerItem key={post.id}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="group grid gap-4 px-5 py-9 transition-colors hover:bg-body sm:grid-cols-[1fr_auto] sm:items-center sm:px-8"
                  >
                    <div className="min-w-0">
                      <h3 className="font-display text-2xl font-bold text-ieee-navy transition group-hover:text-ieee-blue sm:text-3xl">
                        {post.title}
                      </h3>
                      {post.excerpt && (
                        <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600 line-clamp-2">
                          {post.excerpt}
                        </p>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold uppercase tracking-wider text-ieee-blue">
                      Read
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                    </span>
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

export function HomeProofStrip({
  items,
}: {
  items: { label: string; value: string }[];
}) {
  if (!items.length) return null;

  return (
    <Reveal>
      <section className="border-b border-stone-200 bg-surface py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="mb-8 text-sm font-semibold uppercase tracking-[0.16em] text-ieee-blue">
            At a glance
          </p>
          <dl className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {items.map((item) => (
              <div key={item.label}>
                <dt className="text-sm font-medium uppercase tracking-wider text-slate-600">
                  {item.label}
                </dt>
                <dd className="mt-2 font-display text-4xl font-bold text-ieee-navy">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </Reveal>
  );
}

export function HomeJoinSection({
  headline,
  body,
  cta,
}: {
  headline: string;
  body: string;
  cta: { label: string; href: string };
}) {
  return (
    <Reveal>
      <section className="relative overflow-hidden border-b border-stone-200 bg-body py-20 sm:py-24">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(0,98,155,0.08),transparent_60%)]"
        />
        <div className="relative z-10 mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-ieee-blue">Membership</p>
          <h2 className="mt-3 font-display text-4xl font-bold tracking-tight text-ieee-navy sm:text-5xl">
            {headline}
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">{body}</p>
          <div className="mt-10 flex justify-center">
            <Button href={cta.href} size="lg" variant="primary">
              {cta.label}
            </Button>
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
    <aside aria-label="Branch Announcements" className="border-b border-stone-200 bg-brand-50/70 py-3.5">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4">
          <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ieee-blue px-3 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-xs">
            <Bell className="h-3.5 w-3.5" />
            <span>Notices</span>
          </div>
          <div className="flex flex-1 flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600">
            {items.map((item, idx) => (
              <div key={idx} className="inline-flex items-center gap-2">
                {idx > 0 && <span className="hidden text-stone-400 sm:inline" aria-hidden>•</span>}
                {item.link ? (
                  <Link
                    href={item.link}
                    className="font-medium text-ieee-navy hover:text-ieee-blue hover:underline"
                  >
                    {item.text}
                  </Link>
                ) : (
                  <span className="font-medium text-ieee-navy">{item.text}</span>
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
    <aside aria-label={title} className="border-y border-brand-100 bg-brand-50/70">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-7 sm:px-6 sm:py-9 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex min-w-0 items-start gap-4">
          <span className="mt-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-ieee-blue ring-1 ring-brand-100">
            <Bell className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-ieee-blue">Featured announcement</p>
            <h2 className="mt-1 break-words font-display text-2xl font-bold leading-tight text-ieee-navy sm:text-3xl">
              {title}
            </h2>
            <p className="mt-2 break-words text-base leading-relaxed text-slate-700">{text}</p>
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
