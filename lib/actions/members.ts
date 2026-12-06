"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { canManageRoles } from "@/lib/rbac";
import { updateRoleSchema } from "@/lib/validators";
import { revalidatePath } from "next/cache";
import { and, eq, ne, sql } from "drizzle-orm";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || !canManageRoles(session.user.role as "member" | "officer" | "admin" | undefined)) {
    throw new Error("Unauthorized: only admins can change roles");
  }
  return session;
}

export async function updateMemberRole(formData: FormData) {
  const session = await requireAdmin();

  const raw = {
    userId: formData.get("userId") as string,
    role: formData.get("role") as "member" | "officer" | "admin",
  };

  const parsed = updateRoleSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error("Invalid role data");
  }

  const target = await db.query.users.findFirst({
    where: (u, { eq: e }) => e(u.id, parsed.data.userId),
    columns: { id: true, role: true },
  });
  if (!target) throw new Error("User not found");

  // Do not let an admin lock themselves out of the CMS
  if (parsed.data.userId === session.user.id && parsed.data.role !== "admin") {
    throw new Error("You cannot remove your own admin role.");
  }

  // Keep at least one admin in the system
  if (target.role === "admin" && parsed.data.role !== "admin") {
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(users)
      .where(and(eq(users.role, "admin"), eq(users.isActive, true), ne(users.id, target.id)));
    if (Number(count) < 1) {
      throw new Error("Cannot demote the last admin.");
    }
  }

  await db
    .update(users)
    .set({ role: parsed.data.role, updatedAt: new Date() })
    .where(eq(users.id, parsed.data.userId));

  revalidatePath("/dashboard/members");
}

export async function setMemberActive(userId: string, isActive: boolean) {
  const session = await requireAdmin();

  if (userId === session.user.id && !isActive) {
    throw new Error("You cannot deactivate your own account.");
  }

  await db.update(users).set({ isActive, updatedAt: new Date() }).where(eq(users.id, userId));
  revalidatePath("/dashboard/members");
}

function csvCell(value: unknown): string {
  const raw = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function exportMembersCsv(): Promise<string> {
  await requireAdmin();
  const rows = await db.select().from(users);
  const header = "id,name,email,role,batch,branch,isActive,createdAt";
  const lines = rows.map((u) =>
    [u.id, u.name, u.email, u.role, u.batch ?? "", u.branch ?? "", u.isActive, u.createdAt.toISOString()]
      .map(csvCell)
      .join(","),
  );
  return [header, ...lines].join("\n");
}
