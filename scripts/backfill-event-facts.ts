/**
 * Idempotent backfill of the new event facts (design §3.1 / W2.1).
 * ------------------------------------------------------------------
 * Populates the additive `mode` and `registration_status` columns from the
 * legacy `is_online` / `venue` / `status` / `registration_open` columns.
 *
 * Safety:
 *   - Only touches rows that are still NULL, so re-running is a no-op.
 *   - `skill_level` is intentionally left NULL — there is no reliable source.
 *   - Purely additive; `is_online` and `registration_open` are never modified.
 *
 * Usage: `pnpm tsx scripts/backfill-event-facts.ts`
 */

import postgres from "postgres";

const databaseUrl =
  process.env.DATABASE_URL ||
  "postgresql://ieee_ncit:ieee_ncit_secret@localhost:5432/ieee_ncit";

const sql = postgres(databaseUrl, { max: 1 });

async function countModeNull(): Promise<number> {
  const rows = await sql<{ count: number }[]>`
    SELECT count(*)::int AS count FROM events WHERE mode IS NULL
  `;
  return rows[0]?.count ?? 0;
}

async function countRegistrationStatusNull(): Promise<number> {
  const rows = await sql<{ count: number }[]>`
    SELECT count(*)::int AS count FROM events WHERE registration_status IS NULL
  `;
  return rows[0]?.count ?? 0;
}

async function backfillMode(): Promise<{ updated: number; remaining: number }> {
  const before = await countModeNull();
  await sql`
    UPDATE events SET mode = CASE
      WHEN is_online AND venue ILIKE '%hybrid%' THEN 'hybrid'::event_mode
      WHEN is_online                             THEN 'online'::event_mode
      WHEN venue ILIKE '%hybrid%'                THEN 'hybrid'::event_mode
      WHEN venue ILIKE '%online%'                THEN 'online'::event_mode
      ELSE 'in_person'::event_mode
    END
    WHERE mode IS NULL
  `;
  const after = await countModeNull();
  return { updated: before - after, remaining: after };
}

async function backfillRegistrationStatus(): Promise<{ updated: number; remaining: number }> {
  const before = await countRegistrationStatusNull();
  await sql`
    UPDATE events SET registration_status = CASE
      WHEN status <> 'published' THEN 'closed'::event_registration_status
      WHEN registration_open     THEN 'open'::event_registration_status
      ELSE 'closed'::event_registration_status
    END
    WHERE registration_status IS NULL
  `;
  const after = await countRegistrationStatusNull();
  return { updated: before - after, remaining: after };
}

async function main() {
  console.log("Backfilling event facts (idempotent)…");

  const mode = await backfillMode();
  console.log(`  mode: backfilled ${mode.updated} row(s); ${mode.remaining} still NULL`);

  const registration = await backfillRegistrationStatus();
  console.log(
    `  registration_status: backfilled ${registration.updated} row(s); ${registration.remaining} still NULL`,
  );

  console.log("  skill_level: left NULL (no reliable source — UI shows “not specified”).");
  console.log("Done.");
}

main()
  .catch((error) => {
    console.error("Backfill failed:", error);
    process.exitCode = 1;
  })
  .finally(() => sql.end());
