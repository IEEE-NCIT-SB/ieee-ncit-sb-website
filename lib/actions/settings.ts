"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { siteSettings } from "@/lib/db/schema";
import { canManageRoles } from "@/lib/rbac";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

export async function updateSetting(formData: FormData) {
  const session = await auth();
  if (!session?.user || !canManageRoles(session.user.role as "member" | "officer" | "admin" | undefined)) {
    throw new Error("Unauthorized: only admins can update settings");
  }

  const key = formData.get("key") as string;
  const value = formData.get("value") as string;

  if (!key) throw new Error("Key is required");

  const existing = await db.query.siteSettings.findFirst({
    where: (s, { eq }) => eq(s.key, key),
  });

  if (existing) {
    await db.update(siteSettings)
      .set({ value })
      .where(eq(siteSettings.id, existing.id));
  } else {
    await db.insert(siteSettings).values({ key, value });
  }

  revalidatePath("/dashboard/settings");
}

export async function deleteSetting(id: number) {
  const session = await auth();
  if (!session?.user || !canManageRoles(session.user.role as "member" | "officer" | "admin" | undefined)) {
    throw new Error("Unauthorized: only admins can delete settings");
  }

  await db.delete(siteSettings).where(eq(siteSettings.id, id));
  revalidatePath("/dashboard/settings");
}
