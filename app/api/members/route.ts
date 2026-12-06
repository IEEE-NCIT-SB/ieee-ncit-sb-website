import { NextRequest, NextResponse } from "next/server";
import { eq, ilike, or, and, desc, count } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { canAccessDashboard, type Role } from "@/lib/rbac";

const VALID_ROLES = new Set(["member", "officer", "admin"]);

function parseBoundedInt(raw: string | null, fallback: number, min: number, max: number): number {
  if (!raw) return fallback;
  const n = Number(raw);
  if (!Number.isInteger(n)) return fallback;
  return Math.min(Math.max(n, min), max);
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!canAccessDashboard(session.user.role as Role | undefined)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("q");
    const role = searchParams.get("role");
    const limit = parseBoundedInt(searchParams.get("limit"), 50, 1, 100);
    const offset = parseBoundedInt(searchParams.get("offset"), 0, 0, 5000);

    if (role && !VALID_ROLES.has(role)) {
      return NextResponse.json({ error: "Invalid role filter" }, { status: 400 });
    }

    const conditions: ReturnType<typeof and>[] = [eq(users.isActive, true)];

    if (search) {
      conditions.push(
        or(
          ilike(users.name, `%${search}%`),
          ilike(users.email, `%${search}%`),
          ilike(users.bio, `%${search}%`),
        )!,
      );
    }

    if (role) {
      conditions.push(eq(users.role, role as typeof users.$inferSelect.role));
    }

    const whereClause = and(...conditions);

    const [result, [{ value: total }]] = await Promise.all([
      db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          image: users.image,
          role: users.role,
          bio: users.bio,
          batch: users.batch,
          branch: users.branch,
          createdAt: users.createdAt,
        })
        .from(users)
        .where(whereClause)
        .orderBy(desc(users.createdAt))
        .limit(limit)
        .offset(offset),
      db.select({ value: count() }).from(users).where(whereClause),
    ]);

    return NextResponse.json({ members: result, total });
  } catch (error) {
    console.error("Error listing members:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
