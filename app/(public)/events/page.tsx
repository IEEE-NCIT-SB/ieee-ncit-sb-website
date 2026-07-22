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
    <div className="w-full bg-slate-50/50 pt-24 min-h-screen">
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header Block */}
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h1 className="font-display font-bold text-4xl text-ieee-navy">
              Events & Activities Archive
            </h1>
            <div className="w-16 h-1 bg-ieee-blue mx-auto my-4 rounded"></div>
            <p className="text-slate-500 text-sm">
              Stay up to date with workshops, hackathons, and guest lectures. Register online or view historical event reports.
            </p>
          </div>

          {/* Filters Controls Bar */}
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm mb-10 space-y-4 md:space-y-0 md:flex md:items-center md:justify-between md:space-x-4">
            
            {/* Status Tabs */}
            <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold select-none self-start">
              <Link
                href="/events"
                className={`px-4 py-2 rounded-lg transition-all duration-200 ${
                  filter === "all" ? "bg-white text-ieee-navy shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                All Events
              </Link>
              <Link
                href="?filter=upcoming"
                className={`px-4 py-2 rounded-lg transition-all duration-200 ${
                  filter === "upcoming" ? "bg-white text-ieee-navy shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Upcoming
              </Link>
              <Link
                href="?filter=completed"
                className={`px-4 py-2 rounded-lg transition-all duration-200 ${
                  filter === "completed" ? "bg-white text-ieee-navy shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Completed
              </Link>
            </div>

            {/* Category Dropdowns / Links */}
            <div className="flex flex-wrap gap-2 items-center md:justify-end">
              <div className="flex items-center space-x-1 text-slate-400 mr-2">
                <Filter className="h-3.5 w-3.5" />
                <span className="text-xs font-medium">Category:</span>
              </div>
              <Link
                href="/events"
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  !categoryFilter
                    ? "bg-ieee-blue/10 border-ieee-blue/20 text-ieee-blue font-semibold"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                All
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat}
                  href={`?category=${cat}${filter !== "all" ? `&filter=${filter}` : ""}`}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors capitalize ${
                    categoryFilter === cat
                      ? "bg-ieee-blue/10 border-ieee-blue/20 text-ieee-blue font-semibold"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {cat}
                </Link>
              ))}
            </div>
          </div>

          {/* Events Grid */}
          {allEvents.length === 0 ? (
            <div className="bg-white border border-slate-100 rounded-2xl p-12 text-center text-slate-400 max-w-lg mx-auto shadow-sm">
              <Calendar className="h-10 w-10 mx-auto text-slate-300 mb-4" />
              <h3 className="font-display font-semibold text-slate-700 text-lg mb-1">No Events Found</h3>
              <p className="text-xs text-slate-400">We couldn't find any activities matching your active filters.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {allEvents.map((event) => {
                const isUpcoming = new Date(event.startDate) >= now;
                return (
                  <div
                    key={event.id}
                    className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col group h-full"
                  >
                    {/* Poster */}
                    <div className="relative h-48 bg-slate-100 overflow-hidden">
                      {event.coverImage ? (
                        <img
                          src={event.coverImage}
                          alt={event.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-ieee-blue to-ieee-navy flex items-center justify-center">
                          <Calendar className="h-12 w-12 text-white/40" />
                        </div>
                      )}
                      
                      {/* Category Badge */}
                      <span className="absolute top-3 left-3 bg-ieee-blue text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
                        {event.category}
                      </span>

                      {/* Status Badge */}
                      <span
                        className={`absolute top-3 right-3 text-[9px] font-bold px-2 py-0.5 rounded shadow-sm uppercase ${
                          isUpcoming
                            ? "bg-blue-500 text-white"
                            : "bg-slate-600 text-white"
                        }`}
                      >
                        {isUpcoming ? "Upcoming" : "Completed"}
                      </span>
                    </div>

                    {/* Content Body */}
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div className="space-y-3">
                        <p className="text-[10px] font-bold text-ieee-blue tracking-widest uppercase font-mono">
                          IEEE NCIT • EVENT ARCHIVE
                        </p>

                        <h3 className="font-display font-bold text-lg text-slate-800 line-clamp-2 leading-snug group-hover:text-ieee-blue transition-colors">
                          <Link href={`/events/${event.slug}`}>{event.title}</Link>
                        </h3>

                        <div className="flex flex-col space-y-1 text-xs text-slate-500 pt-1">
                          <span className="flex items-center space-x-2">
                            <Calendar className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                            <span className="font-medium text-slate-600">
                              {new Date(event.startDate).toLocaleDateString("en-US", {
                                weekday: "short",
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </span>
                          </span>
                          <span className="flex items-center space-x-2">
                            <MapPin className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                            <span className="truncate">{event.venue || (event.isOnline ? "Online" : "TBD")}</span>
                          </span>
                        </div>

                        <p className="text-xs text-slate-500 leading-relaxed line-clamp-3 pt-2">
                          {event.shortDescription || event.description}
                        </p>
                      </div>

                      {/* Footer actions */}
                      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                        <Link
                          href={`/events/${event.slug}`}
                          className="text-slate-500 hover:text-ieee-blue inline-flex items-center space-x-1.5 font-bold cursor-pointer"
                        >
                          <Info className="h-4 w-4" />
                          <span>Details</span>
                        </Link>

                        {isUpcoming && event.registrationOpen && (
                          <Link
                            href={`/events/${event.slug}`}
                            className="bg-ieee-blue text-white px-3.5 py-2 rounded-lg font-bold hover:bg-ieee-navy transition-colors inline-flex items-center space-x-1"
                          >
                            <span>Register</span>
                            <ArrowRight className="h-3 w-3" />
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
