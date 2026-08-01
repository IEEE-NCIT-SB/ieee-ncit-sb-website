"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { contactMessages } from "@/lib/db/schema";
import { canAccessDashboard } from "@/lib/rbac";
import { revalidatePath } from "next/cache";
import { desc, eq } from "drizzle-orm";

async function requireOfficer() {
  const session = await auth();
  if (!session?.user || !canAccessDashboard(session.user.role as "member" | "officer" | "admin" | undefined)) {
    throw new Error("Unauthorized");
  }
  return session;
}

export async function listMessages(includeArchived = false) {
  await requireOfficer();
  if (includeArchived) {
    return db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)).limit(200);
  }
  return db
    .select()
    .from(contactMessages)
    .where(eq(contactMessages.archived, false))
    .orderBy(desc(contactMessages.createdAt))
    .limit(200);
}

export async function markMessageRead(id: number) {
  await requireOfficer();
  await db.update(contactMessages).set({ read: true }).where(eq(contactMessages.id, id));
  revalidatePath("/dashboard/messages");
}

export async function archiveMessage(id: number) {
  await requireOfficer();
  await db.update(contactMessages).set({ archived: true, read: true }).where(eq(contactMessages.id, id));
  revalidatePath("/dashboard/messages");
}
