import { db } from "@/lib/db";
import { menus, menuItems } from "@/lib/db/schema";
import { clubConfig } from "@/config/club.config";
import { eq, asc } from "drizzle-orm";

export type NavLink = { label: string; href: string; isExternal?: boolean };

export async function getPrimaryNav(): Promise<NavLink[]> {
  try {
    const menu = await db.query.menus.findFirst({
      where: eq(menus.location, "primary"),
      with: {
        items: {
          orderBy: [asc(menuItems.displayOrder)],
        },
      },
    });

    if (menu?.items?.length) {
      return menu.items.map((item) => ({
        label: item.label,
        href: item.href,
        isExternal: item.isExternal,
      }));
    }
  } catch {
    // Fall through to config
  }

  return clubConfig.navigation.header.map((i) => ({ label: i.label, href: i.href }));
}

export async function getFooterNav(): Promise<{
  quickLinks: NavLink[];
  resources: NavLink[];
}> {
  try {
    const menu = await db.query.menus.findFirst({
      where: eq(menus.location, "footer"),
      with: {
        items: {
          orderBy: [asc(menuItems.displayOrder)],
        },
      },
    });

    if (menu?.items?.length) {
      const mid = Math.ceil(menu.items.length / 2);
      return {
        quickLinks: menu.items.slice(0, mid).map((i) => ({
          label: i.label,
          href: i.href,
          isExternal: i.isExternal,
        })),
        resources: menu.items.slice(mid).map((i) => ({
          label: i.label,
          href: i.href,
          isExternal: i.isExternal,
        })),
      };
    }
  } catch {
    // Fall through
  }

  return {
    quickLinks: clubConfig.navigation.footer.quickLinks.map((i) => ({
      label: i.label,
      href: i.href,
    })),
    resources: clubConfig.navigation.footer.resources.map((i) => ({
      label: i.label,
      href: i.href,
    })),
  };
}
