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

function isSafeMenuHref(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || /[\u0000-\u001f]/.test(trimmed)) return false;
  if (/^\/(?![\\/])/.test(trimmed)) return true;
  if (/^https?:\/\//i.test(trimmed)) return true;
  if (/^mailto:[^\s@]+@[^\s@]+$/i.test(trimmed)) return true;
  return false;
}

export async function saveMenuItem(formData: FormData) {
  await requireOfficer();
  const id = formData.get("id") as string | null;
  const menuId = Number(formData.get("menuId"));
  const label = ((formData.get("label") as string) || "").trim();
  const href = ((formData.get("href") as string) || "").trim();
  const displayOrder = Number(formData.get("displayOrder") || 0);
  const isExternal = formData.get("isExternal") === "on" || formData.get("isExternal") === "true";

  if (!label || !href || !menuId) throw new Error("Missing required fields");
  if (!isSafeMenuHref(href)) {
    throw new Error("Menu destination must be a site path (/...), http(s) URL, or mailto link.");
  }

  if (id && id !== "new") {
    await db
      .update(menuItems)
      .set({ label, href, displayOrder, isExternal })
      .where(eq(menuItems.id, Number(id)));
  } else {
    await db.insert(menuItems).values({ menuId, label, href, displayOrder, isExternal });
  }

  revalidatePath("/dashboard/menus");
  revalidatePath("/", "layout");
}

export async function deleteMenuItem(id: number) {
  await requireOfficer();
  await db.delete(menuItems).where(eq(menuItems.id, id));
  revalidatePath("/dashboard/menus");
  revalidatePath("/", "layout");
}

export async function saveHomepageSection(formData: FormData) {
  const session = await requireOfficer();
  if (!isAdmin(session.user.role as "member" | "officer" | "admin" | undefined) &&
      !canAccessDashboard(session.user.role as "member" | "officer" | "admin" | undefined)) {
    throw new Error("Unauthorized");
  }

  const { homepageSections } = await import("@/lib/db/schema");
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id < 1) throw new Error("Choose a valid homepage section.");
  const [section] = await db
    .select({ type: homepageSections.type })
    .from(homepageSections)
    .where(eq(homepageSections.id, id))
    .limit(1);
  if (!section) throw new Error("That homepage section no longer exists.");
  if (section.type === "stats") {
    throw new Error("Unverified homepage figures are archived and cannot be published.");
  }

  const title = (formData.get("title") as string) || null;
  const enabled = formData.get("enabled") === "on" || formData.get("enabled") === "true";
  const displayOrder = Number(formData.get("displayOrder") || 0);
  let content: Record<string, unknown> = {};
  try {
    content = JSON.parse((formData.get("content") as string) || "{}");
  } catch {
    throw new Error("Homepage section content could not be saved.");
  }

  if (section.type === "announcements") {
    const rawItems = content.items;
    if (!Array.isArray(rawItems)) throw new Error("Add at least one valid announcement item.");

    const isDateOnly = (value: string) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
      const parsed = new Date(`${value}T00:00:00.000Z`);
      return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
    };
    const isSafeLink = (value: string) =>
      !value ||
      (/^\/(?![\\/])/.test(value) && !/[\u0000-\u001f]/.test(value)) ||
      /^https:\/\//i.test(value) ||
      /^mailto:[^\s@]+@[^\s@]+$/i.test(value);

    content = {
      ...content,
      items: rawItems.map((rawItem) => {
        if (!rawItem || typeof rawItem !== "object" || Array.isArray(rawItem)) {
          throw new Error("Review the announcement fields and try again.");
        }

        const item = rawItem as Record<string, unknown>;
        const kind = item.kind === "banner" ? "banner" : "notice";
        const text = typeof item.text === "string" ? item.text.trim() : "";
        const itemTitle = typeof item.title === "string" ? item.title.trim() : "";
        const link = typeof item.link === "string" ? item.link.trim() : "";
        const linkLabel = typeof item.linkLabel === "string" ? item.linkLabel.trim() : "";
        const enabled = item.enabled !== false;
        const schedule = item.schedule === "yearly"
          ? "yearly"
          : item.schedule === "once"
            ? "once"
            : "always";
        const startDate = typeof item.startDate === "string" ? item.startDate : "";
        const endDate = typeof item.endDate === "string" ? item.endDate : "";

        if (enabled && !text) throw new Error("Every visible notice needs a message.");
        if (enabled && kind === "banner" && !itemTitle) {
          throw new Error("Every visible campaign banner needs a heading.");
        }
        if (!isSafeLink(link)) throw new Error("Use a site path, HTTPS link, or email link for destinations.");
        if (schedule !== "always" && (!isDateOnly(startDate) || !isDateOnly(endDate))) {
          throw new Error("Scheduled notices need both a valid start date and end date.");
        }
        if (schedule === "once" && endDate < startDate) {
          throw new Error("The end date must be on or after the start date.");
        }

        return {
          kind,
          title: itemTitle,
          text,
          link,
          linkLabel: linkLabel || (kind === "banner" ? "Learn more" : ""),
          enabled,
          schedule,
          startDate: schedule === "always" ? "" : startDate,
          endDate: schedule === "always" ? "" : endDate,
        };
      }),
    };
  }

  await db
    .update(homepageSections)
    .set({ title, enabled, displayOrder, content })
    .where(eq(homepageSections.id, id));

  revalidatePath("/dashboard/homepage");
  revalidatePath("/", "layout");
}

export async function listHomepageSections() {
  await requireOfficer();
  const { homepageSections } = await import("@/lib/db/schema");
  return db.select().from(homepageSections).orderBy(asc(homepageSections.displayOrder));
}
