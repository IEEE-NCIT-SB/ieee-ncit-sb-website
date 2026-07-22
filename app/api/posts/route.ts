import { NextRequest, NextResponse } from "next/server";
import { eq, and, desc } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { posts } from "@/lib/db/schema";
import { insertPostSchema } from "@/lib/validators";
import { canAccessDashboard } from "@/lib/rbac";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const authorId = searchParams.get("authorId");
    const limit = Math.min(Number(searchParams.get("limit")) || 10, 50);
    const offset = Number(searchParams.get("offset")) || 0;

    const conditions: ReturnType<typeof and>[] = [];

    if (status) {
      conditions.push(eq(posts.status, status as typeof posts.$inferSelect.status));
    }
    if (authorId) {
      conditions.push(eq(posts.authorId, authorId));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [result, total] = await Promise.all([
      db.select()
        .from(posts)
        .where(whereClause)
        .orderBy(desc(posts.createdAt))
        .limit(limit)
        .offset(offset),
      db.select({ count: posts.id })
        .from(posts)
        .where(whereClause)
        .then((r) => r.length),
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

    if (!canAccessDashboard(session.user.role as "member" | "officer" | "admin" | undefined)) {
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

    const [post] = await db.insert(posts).values({
      ...(parsed.data as typeof posts.$inferInsert),
      authorId: session.user.id,
      publishedAt: parsed.data.status === "published" ? new Date() : null,
    }).returning();

    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    console.error("Error creating post:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
