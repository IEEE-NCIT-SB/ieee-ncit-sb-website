/**
 * Replace public team roster from data/team-members.json (scraped from
 * https://studentbranches.ieee.org/np-ncit/team/).
 *
 * Usage: pnpm team:sync
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../lib/db/schema";

const databaseUrl =
  process.env.DATABASE_URL ||
  "postgresql://ieee_ncit:ieee_ncit_secret@localhost:5432/ieee_ncit";

const __dirname = dirname(fileURLToPath(import.meta.url));

async function main() {
  const raw = JSON.parse(
    readFileSync(join(__dirname, "../data/team-members.json"), "utf8"),
  ) as Array<{
    name: string;
    role: string;
    email: string | null;
    photo: string | null;
    linkedin: string | null;
    github: string | null;
    twitter: string | null;
    displayOrder: number;
    isActive: boolean;
    academicYear: string;
    source?: string;
  }>;

  const rows = raw.map(({ source: _s, ...m }) => ({
    ...m,
    userId: m.role === "Chair" ? "officer-user-id" : null,
  }));

  const queryClient = postgres(databaseUrl);
  const db = drizzle(queryClient, { schema });

  console.log(`Replacing team_members with ${rows.length} officers…`);
  await db.delete(schema.teamMembers);
  await db.insert(schema.teamMembers).values(rows);
  console.log("Done.");
  await queryClient.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
