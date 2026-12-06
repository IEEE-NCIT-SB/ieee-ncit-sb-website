import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../lib/db/schema";
import { hashPassword } from "../lib/auth/password";

const VALID_ROLES = new Set(["admin", "officer", "member"] as const);
type UserRole = "admin" | "officer" | "member";

function readArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) {
    return process.argv[idx + 1];
  }
  const prefixed = process.argv.find((a) => a.startsWith(`${flag}=`));
  return prefixed ? prefixed.slice(flag.length + 1) : undefined;
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required.");
  }

  const email = (readArg("--email") ?? process.env.USER_EMAIL ?? "").trim().toLowerCase();
  const password = readArg("--password") ?? process.env.USER_PASSWORD ?? "";
  const name = (readArg("--name") ?? process.env.USER_NAME ?? "").trim();
  const rawRole = (readArg("--role") ?? process.env.USER_ROLE ?? "admin").trim().toLowerCase();
  const skipIfExists =
    process.argv.includes("--if-missing") || process.env.USER_SKIP_IF_EXISTS === "true";

  if (!email || !email.includes("@")) {
    throw new Error("Provide a valid email via USER_EMAIL or --email.");
  }
  if (password.length < 12) {
    throw new Error("Provide a password of at least 12 characters via USER_PASSWORD or --password.");
  }
  if (!VALID_ROLES.has(rawRole as UserRole)) {
    throw new Error(`Invalid role "${rawRole}". Expected one of: admin, officer, member.`);
  }
  const role = rawRole as UserRole;

  const queryClient = postgres(databaseUrl, { max: 1 });
  const db = drizzle(queryClient, { schema });

  try {
    const passwordHash = hashPassword(password);
    const displayName = name || email.split("@")[0] || email;

    const existing = await db.query.users.findFirst({
      where: eq(schema.users.email, email),
      columns: { id: true },
    });

    if (existing) {
      if (skipIfExists) {
        console.log(`User ${email} already exists — skipping bootstrap.`);
        return;
      }
      await db
        .update(schema.users)
        .set({
          ...(name ? { name: displayName } : {}),
          role,
          passwordHash,
          isActive: true,
          updatedAt: new Date(),
        })
        .where(eq(schema.users.id, existing.id));
      console.log(`Updated user ${email} with role "${role}".`);
    } else {
      await db.insert(schema.users).values({
        email,
        name: displayName,
        role,
        passwordHash,
        isActive: true,
      });
      console.log(`Created user ${email} with role "${role}".`);
    }
  } finally {
    await queryClient.end();
  }
}

main().catch((err) => {
  console.error("Failed to provision user:", err instanceof Error ? err.message : err);
  process.exit(1);
});
