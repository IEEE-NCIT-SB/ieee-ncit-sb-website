export type EventAttendeeRow = {
  id: number;
  eventId: number;
  userId: string | null;
  name: string;
  email: string;
  type: "member" | "guest";
  reference: string | null;
  attended: boolean;
  registeredAt: Date;
};

function csvCell(value: unknown): string {
  const raw = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function formatAttendeesCsv(rows: EventAttendeeRow[]): string {
  const header = "id,name,email,type,reference,attended,registeredAt";
  const lines = rows.map((row) =>
    [
      row.id,
      row.name,
      row.email,
      row.type,
      row.reference ?? "",
      row.attended ? "yes" : "no",
      row.registeredAt.toISOString(),
    ]
      .map(csvCell)
      .join(","),
  );
  return [header, ...lines].join("\n");
}
