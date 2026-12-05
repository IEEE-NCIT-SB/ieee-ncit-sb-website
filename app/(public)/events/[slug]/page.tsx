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
import { resolveSite } from "@/lib/tenant/resolve";
import {
  deriveRegistrationState,
  resolveEventMode,
  type EventRegistrationStatus,
} from "@/lib/events/registration-policy";
import { EventFacts } from "@/components/marketing/event-facts";
import { ShareButtons } from "@/components/marketing/share-buttons";
import { EventViewTracker } from "@/components/analytics/event-view-tracker";
import { JsonLdScript } from "@/components/seo/json-ld";
import { eventJsonLd, breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { absoluteSiteUrl } from "@/lib/site-url";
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
  Ban,
  Footprints,
  AlertTriangle,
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

  if (!event) return { title: "Event not found" };

  const description = (event.shortDescription || event.description)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 160);

  return {
    title: event.title,
    description,
    openGraph: event.coverImage
      ? {
          title: event.title,
          description,
          images: [{ url: event.coverImage }],
        }
      : undefined,
  };
}

function getGoogleCalendarUrl(
  event: {
    title: string;
    description?: string | null;
    shortDescription?: string | null;
    startDate: Date;
    endDate?: Date | null;
    venue?: string | null;
    isOnline?: boolean;
  },
  organizerLine: string,
  collegeName: string,
  mode: "in_person" | "online" | "hybrid",
) {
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
    `${event.shortDescription || ""}\n\n${organizerLine}\n${collegeName}`
  );
  const location = encodeURIComponent(event.venue || (mode === "in_person" ? "Venue to be announced" : "Online event"));
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    event.title
  )}&dates=${start}/${end}&details=${details}&location=${location}`;
}

function isTeamPortraitUrl(image: string) {
  return /(?:^|\/)images\/team\//i.test(image.split(/[?#]/, 1)[0]);
}

/** Honest registration-status pill — never conflates closed with walk-in. */
function RegistrationStatusPill({
  status,
  isPast,
}: {
  status: EventRegistrationStatus;
  isPast: boolean;
}) {
  if (status === "cancelled") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-status-danger-line bg-status-danger-tint px-3 py-1 text-xs font-bold uppercase tracking-wider text-status-danger-strong">
        <Ban className="h-3 w-3" />
        Event cancelled
      </span>
    );
  }
  if (status === "full") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-status-warning-line bg-status-warning-tint px-3 py-1 text-xs font-bold uppercase tracking-wider text-status-warning-strong">
        <Users className="h-3 w-3" />
        Registration full
      </span>
    );
  }
  if (status === "walk_in") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-site-accent-line bg-site-accent-tint px-3 py-1 text-xs font-bold uppercase tracking-wider text-site-ink">
        <Footprints className="h-3 w-3" />
        Walk-in welcome
      </span>
    );
  }
  if (status === "open") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-status-success-line bg-status-success-tint px-3 py-1 text-xs font-bold uppercase tracking-wider text-status-success-strong">
        <span className="h-2 w-2 animate-pulse rounded-full bg-status-success" />
        Registration open
      </span>
    );
  }
  return isPast ? (
    <span className="rounded-md bg-site-tint px-3 py-1 text-xs font-bold uppercase tracking-wider text-site-muted">
      Completed event
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-md border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-700">
      <AlertTriangle className="h-3 w-3" />
      Registration closed
    </span>
  );
}

/** Data-driven mode pill — resolved from `mode`, not a venue-string guess. */
function EventModePill({ mode }: { mode: "in_person" | "online" | "hybrid" }) {
  if (mode === "in_person") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-status-warning-line bg-status-warning-tint px-3 py-1 text-xs font-bold uppercase tracking-wider text-status-warning-strong">
        <Building2 className="h-3 w-3" />
        In person
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-site-accent-line bg-site-accent-tint px-3 py-1 text-xs font-bold uppercase tracking-wider text-site-ink">
      <Video className="h-3 w-3" />
      {mode === "hybrid" ? "Hybrid event" : "Online event"}
    </span>
  );
}

export default async function EventDetailPage({ params }: Props) {
  const { slug } = await params;
  const site = resolveSite();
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
  const regState = deriveRegistrationState(
    { ...event, attendeeCount: attendeeResult },
    now,
    clubConfig.features.enableEventRegistration,
  );
  const isPast = regState.isPast;
  const mode = resolveEventMode(event);
  const eventGallery = (event.gallery ?? []).filter((image) => !isTeamPortraitUrl(image));

  const dateOptions: Intl.DateTimeFormatOptions = {
    timeZone: "Asia/Kathmandu",
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  };

  const timeOptions: Intl.DateTimeFormatOptions = {
    timeZone: "Asia/Kathmandu",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  };

  const formattedDate = eventStartDate.toLocaleDateString("en-US", dateOptions);
  const formattedStartTime = eventStartDate.toLocaleTimeString("en-US", timeOptions);
  const formattedEndTime = eventEndDate ? eventEndDate.toLocaleTimeString("en-US", timeOptions) : null;
  const calUrl = getGoogleCalendarUrl(event, site.strings.organizerLine, site.identity.college.fullName, mode);

  const eventLd = eventJsonLd(event, site, { url: absoluteSiteUrl(`events/${event.slug}`) });
  const breadcrumbLd = breadcrumbJsonLd([
    { name: "Home", url: absoluteSiteUrl("") },
    { name: "Events", url: absoluteSiteUrl("events") },
    { name: event.title, url: absoluteSiteUrl(`events/${event.slug}`) },
  ]);

  return (
    <div className="w-full bg-body min-h-screen">
      <JsonLdScript data={[eventLd, breadcrumbLd]} />
      <EventViewTracker slug={event.slug} />
      {/* Sub-header Breadcrumb Bar */}
      <div className="border-b border-site-line/80 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex min-w-0 flex-1 items-center space-x-2 overflow-hidden text-xs font-semibold text-site-muted sm:text-sm">
            <Link href="/" className="shrink-0 transition-colors hover:text-ieee-blue">
              Home
            </Link>
            <span className="text-site-muted/70">/</span>
            <Link href="/events" className="shrink-0 transition-colors hover:text-ieee-blue">
              Events
            </Link>
            <span className="text-site-muted/70">/</span>
            <span className="min-w-0 max-w-[calc(100vw-10rem)] flex-1 truncate font-bold text-ieee-navy sm:max-w-md">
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
      <section className="border-b border-site-line/80 bg-white py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="space-y-4 max-w-4xl">
            {/* Badges row */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-brand-50 px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-ieee-blue border border-ieee-blue/20">
                {event.category}
              </span>

              <RegistrationStatusPill status={regState.status} isPast={isPast} />
              <EventModePill mode={mode} />
            </div>

            {/* Event Title */}
            <h1 className="font-display text-3xl font-bold tracking-tight text-ieee-navy sm:text-4xl lg:text-5xl leading-tight">
              {event.title}
            </h1>

            {/* Subtitle / Excerpt */}
            {event.shortDescription && (
              <p className="text-base text-site-muted sm:text-lg leading-relaxed">
                {event.shortDescription}
              </p>
            )}

            {/* Quick Metadata Pill Strip */}
            <div className="flex flex-wrap items-center gap-4 pt-2 text-sm text-site-muted sm:gap-6">
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-ieee-blue shrink-0" />
                <span className="font-medium text-site-ink">{formattedDate}</span>
              </div>

              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-ieee-blue shrink-0" />
                <span className="font-medium text-site-ink">
                  {formattedStartTime}
                  {formattedEndTime ? ` – ${formattedEndTime}` : ""}
                </span>
              </div>

              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-ieee-blue shrink-0" />
                <span className="font-medium text-site-ink">
                          {event.venue || (mode === "in_person" ? "Venue to be announced" : "Online event")}
                </span>
              </div>

              {event.maxAttendees && (
                <div className="flex items-center space-x-2">
                  <Users className="h-4 w-4 text-ieee-blue shrink-0" />
                  <span className="font-medium text-site-ink">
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
              {/* Facts-first summary block */}
              <EventFacts event={{ ...event, attendeeCount: attendeeResult }} />

              {/* Cover Banner */}
              {event.coverImage && (
                <div className="relative overflow-hidden rounded-2xl border border-site-line bg-white shadow-sm">
                  <img
                    src={event.coverImage}
                    alt={event.title}
                    className="h-72 w-full object-cover sm:h-96"
                  />
                  <div className="absolute bottom-3 right-3 rounded-md bg-black/60 px-3 py-1 font-mono text-xs font-semibold text-white backdrop-blur">
                    {site.identity.shortName} {site.identity.branch.code}
                  </div>
                </div>
              )}

              {/* Event Description Content */}
              <div className="rounded-2xl border border-site-line bg-white p-6 sm:p-10 shadow-sm space-y-6">
                <div className="border-b border-site-line pb-4">
                  <h2 className="font-display text-2xl font-bold text-ieee-navy sm:text-3xl">
                    Event Overview
                  </h2>
                  <div className="mt-2 h-1 w-12 rounded bg-ieee-blue" />
                </div>

                <SafeContent
                  content={event.description}
                  className="prose-ieee max-w-none text-site-ink leading-relaxed text-base sm:text-lg"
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
                        <p className="text-sm text-site-muted">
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
              {eventGallery.length > 0 && (
                <div className="rounded-2xl border border-site-line bg-white p-6 sm:p-10 shadow-sm space-y-6">
                  <div className="flex items-center justify-between border-b border-site-line pb-4">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-ieee-navy">
                        Event Photo Gallery
                      </h2>
                      <p className="mt-1 text-sm text-site-muted">
                        Moments captured during this student branch activity
                      </p>
                    </div>
                    <span className="rounded-full bg-brand-50 px-3 py-1 font-mono text-xs font-bold text-ieee-blue border border-ieee-blue/20">
                      {eventGallery.length} Photos
                    </span>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {eventGallery.map((img, i) => (
                      <figure
                        key={`${img}-${i}`}
                        className="overflow-hidden rounded-xl border border-site-line bg-site-tint"
                      >
                        <img
                          src={img}
                          alt={`${event.title}, event photo ${i + 1}`}
                          className="h-48 w-full object-cover"
                          loading="lazy"
                        />
                        <figcaption className="border-t border-site-line px-3 py-2 text-sm text-site-muted">
                          {event.title} · Photo {i + 1}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sticky Action Sidebar (4 cols) */}
            <div className="lg:col-span-4">
              <div className="sticky top-28 space-y-6">
                {/* Registration Action Card */}
                <div className="rounded-2xl border border-site-line bg-white p-6 shadow-sm space-y-5">
                  <div className="border-b border-site-line pb-3">
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-ieee-blue">
                      Branch Activity
                    </span>
                    <h3 className="font-display text-xl font-bold text-ieee-navy">
                      Registration & Schedule
                    </h3>
                  </div>

                  {regState.status === "open" && regState.canRegister ? (
                    <div className="space-y-4">
                      <div className="rounded-xl bg-status-success-tint/70 border border-status-success-line p-4">
                        <div className="flex items-center space-x-2 text-status-success-strong font-bold text-sm">
                          <CheckCircle2 className="h-4 w-4 text-status-success" />
                          <span>Registration currently open</span>
                        </div>
                        <p className="mt-1 text-sm leading-relaxed text-status-success-strong">
                          Registration is open. Your place is recorded after the form is saved.
                        </p>
                        {attendeeResult > 0 && (
                          <p className="mt-2 font-mono text-xs font-semibold text-status-success-strong">
                            {attendeeResult} registration{attendeeResult === 1 ? "" : "s"} recorded
                          </p>
                        )}
                      </div>

                      <Button
                        href={`/events/${event.slug}/register`}
                        size="lg"
                        variant="primary"
                        className="w-full text-base font-bold shadow-md hover:shadow-lg"
                      >
                        <span>Register now</span>
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : regState.status === "walk_in" ? (
                    <div className="rounded-xl border border-site-accent-line bg-site-accent-tint p-4">
                      <div className="flex items-center space-x-2 font-bold text-sm text-site-ink">
                        <Footprints className="h-4 w-4" />
                        <span>Walk-in welcome</span>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-site-ink">
                        No pre-registration is required for this event — you are welcome to walk in on the day.
                      </p>
                    </div>
                  ) : regState.status === "full" ? (
                    <div className="rounded-xl border border-status-warning-line bg-status-warning-tint p-4">
                      <div className="flex items-center space-x-2 font-bold text-sm text-status-warning-strong">
                        <Users className="h-4 w-4" />
                        <span>Registration full</span>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-status-warning-strong">
                        This event has reached its capacity. Contact the branch to ask about a waiting list.
                      </p>
                      <Link href="/contact" className="mt-2 inline-flex min-h-11 items-center font-semibold text-site-brand hover:underline">
                        Contact the branch
                      </Link>
                    </div>
                  ) : regState.status === "cancelled" ? (
                    <div className="rounded-xl border border-status-danger-line bg-status-danger-tint p-4">
                      <div className="flex items-center space-x-2 font-bold text-sm text-status-danger-strong">
                        <Ban className="h-4 w-4" />
                        <span>Event cancelled</span>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-status-danger-strong">
                        This event has been cancelled. Please check the events page for alternatives.
                      </p>
                    </div>
                  ) : isPast ? (
                    <div className="rounded-xl bg-site-tint p-4 text-center">
                      <p className="font-sans text-sm font-bold text-site-ink">
                        Event completed
                      </p>
                      <p className="mt-1 text-xs text-site-muted">
                        This session took place on {formattedDate}. View photo highlights on this page.
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-site-canvas border border-site-line p-4 text-center">
                      <p className="font-sans text-sm font-bold text-site-ink">
                        Registration is not open
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-site-muted">
                        Contact the branch to ask whether registration or walk-in access is available.
                      </p>
                      <Link href="/contact" className="mt-2 inline-flex min-h-11 items-center font-semibold text-site-brand hover:underline">
                        Contact the branch
                      </Link>
                    </div>
                  )}

                  {/* Schedule Details */}
                  <div className="space-y-3 pt-2 text-sm border-t border-site-line">
                    <div className="flex items-start space-x-3">
                      <Calendar className="h-4 w-4 text-ieee-blue mt-0.5 shrink-0" />
                      <div>
                        <div className="font-semibold text-site-ink">{formattedDate}</div>
                        <div className="text-xs text-site-muted">
                          {formattedStartTime}
                          {formattedEndTime ? ` to ${formattedEndTime}` : ""} Nepal Time (NPT)
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3">
                      <MapPin className="h-4 w-4 text-ieee-blue mt-0.5 shrink-0" />
                      <div>
                        <div className="font-semibold text-site-ink">
                          {event.venue || (mode === "in_person" ? site.strings.campusName : "Virtual platform")}
                        </div>
                        <div className="text-xs text-site-muted">
                          {site.strings.locationLine}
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
                  <div className="space-y-2 pt-3 border-t border-site-line text-xs text-site-muted">
                    <div className="font-semibold text-site-ink">
                      {site.strings.organizerLine}
                    </div>
                    <div>Branch Code: <span className="font-mono text-site-ink">{site.identity.branch.code}</span></div>
                    <div>{site.strings.affiliationLine}</div>
                    {organizer && (
                      <div className="pt-1 text-site-muted">
                        Contact: {organizer.name} ({organizer.role})
                      </div>
                    )}
                  </div>
                </div>

                {/* Social Share Box */}
                <div className="rounded-2xl border border-site-line bg-white p-6 shadow-sm">
                  <ShareButtons title={`${event.title} - ${site.identity.name}`} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* More Events Section */}
      {moreEvents.length > 0 && (
        <section className="border-t border-site-line/80 bg-white py-16 sm:py-20">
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
                  className="group flex flex-col overflow-hidden rounded-2xl border border-site-line bg-white shadow-sm transition-all duration-300 hover:shadow-md"
                >
                  <div className="relative h-44 overflow-hidden bg-site-tint">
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
                      <div className="flex items-center space-x-2 text-xs text-site-muted">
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
                      <p className="text-xs text-site-muted line-clamp-2">
                        {otherEvent.shortDescription || otherEvent.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-site-line">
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
