import { describe, expect, it } from "vitest";
import { formatAttendeesCsv } from "@/lib/events/attendees-csv";

describe("formatAttendeesCsv", () => {
  it("formats attendee rows and neutralizes CSV formula injection", () => {
    const csv = formatAttendeesCsv([
      {
        id: 1,
        eventId: 10,
        userId: "u1",
        name: '=cmd|" /C calc"!A0',
        email: "member@ncit.edu.np",
        type: "member",
        reference: "REG-10-ABCD1234",
        attended: true,
        registeredAt: new Date("2026-12-06T00:00:00.000Z"),
      },
      {
        id: 2,
        eventId: 10,
        userId: null,
        name: '+SUM(1,2) "Guest"',
        email: "-test@example.com",
        type: "guest",
        reference: null,
        attended: false,
        registeredAt: new Date("2026-12-06T01:00:00.000Z"),
      },
      {
        id: 3,
        eventId: 10,
        userId: null,
        name: "@attacker",
        email: "guest@example.com",
        type: "guest",
        reference: "REG-10-11223344",
        attended: false,
        registeredAt: new Date("2026-12-06T02:00:00.000Z"),
      },
    ]);

    const lines = csv.split("\n");
    expect(lines).toHaveLength(4);
    expect(lines[0]).toBe("id,name,email,type,reference,attended,registeredAt");
    expect(lines[1]).toContain(`"'=cmd|"" /C calc""!A0"`);
    expect(lines[1]).toContain(`"REG-10-ABCD1234","yes"`);
    expect(lines[2]).toContain(`"'+SUM(1,2) ""Guest"""`);
    expect(lines[2]).toContain(`"'-test@example.com"`);
    expect(lines[2]).toContain(`"","no"`);
    expect(lines[3]).toContain(`"'@attacker"`);
  });
});
