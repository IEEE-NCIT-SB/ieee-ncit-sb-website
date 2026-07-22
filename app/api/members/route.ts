import { NextRequest, NextResponse } from "next/server";
import { eq, ilike, or, and, desc } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("q");
    const role = searchParams.get("role");
    const limit = Math.min(Number(searchParams.get("limit")) || 50, 100);
    const offset = Number(searchParams.get("offset")) || 0;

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

    const [result, total] = await Promise.all([
      db.select({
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
        .where(and(...conditions))
        .orderBy(desc(users.createdAt))
        .limit(limit)
        .offset(offset),
      db.select({ count: users.id })
        .from(users)
        .where(and(...conditions))
        .then((r) => r.length),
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
