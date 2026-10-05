import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { events, eventCategoryEnum } from "@/lib/db/schema";
import { eq, desc, gte, lte, and } from "drizzle-orm";
import { Calendar, MapPin, Info, ArrowRight, Filter } from "lucide-react";

export const metadata: Metadata = {
  title: "Events & Activities Archive",
  description: "Browse all workshops, seminars, and technical activities organized by IEEE NCIT Student Branch",
};

export const dynamic = "force-dynamic";

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; category?: string }>;
}) {
  const params = await searchParams;
  const now = new Date();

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
    .orderBy(desc(events.startDate));

  const categories = eventCategoryEnum.enumValues;

  return (
    <div className="w-full bg-body min-h-screen">
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header Block */}
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <h1 className="font-display text-4xl font-bold tracking-tight text-ieee-navy sm:text-5xl lg:text-6xl">
              Events & Activities Archive
            </h1>
            <div className="mx-auto my-6 h-1 w-20 rounded bg-ieee-blue" />
            <p className="text-base text-slate-600 sm:text-lg">
              Stay up to date with workshops, hackathons, and guest lectures. Register online or view historical event reports.
            </p>
          </div>

          {/* Filters Controls Bar */}
          <div className="mb-10 space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm md:flex md:items-center md:justify-between md:space-y-0 md:space-x-4">
            {/* Status Tabs */}
            <div className="flex select-none self-start rounded-xl bg-stone-100 p-1 text-sm font-semibold">
              <Link
                href="/events"
                className={`rounded-lg px-4 py-2 transition-all duration-200 ${
                  filter === "all" ? "bg-white text-ieee-navy shadow-sm" : "text-stone-600 hover:text-stone-900"
                }`}
              >
                All Events
              </Link>
              <Link
                href="?filter=upcoming"
                className={`rounded-lg px-4 py-2 transition-all duration-200 ${
                  filter === "upcoming" ? "bg-white text-ieee-navy shadow-sm" : "text-stone-600 hover:text-stone-900"
                }`}
              >
                Upcoming
              </Link>
              <Link
                href="?filter=completed"
                className={`rounded-lg px-4 py-2 transition-all duration-200 ${
                  filter === "completed" ? "bg-white text-ieee-navy shadow-sm" : "text-stone-600 hover:text-stone-900"
                }`}
              >
                Completed
              </Link>
            </div>

            {/* Category Dropdowns / Links */}
            <div className="flex flex-wrap items-center gap-2 md:justify-end">
              <div className="mr-2 flex items-center space-x-1.5 text-stone-500">
                <Filter className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wider">Category:</span>
              </div>
              <Link
                href="/events"
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                  !categoryFilter
                    ? "border-ieee-blue/30 bg-brand-50 text-ieee-blue"
                    : "border-stone-200 bg-white text-stone-600 hover:bg-stone-50"
                }`}
              >
                All
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat}
                  href={`?category=${cat}${filter !== "all" ? `&filter=${filter}` : ""}`}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors capitalize ${
                    categoryFilter === cat
                      ? "border-ieee-blue/30 bg-brand-50 text-ieee-blue"
                      : "border-stone-200 bg-white text-stone-600 hover:bg-stone-50"
                  }`}
                >
                  {cat}
                </Link>
              ))}
            </div>
          </div>

          {/* Events Grid */}
          {allEvents.length === 0 ? (
            <div className="mx-auto max-w-lg rounded-2xl border border-stone-200 bg-white p-12 text-center text-slate-600 shadow-sm">
              <Calendar className="mx-auto mb-4 h-12 w-12 text-stone-300" />
              <h3 className="font-display text-xl font-bold text-ieee-navy mb-2">No Events Found</h3>
              <p className="text-base text-slate-600">We couldn&apos;t find any activities matching your active filters.</p>
            </div>
          ) : (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {allEvents.map((event) => {
                const isUpcoming = new Date(event.startDate) >= now;
                return (
                  <div
                    key={event.id}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-all duration-300 hover:shadow-md"
                  >
                    {/* Poster */}
                    <div className="relative h-52 overflow-hidden bg-stone-100">
                      {event.coverImage ? (
                        <img
                          src={event.coverImage}
                          alt={event.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-brand-50">
                          <Calendar className="h-12 w-12 text-ieee-blue/40" />
                        </div>
                      )}

                      {/* Category Badge */}
                      <span className="absolute top-3 left-3 rounded-md bg-ieee-navy/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white shadow">
                        {event.category}
                      </span>

                      {/* Status Badge */}
                      <span
                        className={`absolute top-3 right-3 rounded-md px-3 py-1 text-xs font-bold uppercase tracking-wider shadow ${
                          isUpcoming
                            ? "bg-ieee-blue text-white"
                            : "bg-stone-700 text-white"
                        }`}
                      >
                        {isUpcoming ? "Upcoming" : "Completed"}
                      </span>
                    </div>

                    {/* Content Body */}
                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div className="space-y-3">
                        <p className="font-mono text-xs font-bold uppercase tracking-widest text-ieee-blue">
                          IEEE NCIT • EVENT ARCHIVE
                        </p>

                        <h3 className="font-display text-xl font-bold leading-snug text-ieee-navy transition-colors group-hover:text-ieee-blue line-clamp-2">
                          <Link href={`/events/${event.slug}`}>{event.title}</Link>
                        </h3>

                        <div className="flex flex-col space-y-1.5 pt-1 text-sm text-slate-600">
                          <span className="flex items-center space-x-2">
                            <Calendar className="h-4 w-4 shrink-0 text-ieee-blue" />
                            <span className="font-medium text-stone-700">
                              {new Date(event.startDate).toLocaleDateString("en-US", {
                                weekday: "short",
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </span>
                          </span>
                          <span className="flex items-center space-x-2">
                            <MapPin className="h-4 w-4 shrink-0 text-ieee-blue" />
                            <span className="truncate">{event.venue || (event.isOnline ? "Online" : "TBD")}</span>
                          </span>
                        </div>

                        <p className="pt-2 text-sm leading-relaxed text-slate-600 line-clamp-3">
                          {event.shortDescription || event.description}
                        </p>
                      </div>

                      {/* Footer actions */}
                      <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-4">
                        <Link
                          href={`/events/${event.slug}`}
                          className="inline-flex cursor-pointer items-center space-x-1.5 text-sm font-bold text-slate-600 transition-colors hover:text-ieee-blue"
                        >
                          <Info className="h-4 w-4" />
                          <span>Details</span>
                        </Link>

                        {isUpcoming && event.registrationOpen && (
                          <Link
                            href={`/events/${event.slug}/register`}
                            className="inline-flex items-center space-x-1.5 rounded-lg bg-ieee-blue px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-ieee-navy"
                          >
                            <span>Register</span>
                            <ArrowRight className="h-4 w-4" />
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
