import { NextRequest, NextResponse } from "next/server";
import { eq, and, desc, count } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { posts } from "@/lib/db/schema";
import { insertPostSchema } from "@/lib/validators";
import { canAccessDashboard, type Role } from "@/lib/rbac";

const VALID_STATUSES = new Set(["draft", "published", "archived"]);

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
    const authorId = searchParams.get("authorId");
    const limit = parseBoundedInt(searchParams.get("limit"), 10, 1, 50);
    const offset = parseBoundedInt(searchParams.get("offset"), 0, 0, 5000);

    if (status && !VALID_STATUSES.has(status)) {
      return NextResponse.json({ error: "Invalid status filter" }, { status: 400 });
    }

    const conditions: ReturnType<typeof and>[] = [];

    if (!isStaff) {
      conditions.push(eq(posts.status, "published"));
    } else if (status) {
      conditions.push(eq(posts.status, status as typeof posts.$inferSelect.status));
    }

    if (authorId && isStaff) {
      conditions.push(eq(posts.authorId, authorId));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [result, [{ value: total }]] = await Promise.all([
      db
        .select()
        .from(posts)
        .where(whereClause)
        .orderBy(desc(posts.createdAt))
        .limit(limit)
        .offset(offset),
      db.select({ value: count() }).from(posts).where(whereClause),
    ]);

    return NextResponse.json({ posts: result, total });
  } catch (error) {
    console.error("Error listing posts:", error);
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
    const parsed = insertPostSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid post data", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const [post] = await db
      .insert(posts)
      .values({
        ...(parsed.data as typeof posts.$inferInsert),
        authorId: session.user.id,
        publishedAt: parsed.data.status === "published" ? new Date() : null,
      })
      .returning();

    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    console.error("Error creating post:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
