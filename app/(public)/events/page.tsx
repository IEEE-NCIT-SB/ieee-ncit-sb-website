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
import { ui } from "@/lib/design";
import { cn } from "@/lib/utils";
import { JsonLdScript } from "@/components/seo/json-ld";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { absoluteSiteUrl } from "@/lib/site-url";
import { htmlToPlainText } from "@/lib/content";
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
          <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-site-line bg-site-tint/60 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
            <nav aria-label="Filter events by date" className="flex flex-wrap gap-2">
              <Link
                href={eventFilterHref("all", categoryFilter)}
                className={filter === "all" ? ui.filterTabActive : ui.filterTab}
              >
                All events
              </Link>
              <Link
                href={eventFilterHref("upcoming", categoryFilter)}
                className={filter === "upcoming" ? ui.filterTabActive : ui.filterTab}
              >
                Upcoming
              </Link>
              <Link
                href={eventFilterHref("completed", categoryFilter)}
                className={filter === "completed" ? ui.filterTabActive : ui.filterTab}
              >
                Completed
              </Link>
            </nav>

            <div className="flex flex-wrap items-center gap-2">
              <div className="mr-1 flex items-center gap-1.5 text-sm font-semibold text-site-muted">
                <Filter aria-hidden="true" className="h-4 w-4" />
                <span>Type</span>
              </div>
              <Link
                href={eventFilterHref(filter, undefined)}
                className={!categoryFilter ? ui.chipActive : ui.chip}
              >
                All
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat}
                  href={eventFilterHref(filter, cat)}
                  className={cn(categoryFilter === cat ? ui.chipActive : ui.chip, "capitalize")}
                >
                  {cat}
                </Link>
              ))}
            </div>
          </div>

          {allEvents.length === 0 ? (
            <div className="rounded-2xl border border-site-line bg-white p-8 text-site-muted shadow-2xs sm:p-10">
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
                <div className="mt-5">
                  <Button href="/events" variant="outline" size="sm">
                    Clear filters
                  </Button>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="space-y-4">
              {allEvents.map((event) => {
                const regState = deriveRegistrationState(
                  event,
                  now,
                  clubConfig.features.enableEventRegistration,
                );
                const isUpcoming = !regState.isPast;
                const mode = resolveEventMode(event);
                return (
                  <article
                    key={event.id}
                    className="rounded-2xl border border-site-line bg-white p-4 shadow-2xs transition-[border-color,box-shadow] duration-150 hover:border-ieee-blue/40 hover:shadow-sm motion-reduce:transition-none sm:p-6"
                  >
                    <div
                      className={cn(
                        "grid gap-4 sm:items-start sm:gap-5",
                        event.coverImage
                          ? "grid-cols-1 sm:grid-cols-[8rem_minmax(0,1fr)_auto]"
                          : "grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto]",
                      )}
                    >
                      {event.coverImage ? (
                        <img
                          src={event.coverImage}
                          alt=""
                          loading="lazy"
                          className="aspect-[16/9] w-full rounded-xl object-cover sm:aspect-auto sm:h-24 sm:w-32"
                        />
                      ) : null}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                          <span className="rounded-md bg-brand-50 px-2.5 py-1 capitalize text-ieee-blue">
                            {event.category}
                          </span>
                          <span
                            className={cn(
                              "rounded-md px-2.5 py-1",
                              isUpcoming
                                ? "bg-status-success-tint text-status-success-strong"
                                : "bg-site-tint text-site-muted",
                            )}
                          >
                            {isUpcoming ? "Upcoming" : "Completed"}
                          </span>
                        </div>
                        <h2 className="mt-2 font-display text-heading font-bold leading-tight text-site-ink">
                          <Link href={`/events/${event.slug}`} className="hover:text-site-brand hover:underline">
                            {event.title}
                          </Link>
                        </h2>
                        <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-site-muted">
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
                          <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-site-muted sm:text-base">
                            {htmlToPlainText(event.shortDescription || event.description)}
                          </p>
                        ) : null}
                      </div>
                      <div className="flex flex-wrap items-center gap-2.5 pt-1 sm:justify-end sm:pt-0">
                        <Button
                          href={`/events/${event.slug}`}
                          size="sm"
                          variant="outline"
                          className="flex-1 sm:flex-initial"
                        >
                          <Info className="h-4 w-4" aria-hidden="true" />
                          <span>Details</span>
                        </Button>
                        {regState.canRegister ? (
                          <Button
                            href={`/events/${event.slug}/register`}
                            size="sm"
                            variant="primary"
                            className="flex-1 sm:flex-initial"
                          >
                            <span>Register</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
