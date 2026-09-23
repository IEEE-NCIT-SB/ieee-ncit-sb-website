"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { teamBodies, teamMembers } from "@/lib/db/schema";
import { canAccessDashboard } from "@/lib/rbac";
import { slugify } from "@/lib/utils";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { asc, desc, eq, sql } from "drizzle-orm";
import { z } from "zod";

async function requireOfficer() {
  const session = await auth();
  if (!session?.user || !canAccessDashboard(session.user.role as "member" | "officer" | "admin" | undefined)) {
    throw new Error("Unauthorized");
  }
  return session;
}

const bodySchema = z.object({
  label: z.string().min(4).max(40),
  displayOrder: z.coerce.number().int(),
  isCurrent: z.boolean().default(false),
});

export async function listTeamBodies() {
  return db
    .select()
    .from(teamBodies)
    .orderBy(desc(teamBodies.displayOrder), desc(teamBodies.label));
}

export async function getTeamBody(id: number) {
  return db.select().from(teamBodies).where(eq(teamBodies.id, id)).then((r) => r[0] ?? null);
}

export async function getCurrentTeamBody() {
  const current = await db
    .select()
    .from(teamBodies)
    .where(eq(teamBodies.isCurrent, true))
    .limit(1)
    .then((r) => r[0] ?? null);
  if (current) return current;
  return db
    .select()
    .from(teamBodies)
    .orderBy(desc(teamBodies.displayOrder), desc(teamBodies.label))
    .limit(1)
    .then((r) => r[0] ?? null);
}

async function clearOtherCurrent(exceptId?: number) {
  if (exceptId) {
    await db
      .update(teamBodies)
      .set({ isCurrent: false })
      .where(sql`${teamBodies.id} <> ${exceptId}`);
  } else {
    await db.update(teamBodies).set({ isCurrent: false });
  }
}

export async function saveTeamBody(formData: FormData) {
  await requireOfficer();
  const id = formData.get("id") as string | null;

  const parsed = bodySchema.safeParse({
    label: (formData.get("label") as string)?.trim(),
    displayOrder: formData.get("displayOrder"),
    isCurrent: formData.get("isCurrent") === "true" || formData.get("isCurrent") === "on",
  });
  if (!parsed.success) throw new Error(`Validation failed: ${parsed.error.message}`);

  const label = parsed.data.label;
  const slug = slugify(label);

  if (parsed.data.isCurrent) {
    await clearOtherCurrent(id ? Number(id) : undefined);
  }

  if (id) {
    await db
      .update(teamBodies)
      .set({
        label,
        slug,
        displayOrder: parsed.data.displayOrder,
        isCurrent: parsed.data.isCurrent,
      })
      .where(eq(teamBodies.id, Number(id)));

    // Keep denormalized academicYear in sync when renaming a body
    await db
      .update(teamMembers)
      .set({ academicYear: label })
      .where(eq(teamMembers.bodyId, Number(id)));
  } else {
    await db.insert(teamBodies).values({
      label,
      slug,
      displayOrder: parsed.data.displayOrder,
      isCurrent: parsed.data.isCurrent,
    });
  }

  revalidatePath("/dashboard/team");
  revalidatePath("/dashboard/team/bodies");
  revalidatePath("/team");
  redirect("/dashboard/team/bodies");
}

export async function setCurrentTeamBody(id: number) {
  await requireOfficer();
  await clearOtherCurrent(id);
  await db.update(teamBodies).set({ isCurrent: true }).where(eq(teamBodies.id, id));
  revalidatePath("/dashboard/team");
  revalidatePath("/dashboard/team/bodies");
  revalidatePath("/team");
}

export async function deleteTeamBody(id: number) {
  await requireOfficer();
  const inUse = await db
    .select({ id: teamMembers.id })
    .from(teamMembers)
    .where(eq(teamMembers.bodyId, id))
    .limit(1);
  if (inUse.length > 0) {
    throw new Error("Cannot delete a body that still has members. Move or delete members first.");
  }
  await db.delete(teamBodies).where(eq(teamBodies.id, id));
  revalidatePath("/dashboard/team/bodies");
  revalidatePath("/team");
}

/** Create bodies from distinct academic_year values (one-time / import). */
export async function ensureBodiesFromMembers() {
  await requireOfficer();
  const years = await db
    .selectDistinct({ year: teamMembers.academicYear })
    .from(teamMembers)
    .orderBy(asc(teamMembers.academicYear));

  const existing = await listTeamBodies();
  const byLabel = new Map(existing.map((b) => [b.label, b]));

  let order = existing.length
    ? Math.max(...existing.map((b) => b.displayOrder))
    : 0;

  for (const { year } of years) {
    if (!year?.trim()) continue;
    let body = byLabel.get(year);
    if (!body) {
      order += 1;
      const [inserted] = await db
        .insert(teamBodies)
        .values({
          label: year,
          slug: slugify(year),
          displayOrder: order,
          isCurrent: false,
        })
        .returning();
      body = inserted;
      byLabel.set(year, body);
    }
    await db
      .update(teamMembers)
      .set({ bodyId: body.id })
      .where(eq(teamMembers.academicYear, year));
  }

  const stillNoneCurrent = !(await db
    .select()
    .from(teamBodies)
    .where(eq(teamBodies.isCurrent, true))
    .limit(1)
    .then((r) => r[0]));
  if (stillNoneCurrent && byLabel.size > 0) {
    const newest = [...byLabel.values()].sort((a, b) => b.displayOrder - a.displayOrder)[0];
    await clearOtherCurrent(newest.id);
    await db.update(teamBodies).set({ isCurrent: true }).where(eq(teamBodies.id, newest.id));
  }

  revalidatePath("/dashboard/team");
  revalidatePath("/dashboard/team/bodies");
  revalidatePath("/team");
}
