"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { teamMembers, teamRoles } from "@/lib/db/schema";
import { canAccessDashboard } from "@/lib/rbac";
import { slugify } from "@/lib/utils";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { asc, eq, sql } from "drizzle-orm";
import { z } from "zod";

async function requireOfficer() {
  const session = await auth();
  if (!session?.user || !canAccessDashboard(session.user.role as "member" | "officer" | "admin" | undefined)) {
    throw new Error("Unauthorized");
  }
  return session;
}

const roleSchema = z.object({
  title: z.string().min(1).max(100),
  displayOrder: z.coerce.number().int(),
  isAdvisor: z.boolean().default(false),
});

export async function listTeamRoles() {
  return db.select().from(teamRoles).orderBy(asc(teamRoles.displayOrder), asc(teamRoles.title));
}

/** Resolve display order (and advisor flag) for a role title. */
export async function getRoleMeta(title: string) {
  const role = await db
    .select()
    .from(teamRoles)
    .where(eq(teamRoles.title, title))
    .then((r) => r[0] ?? null);
  return role;
}

/** Keep member.displayOrder in sync after role catalog changes. */
export async function syncMemberOrdersFromRoles() {
  await db.execute(sql`
    UPDATE team_members AS m
    SET display_order = r.display_order
    FROM team_roles AS r
    WHERE m.role = r.title
  `);
}

export async function saveTeamRole(formData: FormData) {
  await requireOfficer();
  const id = formData.get("id") as string | null;
  const previousTitle = (formData.get("previousTitle") as string | null) || null;

  const parsed = roleSchema.safeParse({
    title: (formData.get("title") as string)?.trim(),
    displayOrder: formData.get("displayOrder"),
    isAdvisor: formData.get("isAdvisor") === "true" || formData.get("isAdvisor") === "on",
  });
  if (!parsed.success) throw new Error(`Validation failed: ${parsed.error.message}`);

  const title = parsed.data.title;
  const slug = slugify(title);

  if (id) {
    await db
      .update(teamRoles)
      .set({
        title,
        slug,
        displayOrder: parsed.data.displayOrder,
        isAdvisor: parsed.data.isAdvisor,
      })
      .where(eq(teamRoles.id, Number(id)));

    // Rename propagates to members still on the old title
    if (previousTitle && previousTitle !== title) {
      await db
        .update(teamMembers)
        .set({ role: title, displayOrder: parsed.data.displayOrder })
        .where(eq(teamMembers.role, previousTitle));
    } else {
      await db
        .update(teamMembers)
        .set({ displayOrder: parsed.data.displayOrder })
        .where(eq(teamMembers.role, title));
    }
  } else {
    await db.insert(teamRoles).values({
      title,
      slug,
      displayOrder: parsed.data.displayOrder,
      isAdvisor: parsed.data.isAdvisor,
    });
  }

  await syncMemberOrdersFromRoles();
  revalidatePath("/dashboard/team");
  revalidatePath("/dashboard/team/roles");
  revalidatePath("/team");
  redirect("/dashboard/team/roles");
}

export async function deleteTeamRole(id: number) {
  await requireOfficer();
  const role = await db.select().from(teamRoles).where(eq(teamRoles.id, id)).then((r) => r[0] ?? null);
  if (!role) return;

  const inUse = await db
    .select({ id: teamMembers.id })
    .from(teamMembers)
    .where(eq(teamMembers.role, role.title))
    .limit(1);

  if (inUse.length > 0) {
    throw new Error(`Cannot delete “${role.title}” — reassign members first.`);
  }

  await db.delete(teamRoles).where(eq(teamRoles.id, id));
  revalidatePath("/dashboard/team/roles");
  revalidatePath("/team");
}

/**
 * Ensure every distinct member role exists in the catalog (import / migration helper).
 */
export async function ensureRolesFromMembers() {
  await requireOfficer();
  const members = await db.select({ role: teamMembers.role, displayOrder: teamMembers.displayOrder }).from(teamMembers);
  const existing = await listTeamRoles();
  const byTitle = new Set(existing.map((r) => r.title));

  const bestOrder = new Map<string, number>();
  for (const m of members) {
    const prev = bestOrder.get(m.role);
    if (prev === undefined || m.displayOrder < prev) bestOrder.set(m.role, m.displayOrder);
  }

  for (const [title, order] of bestOrder) {
    if (byTitle.has(title)) continue;
    await db.insert(teamRoles).values({
      title,
      slug: slugify(title),
      displayOrder: order,
      isAdvisor: title.toLowerCase().includes("advisor"),
    });
  }

  await syncMemberOrdersFromRoles();
  revalidatePath("/dashboard/team/roles");
  revalidatePath("/team");
}
