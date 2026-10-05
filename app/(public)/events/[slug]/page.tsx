import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { events, users, eventAttendees } from "@/lib/db/schema";
import { eq, desc, not, and, count } from "drizzle-orm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SafeContent } from "@/components/content/safe-content";
import { clubConfig } from "@/config/club.config";
import { ShareButtons } from "@/components/marketing/share-buttons";
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Video,
  ExternalLink,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CalendarCheck,
  Building2,
} from "lucide-react";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  try {
    const allEvents = await db
      .select({ slug: events.slug })
      .from(events)
      .where(eq(events.status, "published"));

    return allEvents.map((e) => ({ slug: e.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const event = await db
    .select()
    .from(events)
    .where(eq(events.slug, slug))
    .then((r) => r[0] ?? null);

  if (!event) return { title: "Event Not Found | IEEE NCIT" };

  return {
    title: `${event.title} | IEEE NCIT Events`,
    description: event.shortDescription || event.description.slice(0, 160),
    openGraph: event.coverImage
      ? {
          title: event.title,
          description: event.shortDescription || undefined,
          images: [{ url: event.coverImage }],
        }
      : undefined,
  };
}

function getGoogleCalendarUrl(event: {
  title: string;
  description?: string | null;
  shortDescription?: string | null;
  startDate: Date;
  endDate?: Date | null;
  venue?: string | null;
}) {
  const pad = (n: number) => String(n).padStart(2, "0");
  const formatUTC = (d: Date) => {
    return (
      d.getUTCFullYear() +
      pad(d.getUTCMonth() + 1) +
      pad(d.getUTCDate()) +
      "T" +
      pad(d.getUTCHours()) +
      pad(d.getUTCMinutes()) +
      pad(d.getUTCSeconds()) +
      "Z"
    );
  };
  const start = formatUTC(new Date(event.startDate));
  const end = event.endDate
    ? formatUTC(new Date(event.endDate))
    : formatUTC(new Date(new Date(event.startDate).getTime() + 2 * 60 * 60 * 1000));
  const details = encodeURIComponent(
    `${event.shortDescription || ""}\n\nOrganized by IEEE NCIT Student Branch (STB98471)\nNepal College of Information Technology`
  );
  const location = encodeURIComponent(event.venue || "NCIT Campus, Balkumari, Lalitpur, Nepal");
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    event.title
  )}&dates=${start}/${end}&details=${details}&location=${location}`;
}

export default async function EventDetailPage({ params }: Props) {
  const { slug } = await params;
  const event = await db
    .select()
    .from(events)
    .where(eq(events.slug, slug))
    .then((r) => r[0] ?? null);

  if (!event || event.status !== "published") notFound();

  const [organizer, attendeeResult, moreEvents] = await Promise.all([
    db
      .select()
      .from(users)
      .where(eq(users.id, event.createdBy))
      .then((r) => r[0] ?? null),
    db
      .select({ count: count() })
      .from(eventAttendees)
      .where(eq(eventAttendees.eventId, event.id))
      .then((r) => r[0]?.count ?? 0),
    db
      .select()
      .from(events)
      .where(and(eq(events.status, "published"), not(eq(events.id, event.id))))
      .orderBy(desc(events.startDate))
      .limit(3),
  ]);

  const now = new Date();
  const eventStartDate = new Date(event.startDate);
  const eventEndDate = event.endDate ? new Date(event.endDate) : null;
  const isPast = eventEndDate ? eventEndDate < now : eventStartDate < now;

  const dateOptions: Intl.DateTimeFormatOptions = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  };

  const timeOptions: Intl.DateTimeFormatOptions = {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  };

  const formattedDate = eventStartDate.toLocaleDateString("en-US", dateOptions);
  const formattedStartTime = eventStartDate.toLocaleTimeString("en-US", timeOptions);
  const formattedEndTime = eventEndDate ? eventEndDate.toLocaleTimeString("en-US", timeOptions) : null;
  const calUrl = getGoogleCalendarUrl(event);

  return (
    <div className="w-full bg-body min-h-screen">
      {/* Sub-header Breadcrumb Bar */}
      <div className="border-b border-stone-200/80 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <nav className="flex items-center space-x-2 text-xs font-semibold text-slate-600 sm:text-sm">
            <Link href="/" className="hover:text-ieee-blue transition-colors">
              Home
            </Link>
            <span className="text-stone-400">/</span>
            <Link href="/events" className="hover:text-ieee-blue transition-colors">
              Events
            </Link>
            <span className="text-stone-400">/</span>
            <span className="max-w-[200px] truncate text-ieee-navy font-bold sm:max-w-md">
              {event.title}
            </span>
          </nav>

          <Button href="/events" variant="ghost" size="sm" className="hidden sm:inline-flex">
            <ArrowLeft className="h-4 w-4" />
            <span>All Events</span>
          </Button>
        </div>
      </div>

      {/* Hero Header Block */}
      <section className="border-b border-stone-200/80 bg-white py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="space-y-4 max-w-4xl">
            {/* Badges row */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-brand-50 px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-ieee-blue border border-ieee-blue/20">
                {event.category}
              </span>

              {isPast ? (
                <span className="rounded-md bg-stone-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-stone-600">
                  Completed Event
                </span>
              ) : event.registrationOpen ? (
                <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700 border border-emerald-200">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  Registration Open
                </span>
              ) : (
                <span className="rounded-md bg-brand-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-700 border border-brand-200">
                  Upcoming Event
                </span>
              )}

              {event.isOnline ? (
                <span className="inline-flex items-center gap-1 rounded-md bg-cyan-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-cyan-800 border border-cyan-200">
                  <Video className="h-3 w-3" />
                  Virtual Session
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-800 border border-amber-200">
                  <Building2 className="h-3 w-3" />
                  In-Person
                </span>
              )}
            </div>

            {/* Event Title */}
            <h1 className="font-display text-3xl font-bold tracking-tight text-ieee-navy sm:text-4xl lg:text-5xl leading-tight">
              {event.title}
            </h1>

            {/* Subtitle / Excerpt */}
            {event.shortDescription && (
              <p className="text-base text-slate-600 sm:text-lg leading-relaxed">
                {event.shortDescription}
              </p>
            )}

            {/* Quick Metadata Pill Strip */}
            <div className="flex flex-wrap items-center gap-4 pt-2 text-sm text-slate-600 sm:gap-6">
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-ieee-blue shrink-0" />
                <span className="font-medium text-stone-800">{formattedDate}</span>
              </div>

              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-ieee-blue shrink-0" />
                <span className="font-medium text-stone-800">
                  {formattedStartTime}
                  {formattedEndTime ? ` – ${formattedEndTime}` : ""}
                </span>
              </div>

              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-ieee-blue shrink-0" />
                <span className="font-medium text-stone-800">
                  {event.venue || (event.isOnline ? "Online Platform" : "NCIT Campus")}
                </span>
              </div>

              {event.maxAttendees && (
                <div className="flex items-center space-x-2">
                  <Users className="h-4 w-4 text-ieee-blue shrink-0" />
                  <span className="font-medium text-stone-800">
                    Capacity: {event.maxAttendees} attendees
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content & Sidebar Grid */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Primary Column (8 cols) */}
            <div className="lg:col-span-8 space-y-10">
              {/* Cover Banner */}
              {event.coverImage && (
                <div className="relative overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
                  <img
                    src={event.coverImage}
                    alt={event.title}
                    className="h-72 w-full object-cover sm:h-96"
                  />
                  <div className="absolute bottom-3 right-3 rounded-md bg-black/60 px-3 py-1 font-mono text-xs font-semibold text-white backdrop-blur">
                    IEEE NCIT STB98471
                  </div>
                </div>
              )}

              {/* Event Description Content */}
              <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-10 shadow-sm space-y-6">
                <div className="border-b border-stone-100 pb-4">
                  <h2 className="font-display text-2xl font-bold text-ieee-navy sm:text-3xl">
                    Event Overview
                  </h2>
                  <div className="mt-2 h-1 w-12 rounded bg-ieee-blue" />
                </div>

                <SafeContent
                  content={event.description}
                  className="prose-ieee max-w-none text-slate-700 leading-relaxed text-base sm:text-lg"
                />

                {/* Online Meeting Join Notice if applicable */}
                {event.isOnline && event.meetingLink && (
                  <div className="mt-8 rounded-xl border border-brand-200 bg-brand-50/60 p-6">
                    <div className="flex items-start space-x-4">
                      <div className="rounded-lg bg-brand-100 p-2 text-brand-700">
                        <Video className="h-6 w-6" />
                      </div>
                      <div className="flex-1 space-y-1">
                        <h3 className="font-display text-base font-bold text-ieee-navy">
                          Virtual Session Access Link
                        </h3>
                        <p className="text-sm text-slate-600">
                          This session is hosted online. Registered participants can join via the link below on the event date.
                        </p>
                        <div className="pt-3">
                          <a
                            href={event.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-transparent bg-ieee-blue px-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ieee-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan/60 focus-visible:ring-offset-2"
                          >
                            <span>Join Online Meeting</span>
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Photo Gallery Grid */}
              {event.gallery && event.gallery.length > 0 && (
                <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-10 shadow-sm space-y-6">
                  <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-ieee-navy">
                        Event Photo Gallery
                      </h2>
                      <p className="mt-1 text-sm text-slate-600">
                        Moments captured during this student branch activity
                      </p>
                    </div>
                    <span className="rounded-full bg-brand-50 px-3 py-1 font-mono text-xs font-bold text-ieee-blue border border-ieee-blue/20">
                      {event.gallery.length} Photos
                    </span>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {event.gallery.map((img, i) => (
                      <div
                        key={i}
                        className="group relative overflow-hidden rounded-xl border border-stone-200 bg-stone-100"
                      >
                        <img
                          src={img}
                          alt={`${event.title} moment ${i + 1}`}
                          className="h-48 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                        <span className="absolute bottom-2 left-2 text-xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100">
                          Photo #{i + 1}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sticky Action Sidebar (4 cols) */}
            <div className="lg:col-span-4">
              <div className="sticky top-28 space-y-6">
                {/* Registration Action Card */}
                <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-5">
                  <div className="border-b border-stone-100 pb-3">
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-ieee-blue">
                      Branch Activity
                    </span>
                    <h3 className="font-display text-xl font-bold text-ieee-navy">
                      Registration & Schedule
                    </h3>
                  </div>

                  {event.registrationOpen && !isPast && clubConfig.features.enableEventRegistration ? (
                    <div className="space-y-4">
                      <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4">
                        <div className="flex items-center space-x-2 text-emerald-800 font-bold text-sm">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          <span>Registration Currently Open</span>
                        </div>
                        <p className="mt-1 text-xs text-emerald-700 leading-relaxed">
                          Free for IEEE members & NCIT undergraduate students. Instant email confirmation upon submission.
                        </p>
                        {attendeeResult > 0 && (
                          <p className="mt-2 font-mono text-xs font-semibold text-emerald-800">
                            {attendeeResult} participant{attendeeResult === 1 ? "" : "s"} already registered
                          </p>
                        )}
                      </div>

                      <Button
                        href={`/events/${event.slug}/register`}
                        size="lg"
                        variant="primary"
                        className="w-full text-base font-bold shadow-md hover:shadow-lg"
                      >
                        <span>Register Now</span>
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : isPast ? (
                    <div className="rounded-xl bg-stone-100 p-4 text-center">
                      <p className="font-display text-sm font-bold text-stone-700">
                        Event Completed
                      </p>
                      <p className="mt-1 text-xs text-stone-500">
                        This session took place on {formattedDate}. View photo highlights on this page.
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-stone-50 border border-stone-200 p-4 text-center">
                      <p className="font-display text-sm font-bold text-stone-700">
                        Registration Not Required
                      </p>
                      <p className="mt-1 text-xs text-stone-500">
                        This activity is open to all NCIT students and IEEE members as a walk-in session.
                      </p>
                    </div>
                  )}

                  {/* Schedule Details */}
                  <div className="space-y-3 pt-2 text-sm border-t border-stone-100">
                    <div className="flex items-start space-x-3">
                      <Calendar className="h-4 w-4 text-ieee-blue mt-0.5 shrink-0" />
                      <div>
                        <div className="font-semibold text-stone-900">{formattedDate}</div>
                        <div className="text-xs text-slate-600">
                          {formattedStartTime}
                          {formattedEndTime ? ` to ${formattedEndTime}` : ""} (NPT)
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3">
                      <MapPin className="h-4 w-4 text-ieee-blue mt-0.5 shrink-0" />
                      <div>
                        <div className="font-semibold text-stone-900">
                          {event.venue || (event.isOnline ? "Virtual Platform" : "NCIT Campus")}
                        </div>
                        <div className="text-xs text-slate-600">
                          Balkumari, Lalitpur, Nepal
                        </div>
                      </div>
                    </div>

                    <div className="pt-2">
                      <a
                        href={calUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1.5 text-xs font-bold text-ieee-blue hover:text-ieee-navy hover:underline transition-colors"
                      >
                        <CalendarCheck className="h-4 w-4" />
                        <span>Add to Google Calendar</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>

                  {/* Branch Unit Info */}
                  <div className="space-y-2 pt-3 border-t border-stone-100 text-xs text-slate-600">
                    <div className="font-semibold text-stone-800">
                      Organized by IEEE NCIT Student Branch
                    </div>
                    <div>Branch Code: <span className="font-mono text-stone-700">STB98471</span></div>
                    <div>Region 10 (Asia-Pacific) · Nepal Section</div>
                    {organizer && (
                      <div className="pt-1 text-stone-500">
                        Contact: {organizer.name} ({organizer.role})
                      </div>
                    )}
                  </div>
                </div>

                {/* Social Share Box */}
                <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
                  <ShareButtons title={`${event.title} - IEEE NCIT Student Branch`} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* More Events Section */}
      {moreEvents.length > 0 && (
        <section className="border-t border-stone-200/80 bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-ieee-blue">
                  Branch Activities
                </p>
                <h2 className="font-display text-2xl font-bold text-ieee-navy sm:text-3xl">
                  More Events & Activities
                </h2>
              </div>
              <Button href="/events" variant="outline" size="sm">
                <span>View Full Calendar</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {moreEvents.map((otherEvent) => (
                <div
                  key={otherEvent.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-all duration-300 hover:shadow-md"
                >
                  <div className="relative h-44 overflow-hidden bg-stone-100">
                    {otherEvent.coverImage ? (
                      <img
                        src={otherEvent.coverImage}
                        alt={otherEvent.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-brand-50">
                        <Calendar className="h-10 w-10 text-ieee-blue/40" />
                      </div>
                    )}
                    <span className="absolute top-2.5 left-2.5 rounded-md bg-ieee-navy/90 px-2.5 py-0.5 font-mono text-xs font-bold uppercase tracking-wider text-white">
                      {otherEvent.category}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2 text-xs text-slate-600">
                        <Calendar className="h-3.5 w-3.5 text-ieee-blue" />
                        <span>
                          {new Date(otherEvent.startDate).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-ieee-navy transition-colors group-hover:text-ieee-blue line-clamp-2">
                        <Link href={`/events/${otherEvent.slug}`}>{otherEvent.title}</Link>
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2">
                        {otherEvent.shortDescription || otherEvent.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-stone-100">
                      <Link
                        href={`/events/${otherEvent.slug}`}
                        className="inline-flex items-center space-x-1 text-xs font-bold text-ieee-blue hover:text-ieee-navy hover:underline"
                      >
                        <span>View Details</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
