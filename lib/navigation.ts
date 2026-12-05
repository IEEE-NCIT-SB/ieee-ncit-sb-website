import { db } from "@/lib/db";
import { menus, menuItems } from "@/lib/db/schema";
import { clubConfig } from "@/config/club.config";
import {
  navigationConfig,
  resolveNavigationGroups,
  type NavGroup,
} from "@/config/navigation.config";
import { eq, asc } from "drizzle-orm";

/** Footer link shape (kept flat — the footer renders plain lists). */
export type FooterNavLink = { label: string; href: string; isExternal?: boolean };

/** Re-export the group shape so callers keep a single navigation vocabulary. */
export type { NavGroup, NavLink, NavConfig } from "@/config/navigation.config";

/**
 * The primary nav as the group shape (design §2.4 / T12).
 *
 * A seeded CMS `primary` menu still wins, but is collapsed into a single group
 * (matching today's behaviour of the CMS overriding the config). Otherwise the
 * validated five-group config is returned with feature gating applied.
 */
export async function getPrimaryNav(): Promise<NavGroup[]> {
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
      return [
        {
          label: menu.name || "Menu",
          items: menu.items.map((item) => ({
            label: item.label,
            href: item.href,
          })),
        },
      ];
    }
  } catch {
    // Fall through to config
  }

  return resolveNavigationGroups(navigationConfig, clubConfig.features);
}

export async function getFooterNav(): Promise<{
  quickLinks: FooterNavLink[];
  resources: FooterNavLink[];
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
