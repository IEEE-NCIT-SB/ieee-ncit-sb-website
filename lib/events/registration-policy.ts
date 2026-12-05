/**
 * Event registration state machine (design §3.4).
 * ------------------------------------------------------------------
 * A **pure** function over the persisted event facts — `registrationStatus` +
 * `registrationDeadline` + capacity + time — replacing the boolean
 * `registrationOpen`-only check. No I/O, safe on both server and client.
 *
 * Binding precedence (design §3.4):
 *   cancelled > full > (past → closed) > closed > walk_in > open, then deadline.
 *
 * Terminal states (`cancelled`, `full`) persist past the event date so a
 * cancelled / sold-out event is never silently reported as merely "completed".
 * `walk_in` deliberately **ignores the deadline** (a walk-in needs no
 * pre-registration), but still collapses to `closed` once the event is over.
 */

export type EventRegistrationStatus = "open" | "closed" | "full" | "cancelled" | "walk_in";

export type EventRegistrationMode = "in_person" | "online" | "hybrid";

export type RegistrationEvent = {
  /** Content status — `published` | `draft` | `archived`. */
  status: string;
  /** Legacy boolean gate — kept for back-compat; superseded by `registrationStatus`. */
  registrationOpen: boolean;
  startDate: Date;
  endDate?: Date | null;
  registrationStatus?: EventRegistrationStatus | null;
  registrationDeadline?: Date | null;
  maxAttendees?: number | null;
  attendeeCount?: number;
  isOnline?: boolean;
  venue?: string | null;
  mode?: EventRegistrationMode | null;
};

export type RegistrationState = {
  status: EventRegistrationStatus;
  /** True only when the event is open, published, in the future, and the feature is on. */
  canRegister: boolean;
  isPast: boolean;
  deadlinePassed: boolean;
  mode: EventRegistrationMode;
};

const HYBRID_PATTERN = /hybrid/i;

function toTime(value: Date | null | undefined): number | null {
  if (!value) return null;
  const time = value instanceof Date ? value.getTime() : new Date(value).getTime();
  return Number.isFinite(time) ? time : null;
}

/**
 * Resolve the event mode, preferring the persisted `mode` column and falling
 * back to the legacy `isOnline` / venue heuristic for un-backfilled rows.
 */
export function resolveEventMode(
  event: Pick<RegistrationEvent, "mode" | "isOnline" | "venue">,
): EventRegistrationMode {
  if (event.mode) return event.mode;
  const hybridVenue = HYBRID_PATTERN.test(event.venue ?? "");
  if (event.isOnline) return hybridVenue ? "hybrid" : "online";
  return hybridVenue ? "hybrid" : "in_person";
}

/** Whether the event (or its end) is already in the past relative to `now`. */
function isPastEvent(event: RegistrationEvent, now: Date): boolean {
  const end = toTime(event.endDate) ?? toTime(event.startDate);
  return end !== null && end <= now.getTime();
}

function isDeadlinePassed(event: RegistrationEvent, now: Date): boolean {
  const deadline = toTime(event.registrationDeadline);
  return deadline !== null && deadline <= now.getTime();
}

/**
 * Derive the effective registration status from the event facts.
 * Order matters — see the module docstring for the binding precedence.
 */
export function deriveRegistrationStatus(
  event: RegistrationEvent,
  now: Date = new Date(),
): EventRegistrationStatus {
  const base: EventRegistrationStatus =
    event.registrationStatus ?? (event.registrationOpen ? "open" : "closed");

  // Non-published content can never be registered for.
  if (event.status !== "published") return "closed";

  // Terminal statuses outrank the passage of time (cancelled/full beat past).
  if (base === "cancelled") return "cancelled";
  if (base === "full") return "full";
  if (event.maxAttendees != null && (event.attendeeCount ?? 0) >= event.maxAttendees) {
    return "full";
  }

  // Past event → completed / closed.
  if (isPastEvent(event, now)) return "closed";

  // Walk-in ignores the deadline but not the event date.
  if (base === "walk_in") return "walk_in";
  if (base === "closed") return "closed";

  // base === "open" — the deadline is the only remaining gate.
  return isDeadlinePassed(event, now) ? "closed" : "open";
}

/** Full registration state, including the derived mode and `canRegister`. */
export function deriveRegistrationState(
  event: RegistrationEvent,
  now: Date = new Date(),
  featureEnabled = true,
): RegistrationState {
  const status = deriveRegistrationStatus(event, now);
  const past = isPastEvent(event, now);
  const published = event.status === "published";

  return {
    status,
    canRegister: status === "open" && featureEnabled && published && !past,
    isPast: past,
    deadlinePassed: isDeadlinePassed(event, now),
    mode: resolveEventMode(event),
  };
}

/**
 * Back-compat wrapper — existing tests + call sites keep working.
 * Delegates to `deriveRegistrationState` so the boolean gate and the richer
 * state can never drift apart.
 */
export function isEventRegistrationAvailable(
  event: RegistrationEvent,
  now: Date = new Date(),
  featureEnabled = true,
): boolean {
  return deriveRegistrationState(event, now, featureEnabled).canRegister;
}
