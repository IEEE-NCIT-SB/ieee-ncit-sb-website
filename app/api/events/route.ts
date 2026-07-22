import { NextRequest, NextResponse } from "next/server";
import { eq, and, desc } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { events } from "@/lib/db/schema";
import { insertEventSchema } from "@/lib/validators";
import { canAccessDashboard } from "@/lib/rbac";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const category = searchParams.get("category");
    const limit = Math.min(Number(searchParams.get("limit")) || 10, 50);
    const offset = Number(searchParams.get("offset")) || 0;

    const conditions: ReturnType<typeof and>[] = [];

    if (status) {
      conditions.push(eq(events.status, status as typeof events.$inferSelect.status));
    }
    if (category) {
      conditions.push(eq(events.category, category as typeof events.$inferSelect.category));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [result, total] = await Promise.all([
      db.select()
        .from(events)
        .where(whereClause)
        .orderBy(desc(events.startDate))
        .limit(limit)
        .offset(offset),
      db.select({ count: events.id })
        .from(events)
        .where(whereClause)
        .then((r) => r.length),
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

    if (!canAccessDashboard(session.user.role as "member" | "officer" | "admin" | undefined)) {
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

    const [event] = await db.insert(events).values({
      ...(parsed.data as typeof events.$inferInsert),
      createdBy: session.user.id,
    }).returning();

    return NextResponse.json(event, { status: 201 });
  } catch (error) {
    console.error("Error creating event:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
