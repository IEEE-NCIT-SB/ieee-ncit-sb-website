"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { teamMembers } from "@/lib/db/schema";
import { canAccessDashboard } from "@/lib/rbac";
import { insertTeamMemberSchema } from "@/lib/validators";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";

async function requireOfficer() {
  const session = await auth();
  if (!session?.user || !canAccessDashboard(session.user.role as "member" | "officer" | "admin" | undefined)) {
    throw new Error("Unauthorized");
  }
  return session;
}

export async function saveTeamMember(formData: FormData) {
  await requireOfficer();
  const id = formData.get("id") as string | null;

  const raw: Record<string, unknown> = {};
  for (const [key, value] of formData.entries()) {
    if (key === "id") continue;
    if (key === "displayOrder") raw[key] = Number(value);
    else if (key === "isActive") raw[key] = value === "true" || value === "on";
    else raw[key] = value === "" ? null : value;
  }

  const parsed = insertTeamMemberSchema.safeParse(raw);
  if (!parsed.success) throw new Error(`Validation failed: ${parsed.error.message}`);

  if (id && id !== "new") {
    await db.update(teamMembers).set(parsed.data).where(eq(teamMembers.id, Number(id)));
  } else {
    await db.insert(teamMembers).values(parsed.data);
  }

  revalidatePath("/dashboard/team");
  revalidatePath("/team");
  redirect("/dashboard/team");
}

export async function getTeamMember(id: number) {
  await requireOfficer();
  return db.select().from(teamMembers).where(eq(teamMembers.id, id)).then((r) => r[0] ?? null);
}

export async function deleteTeamMember(id: number) {
  await requireOfficer();
  await db.delete(teamMembers).where(eq(teamMembers.id, id));
  revalidatePath("/dashboard/team");
  revalidatePath("/team");
}
