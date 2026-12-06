import { NextRequest, NextResponse } from "next/server";
import { eq, and, desc, count } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { events } from "@/lib/db/schema";
import { insertEventSchema } from "@/lib/validators";
import { canAccessDashboard, type Role } from "@/lib/rbac";

const VALID_STATUSES = new Set(["draft", "published", "archived"]);
const VALID_CATEGORIES = new Set(["workshop", "seminar", "competition", "social", "other"]);

function parseBoundedInt(raw: string | null, fallback: number, min: number, max: number): number {
  if (!raw) return fallback;
  const n = Number(raw);
  if (!Number.isInteger(n)) return fallback;
  return Math.min(Math.max(n, min), max);
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    const isStaff = canAccessDashboard(session?.user?.role as Role | undefined);

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const category = searchParams.get("category");
    const limit = parseBoundedInt(searchParams.get("limit"), 10, 1, 50);
    const offset = parseBoundedInt(searchParams.get("offset"), 0, 0, 5000);

    if (status && !VALID_STATUSES.has(status)) {
      return NextResponse.json({ error: "Invalid status filter" }, { status: 400 });
    }
    if (category && !VALID_CATEGORIES.has(category)) {
      return NextResponse.json({ error: "Invalid category filter" }, { status: 400 });
    }

    const conditions: ReturnType<typeof and>[] = [];

    if (!isStaff) {
      conditions.push(eq(events.status, "published"));
    } else if (status) {
      conditions.push(eq(events.status, status as typeof events.$inferSelect.status));
    }

    if (category) {
      conditions.push(eq(events.category, category as typeof events.$inferSelect.category));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [result, [{ value: total }]] = await Promise.all([
      db
        .select()
        .from(events)
        .where(whereClause)
        .orderBy(desc(events.startDate))
        .limit(limit)
        .offset(offset),
      db.select({ value: count() }).from(events).where(whereClause),
    ]);

    return NextResponse.json({ events: result, total });
  } catch (error) {
    console.error("Error listing events:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!canAccessDashboard(session.user.role as Role | undefined)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const parsed = insertEventSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid event data", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const [event] = await db
      .insert(events)
      .values({
        ...(parsed.data as typeof events.$inferInsert),
        createdBy: session.user.id,
      })
      .returning();

    return NextResponse.json(event, { status: 201 });
  } catch (error) {
    console.error("Error creating event:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
