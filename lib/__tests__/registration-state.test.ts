import { describe, expect, it } from "vitest";
import {
  deriveRegistrationState,
  deriveRegistrationStatus,
  isEventRegistrationAvailable,
  resolveEventMode,
  type EventRegistrationStatus,
  type RegistrationEvent,
} from "../events/registration-policy";

const NOW = new Date("2026-10-06T10:00:00+05:45");
const FUTURE = new Date("2026-10-07T10:00:00+05:45");
const PAST = new Date("2026-10-05T10:00:00+05:45");
const DEADLINE_PASSED = new Date("2026-10-06T09:00:00+05:45");
const DEADLINE_FUTURE = new Date("2026-10-06T11:00:00+05:45");

function makeEvent(overrides: Partial<RegistrationEvent> = {}): RegistrationEvent {
  return {
    status: "published",
    registrationOpen: true,
    startDate: FUTURE,
    ...overrides,
  };
}

describe("deriveRegistrationStatus — base resolution", () => {
  it("prefers registrationStatus over the legacy registrationOpen flag", () => {
    expect(
      deriveRegistrationStatus(
        makeEvent({ registrationStatus: "closed", registrationOpen: true }),
        NOW,
      ),
    ).toBe("closed");
    expect(
      deriveRegistrationStatus(
        makeEvent({ registrationStatus: "open", registrationOpen: false }),
        NOW,
      ),
    ).toBe("open");
  });

  it("falls back to registrationOpen when registrationStatus is absent", () => {
    expect(deriveRegistrationStatus(makeEvent({ registrationOpen: true }), NOW)).toBe("open");
    expect(deriveRegistrationStatus(makeEvent({ registrationOpen: false }), NOW)).toBe("closed");
  });

  it("treats non-published content as closed regardless of the base status", () => {
    for (const status of ["draft", "archived"]) {
      expect(deriveRegistrationStatus(makeEvent({ status }), NOW)).toBe("closed");
      expect(
        deriveRegistrationStatus(
          makeEvent({ status, registrationStatus: "walk_in" }),
          NOW,
        ),
      ).toBe("closed");
    }
  });
});

describe("deriveRegistrationStatus — precedence", () => {
  it("returns cancelled for a cancelled event (and it outranks past)", () => {
    expect(deriveRegistrationStatus(makeEvent({ registrationStatus: "cancelled" }), NOW)).toBe(
      "cancelled",
    );
    expect(
      deriveRegistrationStatus(
        makeEvent({ registrationStatus: "cancelled", startDate: PAST }),
        NOW,
      ),
    ).toBe("cancelled");
  });

  it("returns full for an explicitly full event (and it outranks past)", () => {
    expect(deriveRegistrationStatus(makeEvent({ registrationStatus: "full" }), NOW)).toBe("full");
    expect(
      deriveRegistrationStatus(makeEvent({ registrationStatus: "full", startDate: PAST }), NOW),
    ).toBe("full");
  });

  it("returns full when capacity is reached, even for an open event", () => {
    expect(
      deriveRegistrationStatus(makeEvent({ maxAttendees: 3, attendeeCount: 3 }), NOW),
    ).toBe("full");
    expect(
      deriveRegistrationStatus(makeEvent({ maxAttendees: 3, attendeeCount: 4 }), NOW),
    ).toBe("full");
    expect(
      deriveRegistrationStatus(makeEvent({ maxAttendees: 3, attendeeCount: 2 }), NOW),
    ).toBe("open");
  });

  it("collapses open / closed / walk_in to closed once the event is past", () => {
    expect(deriveRegistrationStatus(makeEvent({ startDate: PAST }), NOW)).toBe("closed");
    expect(
      deriveRegistrationStatus(makeEvent({ registrationStatus: "closed", startDate: PAST }), NOW),
    ).toBe("closed");
    expect(
      deriveRegistrationStatus(makeEvent({ registrationStatus: "walk_in", startDate: PAST }), NOW),
    ).toBe("closed");
  });

  it("uses endDate (when present) as the past boundary", () => {
    expect(
      deriveRegistrationStatus(
        makeEvent({ startDate: PAST, endDate: FUTURE }),
        NOW,
      ),
    ).toBe("open");
    expect(
      deriveRegistrationStatus(
        makeEvent({ startDate: FUTURE, endDate: PAST }),
        NOW,
      ),
    ).toBe("closed");
  });

  it("walk_in ignores the deadline", () => {
    expect(
      deriveRegistrationStatus(
        makeEvent({ registrationStatus: "walk_in", registrationDeadline: DEADLINE_PASSED }),
        NOW,
      ),
    ).toBe("walk_in");
  });

  it("closes an open event once the deadline has passed", () => {
    expect(
      deriveRegistrationStatus(makeEvent({ registrationDeadline: DEADLINE_PASSED }), NOW),
    ).toBe("closed");
    expect(
      deriveRegistrationStatus(makeEvent({ registrationDeadline: DEADLINE_FUTURE }), NOW),
    ).toBe("open");
    expect(deriveRegistrationStatus(makeEvent({ registrationDeadline: null }), NOW)).toBe("open");
  });

  it("closed stays closed even with a future deadline", () => {
    expect(
      deriveRegistrationStatus(
        makeEvent({ registrationStatus: "closed", registrationDeadline: DEADLINE_FUTURE }),
        NOW,
      ),
    ).toBe("closed");
  });
});

describe("deriveRegistrationStatus — full matrix", () => {
  const statuses: EventRegistrationStatus[] = ["open", "closed", "full", "cancelled", "walk_in"];
  const publishedStates = ["published", "draft"];
  const timelines = [
    { label: "future", startDate: FUTURE },
    { label: "past", startDate: PAST },
  ];
  const deadlines = [
    { label: "no-deadline", registrationDeadline: null },
    { label: "deadline-passed", registrationDeadline: DEADLINE_PASSED },
    { label: "deadline-future", registrationDeadline: DEADLINE_FUTURE },
  ];
  const capacities = [
    { label: "no-cap", maxAttendees: null, attendeeCount: 0 },
    { label: "cap-full", maxAttendees: 2, attendeeCount: 2 },
    { label: "cap-open", maxAttendees: 5, attendeeCount: 1 },
  ];

  for (const status of statuses) {
    for (const published of publishedStates) {
      for (const timeline of timelines) {
        for (const deadline of deadlines) {
          for (const capacity of capacities) {
            const name = `${status} · ${published} · ${timeline.label} · ${deadline.label} · ${capacity.label}`;
            it(name, () => {
              const event = makeEvent({
                status: published,
                registrationStatus: status,
                startDate: timeline.startDate,
                registrationDeadline: deadline.registrationDeadline,
                maxAttendees: capacity.maxAttendees,
                attendeeCount: capacity.attendeeCount,
              });
              const result = deriveRegistrationStatus(event, NOW);

              // Unpublished content is always closed.
              if (published !== "published") {
                expect(result).toBe("closed");
                return;
              }
              // Terminal statuses persist.
              if (status === "cancelled") {
                expect(result).toBe("cancelled");
                return;
              }
              if (status === "full") {
                expect(result).toBe("full");
                return;
              }
              // Capacity overflow is reported as full.
              if (capacity.maxAttendees != null && capacity.attendeeCount >= capacity.maxAttendees) {
                expect(result).toBe("full");
                return;
              }
              // Past events collapse to closed.
              if (timeline.label === "past") {
                expect(result).toBe("closed");
                return;
              }
              // Walk-in ignores the deadline.
              if (status === "walk_in") {
                expect(result).toBe("walk_in");
                return;
              }
              if (status === "closed") {
                expect(result).toBe("closed");
                return;
              }
              // status === "open" — deadline is the only gate.
              expect(result).toBe(
                deadline.label === "deadline-passed" ? "closed" : "open",
              );
            });
          }
        }
      }
    }
  }
});

describe("deriveRegistrationState", () => {
  it("allows registration only when open, published, future, and enabled", () => {
    const event = makeEvent();
    expect(deriveRegistrationState(event, NOW, true).canRegister).toBe(true);
    expect(deriveRegistrationState(event, NOW, false).canRegister).toBe(false);
    expect(
      deriveRegistrationState(makeEvent({ status: "draft" }), NOW, true).canRegister,
    ).toBe(false);
    expect(
      deriveRegistrationState(makeEvent({ startDate: PAST }), NOW, true).canRegister,
    ).toBe(false);
    expect(
      deriveRegistrationState(
        makeEvent({ registrationStatus: "walk_in" }),
        NOW,
        true,
      ).canRegister,
    ).toBe(false);
  });

  it("reports isPast, deadlinePassed and the resolved mode", () => {
    const state = deriveRegistrationState(
      makeEvent({ registrationDeadline: DEADLINE_PASSED, isOnline: true, venue: "Hybrid studio" }),
      NOW,
    );
    expect(state.isPast).toBe(false);
    expect(state.deadlinePassed).toBe(true);
    expect(state.mode).toBe("hybrid");
    expect(state.status).toBe("closed");
  });
});

describe("resolveEventMode", () => {
  it("prefers the persisted mode column", () => {
    expect(resolveEventMode({ mode: "online", isOnline: false, venue: "NCIT" })).toBe("online");
    expect(resolveEventMode({ mode: "hybrid", isOnline: false, venue: "NCIT" })).toBe("hybrid");
  });

  it("falls back to isOnline / venue for un-backfilled rows", () => {
    expect(resolveEventMode({ mode: null, isOnline: true, venue: null })).toBe("online");
    expect(resolveEventMode({ mode: null, isOnline: true, venue: "Hybrid" })).toBe("hybrid");
    expect(resolveEventMode({ mode: null, isOnline: false, venue: "Hybrid meetup" })).toBe("hybrid");
    expect(resolveEventMode({ mode: null, isOnline: false, venue: "NCIT Campus" })).toBe("in_person");
    expect(resolveEventMode({ mode: null, isOnline: false, venue: null })).toBe("in_person");
  });
});

describe("isEventRegistrationAvailable (back-compat)", () => {
  it("delegates to the derived state", () => {
    const event = makeEvent();
    expect(isEventRegistrationAvailable(event, NOW)).toBe(
      deriveRegistrationState(event, NOW).canRegister,
    );
  });
});
