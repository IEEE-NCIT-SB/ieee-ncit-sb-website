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
    .set({ role: parsed.data.role })
    .where(eq(users.id, parsed.data.userId));

  revalidatePath("/dashboard/members");
}
