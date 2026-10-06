import { describe, expect, it } from "vitest";
import { isEventRegistrationAvailable } from "../events/registration-policy";

const now = new Date("2026-10-06T10:00:00+05:45");
const upcoming = {
  status: "published",
  registrationOpen: true,
  startDate: new Date("2026-10-07T10:00:00+05:45"),
};

describe("event registration availability", () => {
  it("allows published events only while registration is enabled and the start is in the future", () => {
    expect(isEventRegistrationAvailable(upcoming, now)).toBe(true);
  });

  it("rejects draft events, closed registration, and events that have started", () => {
    expect(isEventRegistrationAvailable({ ...upcoming, status: "draft" }, now)).toBe(false);
    expect(isEventRegistrationAvailable({ ...upcoming, registrationOpen: false }, now)).toBe(false);
    expect(isEventRegistrationAvailable({ ...upcoming, startDate: now }, now)).toBe(false);
    expect(isEventRegistrationAvailable({ ...upcoming, startDate: new Date(now.getTime() - 1) }, now)).toBe(false);
  });

  it("honors the site-wide registration switch", () => {
    expect(isEventRegistrationAvailable(upcoming, now, false)).toBe(false);
  });
});
