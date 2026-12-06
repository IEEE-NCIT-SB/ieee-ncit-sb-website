export type MailingListCsvRow = {
  id: number;
  email: string;
  name: string | null;
  source: string;
  createdAt: Date;
};

function csvCell(value: unknown): string {
  const raw = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function formatMailingListCsv(rows: MailingListCsvRow[]): string {
  const header = "id,email,name,source,subscribedAt";
  const lines = rows.map((row) =>
    [
      row.id,
      row.email,
      row.name ?? "",
      row.source,
      row.createdAt.toISOString(),
    ]
      .map(csvCell)
      .join(","),
  );
  return [header, ...lines].join("\n");
}
