"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { menus, menuItems } from "@/lib/db/schema";
import { canAccessDashboard, isAdmin } from "@/lib/rbac";
import { revalidatePath } from "next/cache";
import { asc, eq } from "drizzle-orm";

async function requireOfficer() {
  const session = await auth();
  if (!session?.user || !canAccessDashboard(session.user.role as "member" | "officer" | "admin" | undefined)) {
    throw new Error("Unauthorized");
  }
  return session;
}

export async function ensureMenus() {
  await requireOfficer();
  const existing = await db.select().from(menus);
  if (!existing.find((m) => m.location === "primary")) {
    await db.insert(menus).values({ name: "Primary Navigation", location: "primary" });
  }
  if (!existing.find((m) => m.location === "footer")) {
    await db.insert(menus).values({ name: "Footer Navigation", location: "footer" });
  }
}

export async function getMenusWithItems() {
  await requireOfficer();
  await ensureMenus();
  return db.query.menus.findMany({
    with: { items: { orderBy: [asc(menuItems.displayOrder)] } },
  });
}

export async function saveMenuItem(formData: FormData) {
  await requireOfficer();
  const id = formData.get("id") as string | null;
  const menuId = Number(formData.get("menuId"));
  const label = formData.get("label") as string;
  const href = formData.get("href") as string;
  const displayOrder = Number(formData.get("displayOrder") || 0);
  const isExternal = formData.get("isExternal") === "on" || formData.get("isExternal") === "true";

  if (!label || !href || !menuId) throw new Error("Missing required fields");

  if (id && id !== "new") {
    await db
      .update(menuItems)
      .set({ label, href, displayOrder, isExternal })
      .where(eq(menuItems.id, Number(id)));
  } else {
    await db.insert(menuItems).values({ menuId, label, href, displayOrder, isExternal });
  }

  revalidatePath("/dashboard/menus");
  revalidatePath("/");
}

export async function deleteMenuItem(id: number) {
  await requireOfficer();
  await db.delete(menuItems).where(eq(menuItems.id, id));
  revalidatePath("/dashboard/menus");
  revalidatePath("/");
}

export async function saveHomepageSection(formData: FormData) {
  const session = await requireOfficer();
  if (!isAdmin(session.user.role as "member" | "officer" | "admin" | undefined) &&
      !canAccessDashboard(session.user.role as "member" | "officer" | "admin" | undefined)) {
    throw new Error("Unauthorized");
  }

  const { homepageSections } = await import("@/lib/db/schema");
  const id = Number(formData.get("id"));
  const title = (formData.get("title") as string) || null;
  const enabled = formData.get("enabled") === "on" || formData.get("enabled") === "true";
  const displayOrder = Number(formData.get("displayOrder") || 0);
  let content: Record<string, unknown> = {};
  try {
    content = JSON.parse((formData.get("content") as string) || "{}");
  } catch {
    content = {};
  }

  await db
    .update(homepageSections)
    .set({ title, enabled, displayOrder, content })
    .where(eq(homepageSections.id, id));

  revalidatePath("/dashboard/homepage");
  revalidatePath("/");
}

export async function listHomepageSections() {
  await requireOfficer();
  const { homepageSections } = await import("@/lib/db/schema");
  return db.select().from(homepageSections).orderBy(asc(homepageSections.displayOrder));
}
