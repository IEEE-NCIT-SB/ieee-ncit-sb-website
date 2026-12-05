/**
 * EventFacts — facts-first summary block (design §2.3 / W2.2).
 * ------------------------------------------------------------------
 * A shared, server-renderable panel that answers *when / where / cost /
 * eligibility / can I just show up?* from real data. Mode is resolved from the
 * persisted `mode` column (with an `isOnline`/venue fallback for un-backfilled
 * rows) — never from `/hybrid/i.test(venue)` alone.
 *
 * Rows with no data are omitted rather than rendered as placeholders, so the
 * block never implies a fact the event does not carry.
 */

import {
  BadgeCheck,
  Building2,
  CalendarClock,
  CalendarDays,
  Clock,
  MapPin,
  Ticket,
  TrendingUp,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";
import {
  resolveEventMode,
  type EventRegistrationMode,
} from "@/lib/events/registration-policy";

export type EventFactsEvent = {
  startDate: Date | string;
  endDate?: Date | string | null;
  mode?: EventRegistrationMode | null;
  isOnline?: boolean;
  venue?: string | null;
  fee?: string | null;
  eligibility?: string | null;
  registrationDeadline?: Date | string | null;
  skillLevel?: "beginner" | "intermediate" | "advanced" | "all" | null;
  maxAttendees?: number | null;
  attendeeCount?: number;
};

const MODE_LABELS: Record<EventRegistrationMode, string> = {
  in_person: "In person",
  online: "Online",
  hybrid: "Hybrid",
};

const SKILL_LABELS: Record<NonNullable<EventFactsEvent["skillLevel"]>, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
  all: "All levels",
};

function toDate(value: Date | string): Date {
  return value instanceof Date ? value : new Date(value);
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    timeZone: "Asia/Kathmandu",
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString("en-US", {
    timeZone: "Asia/Kathmandu",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

type Fact = { label: string; value: string; Icon: LucideIcon };

/** Build the list of facts that actually have data. */
export function buildEventFacts(event: EventFactsEvent): Fact[] {
  const facts: Fact[] = [];
  const mode = resolveEventMode(event);

  const start = toDate(event.startDate);
  const end = event.endDate ? toDate(event.endDate) : null;
  const timeRange = end
    ? `${formatTime(start)} – ${formatTime(end)}`
    : formatTime(start);

  facts.push({
    label: "Date & time",
    value: `${formatDate(start)} · ${timeRange} Nepal Time (NPT)`,
    Icon: CalendarDays,
  });

  facts.push({
    label: "Mode",
    value: MODE_LABELS[mode],
    Icon: mode === "in_person" ? Building2 : Video,
  });

  const venue = event.venue?.trim();
  if (venue) {
    facts.push({ label: "Venue", value: venue, Icon: MapPin });
  } else if (mode === "online") {
    facts.push({ label: "Venue", value: "Online — join link provided to registrants", Icon: MapPin });
  }

  const fee = event.fee?.trim();
  if (fee) facts.push({ label: "Fee", value: fee, Icon: Ticket });

  const eligibility = event.eligibility?.trim();
  if (eligibility) facts.push({ label: "Eligibility", value: eligibility, Icon: BadgeCheck });

  if (event.registrationDeadline) {
    const deadline = toDate(event.registrationDeadline);
    facts.push({
      label: "Registration deadline",
      value: `${formatDate(deadline)} · ${formatTime(deadline)} Nepal Time (NPT)`,
      Icon: CalendarClock,
    });
  }

  if (event.skillLevel) {
    facts.push({ label: "Skill level", value: SKILL_LABELS[event.skillLevel], Icon: TrendingUp });
  }

  if (event.maxAttendees != null) {
    const count = event.attendeeCount;
    const value =
      count != null
        ? `${count} registered of ${event.maxAttendees} seats`
        : `${event.maxAttendees} seats`;
    facts.push({ label: "Capacity", value, Icon: Users });
  }

  return facts;
}

export function EventFacts({ event }: { event: EventFactsEvent }) {
  const facts = buildEventFacts(event);
  if (facts.length === 0) return null;

  return (
    <section
      aria-labelledby="event-facts-heading"
      className="rounded-2xl border border-site-line bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="border-b border-site-line pb-4">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-ieee-blue">
          At a glance
        </span>
        <h2
          id="event-facts-heading"
          className="mt-1 font-display text-xl font-bold text-ieee-navy sm:text-2xl"
        >
          Event facts
        </h2>
      </div>

      <dl className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
        {facts.map(({ label, value, Icon }) => (
          <div key={label} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-ieee-blue"
            >
              <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <dt className="text-xs font-semibold uppercase tracking-wider text-site-muted">
                {label}
              </dt>
              <dd className="mt-0.5 text-base font-medium leading-snug text-site-ink">
                {value}
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}
