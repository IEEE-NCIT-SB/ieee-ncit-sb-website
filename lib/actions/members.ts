"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { canManageRoles } from "@/lib/rbac";
import { updateRoleSchema } from "@/lib/validators";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

export async function updateMemberRole(formData: FormData) {
  const session = await auth();
  if (!session?.user || !canManageRoles(session.user.role as "member" | "officer" | "admin" | undefined)) {
    throw new Error("Unauthorized: only admins can change roles");
  }

  const raw = {
    userId: formData.get("userId") as string,
    role: formData.get("role") as "member" | "officer" | "admin",
  };

  const parsed = updateRoleSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error("Invalid role data");
  }

  await db.update(users)
    .set({ role: parsed.data.role, updatedAt: new Date() })
    .where(eq(users.id, parsed.data.userId));

  revalidatePath("/dashboard/members");
}

export async function setMemberActive(userId: string, isActive: boolean) {
  const session = await auth();
  if (!session?.user || !canManageRoles(session.user.role as "member" | "officer" | "admin" | undefined)) {
    throw new Error("Unauthorized");
  }
  await db.update(users).set({ isActive, updatedAt: new Date() }).where(eq(users.id, userId));
  revalidatePath("/dashboard/members");
}

export async function exportMembersCsv(): Promise<string> {
  const session = await auth();
  if (!session?.user || !canManageRoles(session.user.role as "member" | "officer" | "admin" | undefined)) {
    throw new Error("Unauthorized");
  }
  const rows = await db.select().from(users);
  const header = "id,name,email,role,batch,branch,isActive,createdAt";
  const lines = rows.map((u) =>
    [u.id, u.name, u.email, u.role, u.batch ?? "", u.branch ?? "", u.isActive, u.createdAt.toISOString()]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(","),
  );
  return [header, ...lines].join("\n");
}
