"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { teamMembers } from "@/lib/db/schema";
import { canAccessDashboard } from "@/lib/rbac";
import { insertTeamMemberSchema } from "@/lib/validators";
import { getRoleMeta } from "@/lib/actions/team-roles";
import { getTeamBody } from "@/lib/actions/team-bodies";
import { uploadImage } from "@/lib/rustfs";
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
    if (key === "id" || key === "photoFile" || key === "displayOrder" || key === "academicYear") continue;
    if (value instanceof File) continue;
    if (key === "isActive") raw[key] = value === "true" || value === "on";
    else if (key === "bodyId") raw[key] = value;
    else raw[key] = value === "" ? null : value;
  }

  if (!("isActive" in raw)) raw.isActive = false;

  const photoFile = formData.get("photoFile");
  if (photoFile instanceof File && photoFile.size > 0) {
    const uploaded = await uploadImage(photoFile, "team");
    raw.photo = uploaded.url;
  }

  const bodyId = Number(raw.bodyId);
  const body = Number.isFinite(bodyId) ? await getTeamBody(bodyId) : null;
  if (!body) throw new Error("Select a team body (academic year) before saving.");
  raw.bodyId = body.id;
  raw.academicYear = body.label;

  const roleTitle = String(raw.role ?? "");
  const roleMeta = roleTitle ? await getRoleMeta(roleTitle) : null;
  raw.displayOrder = roleMeta?.displayOrder ?? 999;

  const parsed = insertTeamMemberSchema.safeParse(raw);
  if (!parsed.success) throw new Error(`Validation failed: ${parsed.error.message}`);

  if (id && id !== "new") {
    await db.update(teamMembers).set(parsed.data).where(eq(teamMembers.id, Number(id)));
  } else {
    await db.insert(teamMembers).values(parsed.data);
  }

  revalidatePath("/dashboard/team");
  revalidatePath("/team");
  redirect(`/dashboard/team?body=${body.id}`);
}

export async function getTeamMember(id: number) {
  await requireOfficer();
  return db.select().from(teamMembers).where(eq(teamMembers.id, id)).then((r) => r[0] ?? null);
}

export async function deleteTeamMember(id: number) {
  await requireOfficer();
  const row = await getTeamMember(id);
  await db.delete(teamMembers).where(eq(teamMembers.id, id));
  revalidatePath("/dashboard/team");
  revalidatePath("/team");
  if (row?.bodyId) redirect(`/dashboard/team?body=${row.bodyId}`);
  redirect("/dashboard/team");
}
