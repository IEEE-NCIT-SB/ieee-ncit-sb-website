import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { events, eventCategoryEnum } from "@/lib/db/schema";
import { eq, desc, gte, lte, and, asc, sql } from "drizzle-orm";
import { Calendar, Clock, MapPin, Info, ArrowRight, Filter, Ticket, TrendingUp, Video, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageIntro } from "@/components/marketing/page-intro";
import { resolveSite } from "@/lib/tenant/resolve";
import { clubConfig } from "@/config/club.config";
import { JsonLdScript } from "@/components/seo/json-ld";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { absoluteSiteUrl } from "@/lib/site-url";
import {
  deriveRegistrationState,
  resolveEventMode,
  type EventRegistrationMode,
} from "@/lib/events/registration-policy";

const site = resolveSite();

const SKILL_LABELS: Record<string, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
  all: "All levels",
};

function ModeBadge({ mode }: { mode: EventRegistrationMode }) {
  if (mode === "in_person") {
    return (
      <span className="inline-flex items-center gap-1.5">
        <Building2 className="h-4 w-4 shrink-0 text-site-brand" />
        In person
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5">
      <Video className="h-4 w-4 shrink-0 text-site-brand" />
      {mode === "hybrid" ? "Hybrid" : "Online"}
    </span>
  );
}

export const metadata: Metadata = {
  title: "Events & Activities Archive",
  description: `Browse all workshops, seminars, and technical activities organized by ${site.identity.name}`,
};

export const dynamic = "force-dynamic";

function eventFilterHref(nextFilter: string, nextCategory?: string) {
  const query = new URLSearchParams();
  if (nextFilter !== "all") query.set("filter", nextFilter);
  if (nextCategory) query.set("category", nextCategory);
  const value = query.toString();
  return value ? `/events?${value}` : "/events";
}

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; category?: string }>;
}) {
  const params = await searchParams;
  const now = new Date();
  const nowTimestamp = now.toISOString();

  const filter = params.filter || "all";
  const categoryFilter = params.category;

  const conditions = [eq(events.status, "published")];

  if (filter === "upcoming") {
    conditions.push(gte(events.startDate, now));
  } else if (filter === "completed") {
    conditions.push(lte(events.startDate, now));
  }

  if (
    categoryFilter &&
    eventCategoryEnum.enumValues.includes(
      categoryFilter as (typeof eventCategoryEnum.enumValues)[number]
    )
  ) {
    conditions.push(
      eq(
        events.category,
        categoryFilter as (typeof eventCategoryEnum.enumValues)[number]
      )
    );
  }

  const allEvents = await db
    .select()
    .from(events)
    .where(and(...conditions))
    .orderBy(
      ...(filter === "upcoming"
        ? [asc(events.startDate)]
        : filter === "completed"
          ? [desc(events.startDate)]
          : [
              sql`CASE WHEN ${events.startDate} >= ${nowTimestamp}::timestamptz THEN 0 ELSE 1 END`,
              sql`CASE WHEN ${events.startDate} >= ${nowTimestamp}::timestamptz THEN ${events.startDate} END ASC`,
              desc(events.startDate),
            ]),
    );

  const categories = eventCategoryEnum.enumValues;

  const breadcrumbLd = breadcrumbJsonLd([
    { name: "Home", url: absoluteSiteUrl("") },
    { name: "Events", url: absoluteSiteUrl("events") },
  ]);

  return (
    <div className="min-h-screen w-full bg-site-canvas">
      <JsonLdScript data={breadcrumbLd} />
      <PageIntro
        eyebrow={`What’s happening at ${site.identity.shortName}`}
        title="Events and activities"
        description="Find workshops, seminars, competitions, and branch gatherings. Each listing includes its date, venue, and registration details."
      />
      <section className="py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-5 border-y border-site-line py-4 sm:flex-row sm:items-start sm:justify-between">
            <nav aria-label="Filter events by date" className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
              <Link
                href={eventFilterHref("all", categoryFilter)}
                className={`border-b-2 pb-2 transition-colors ${
                  filter === "all" ? "border-site-brand text-site-ink" : "border-transparent text-site-muted hover:text-site-ink"
                }`}
              >
                All events
              </Link>
              <Link
                href={eventFilterHref("upcoming", categoryFilter)}
                className={`border-b-2 pb-2 transition-colors ${
                  filter === "upcoming" ? "border-site-brand text-site-ink" : "border-transparent text-site-muted hover:text-site-ink"
                }`}
              >
                Upcoming
              </Link>
              <Link
                href={eventFilterHref("completed", categoryFilter)}
                className={`border-b-2 pb-2 transition-colors ${
                  filter === "completed" ? "border-site-brand text-site-ink" : "border-transparent text-site-muted hover:text-site-ink"
                }`}
              >
                Completed
              </Link>
            </nav>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-site-muted">
                <Filter aria-hidden="true" className="h-4 w-4" />
                <span>Type</span>
              </div>
              <Link
                href={eventFilterHref(filter, undefined)}
                className={`text-sm capitalize transition-colors ${
                  !categoryFilter
                    ? "font-semibold text-site-brand underline decoration-2 underline-offset-4"
                    : "text-site-muted hover:text-site-ink"
                }`}
              >
                All
              </Link>
              {categories.map((cat) => (
                <Link
                key={cat}
                  href={eventFilterHref(filter, cat)}
                  className={`text-sm capitalize transition-colors ${
                  categoryFilter === cat
                      ? "font-semibold text-site-brand underline decoration-2 underline-offset-4"
                      : "text-site-muted hover:text-site-ink"
                  }`}
                >
                  {cat}
                </Link>
              ))}
            </div>
          </div>

          {allEvents.length === 0 ? (
            <div className="border-y border-site-line py-12 text-site-muted">
              <Calendar className="mb-4 h-8 w-8 text-site-brand" />
              <h2 className="font-display text-xl font-bold text-site-ink">
                {filter !== "all" || categoryFilter ? "No events match these filters" : "No events are published yet"}
              </h2>
              <p className="mt-2 max-w-xl text-base leading-relaxed text-site-muted">
                {filter !== "all" || categoryFilter
                  ? "Try a different date or type, or clear the filters to see all published events."
                  : "New activities will appear here once their dates and details are confirmed."}
              </p>
              {filter !== "all" || categoryFilter ? (
                <Link href="/events" className="mt-4 inline-flex min-h-11 items-center font-semibold text-site-brand hover:underline">
                  Clear filters
                </Link>
              ) : null}
            </div>
          ) : (
            <div className="divide-y divide-site-line border-y border-site-line">
              {allEvents.map((event) => {
                const regState = deriveRegistrationState(
                  event,
                  now,
                  clubConfig.features.enableEventRegistration,
                );
                const isUpcoming = !regState.isPast;
                const mode = resolveEventMode(event);
                return (
                  <article key={event.id} className="py-6 sm:py-7">
                    <div className={`grid gap-x-5 gap-y-4 ${
                      event.coverImage
                        ? "grid-cols-[5rem_minmax(0,1fr)] sm:grid-cols-[7rem_minmax(0,1fr)_auto]"
                        : "grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto]"
                    }`}>
                      {event.coverImage ? (
                        <img
                          src={event.coverImage}
                          alt=""
                          loading="lazy"
                          className="h-20 w-20 rounded-md object-cover sm:h-[5.5rem] sm:w-28"
                        />
                      ) : null}
                      <div className="min-w-0">
                        <p className="text-sm font-semibold capitalize text-site-brand">
                          {event.category} <span className="px-1 text-site-muted" aria-hidden="true">·</span>
                          <span className={isUpcoming ? "text-site-brand" : "text-site-muted"}>
                            {isUpcoming ? "Upcoming" : "Completed"}
                          </span>
                        </p>
                        <h2 className="mt-1 font-display text-heading font-bold leading-tight text-site-ink">
                          <Link href={`/events/${event.slug}`} className="hover:text-site-brand">
                            {event.title}
                          </Link>
                        </h2>
                        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-site-muted">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-4 w-4 shrink-0 text-site-brand" />
                            {new Date(event.startDate).toLocaleDateString("en-US", {
                              timeZone: "Asia/Kathmandu",
                              weekday: "short",
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-4 w-4 shrink-0 text-site-brand" />
                            {new Date(event.startDate).toLocaleTimeString("en-US", {
                              timeZone: "Asia/Kathmandu",
                              hour: "2-digit",
                              minute: "2-digit",
                              hour12: true,
                            })}{" "}
                            NPT
                          </span>
                          <ModeBadge mode={mode} />
                          {event.venue ? (
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="h-4 w-4 shrink-0 text-site-brand" />
                              {event.venue}
                            </span>
                          ) : null}
                          {event.fee ? (
                            <span className="inline-flex items-center gap-1.5">
                              <Ticket className="h-4 w-4 shrink-0 text-site-brand" />
                              {event.fee}
                            </span>
                          ) : null}
                          {event.skillLevel ? (
                            <span className="inline-flex items-center gap-1.5">
                              <TrendingUp className="h-4 w-4 shrink-0 text-site-brand" />
                              {SKILL_LABELS[event.skillLevel] ?? event.skillLevel}
                            </span>
                          ) : null}
                        </div>
                        {event.shortDescription || event.description ? (
                          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-site-muted sm:text-base">
                            {event.shortDescription || event.description}
                          </p>
                        ) : null}
                      </div>
                      <div className={`flex items-center gap-4 ${event.coverImage ? "col-span-2" : ""} sm:col-span-1 sm:justify-end`}>
                        <Link
                          href={`/events/${event.slug}`}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-site-brand hover:underline"
                        >
                          <Info className="h-4 w-4" />
                          Details
                        </Link>
                        {regState.canRegister ? (
                          <Button href={`/events/${event.slug}/register`} size="sm" variant="primary">
                            Register <ArrowRight className="h-4 w-4" />
                          </Button>
                        ) : null}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
