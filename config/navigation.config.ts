/**
 * Primary navigation configuration — the validated five-group IA (design §3.5 / T11).
 * ------------------------------------------------------------------
 * The single source of truth for the public header's information architecture.
 * A group either carries an `href` (a plain top-level link, e.g. "Contact") or an
 * `items` array (a dropdown) — never both. The group's primary destination is its
 * first dropdown item (which matches the "Group href" column of the fixed IA).
 *
 * `validateNavigation()` throws in development when a group breaks the XOR rule,
 * repeats a label, collides on its derived `aria-controls` id, or points at an
 * internal route that is not in `lib/nav/route-registry.ts`.
 *
 * Feature gating: an item may declare `feature`; `resolveNavigationGroups()`
 * drops it (and any group left empty) when the matching `clubConfig.features`
 * flag is `false`.
 */

import { clubConfig } from "@/config/club.config";
import { isExternalHref, isKnownRoute, toPathname } from "@/lib/nav/route-registry";

/** A `clubConfig.features` key — used to gate a nav item. */
export type NavFeatureFlag = keyof typeof clubConfig.features;

export type NavLink = {
  label: string;
  href: string;
  description?: string;
  /** When set, the item is hidden if `clubConfig.features[flag]` is `false`. */
  feature?: NavFeatureFlag;
};

export type NavGroup = {
  label: string;
  /** A plain top-level link. XOR with `items`. */
  href?: string;
  /** A dropdown. XOR with `href`. */
  items?: NavLink[];
};

export type NavConfig = { groups: NavGroup[] };

/**
 * Stable, unique id derived from a group label — used for `aria-controls`
 * (design risk R8). `"Projects & updates"` → `"nav-group-projects-updates"`.
 */
export function navGroupId(label: string): string {
  const slug = label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `nav-group-${slug}`;
}

/** The six-group hierarchy (clean IA without duplicate Contact links). */
export const navigationConfig: NavConfig = {
  groups: [
    {
      label: "Home",
      href: "/",
    },
    {
      label: "Events",
      href: "/events",
    },
    {
      label: "Membership",
      href: "/membership",
    },
    {
      label: "Updates",
      items: [
        {
          label: "Articles & blog",
          href: "/blog",
          description: "Technical articles and branch updates",
          feature: "enableBlog",
        },
        {
          label: "Photo gallery",
          href: "/gallery",
          description: "Highlights from workshops and campus events",
          feature: "enableGallery",
        },
      ],
    },
    {
      label: "About",
      items: [
        {
          label: "About the branch",
          href: "/about",
          description: "Mission, history, and IEEE affiliation",
        },
        {
          label: "Executive team",
          href: "/team",
          description: "Current officers, coordinators, and advisor",
        },
        {
          label: "Awards & recognition",
          href: "/achievements",
          description: "Verified branch honors and milestones",
        },
      ],
    },
    {
      label: "Contact",
      href: "/contact",
    },
  ],
};

function validateHref(href: string, where: string, errors: string[]): void {
  if (isExternalHref(href)) return;
  const pathname = toPathname(href);
  if (!isKnownRoute(pathname)) {
    errors.push(`Unknown internal route "${pathname}" for ${where}.`);
  }
}

/**
 * Validate a nav config. Throws in development/test (and, when `throwOnError` is
 * passed, anywhere) on: duplicate group labels, a group with neither or both of
 * `href`/`items`, a duplicate derived group id, or an unknown internal href.
 * Query strings are validated by pathname only (`/events?filter=…` → `/events`).
 */
export function validateNavigation(
  config: NavConfig,
  opts: { throwOnError?: boolean } = {},
): void {
  const shouldThrow = opts.throwOnError ?? process.env.NODE_ENV !== "production";
  const errors: string[] = [];
  const seenLabels = new Set<string>();
  const seenIds = new Set<string>();

  for (const group of config.groups) {
    if (seenLabels.has(group.label)) {
      errors.push(`Duplicate navigation group label: "${group.label}".`);
    }
    seenLabels.add(group.label);

    const hasHref = typeof group.href === "string" && group.href.trim().length > 0;
    const hasItems = Array.isArray(group.items) && group.items.length > 0;

    if (hasHref === hasItems) {
      errors.push(
        `Navigation group "${group.label}" must define exactly one of "href" or "items".`,
      );
    }

    if (hasItems) {
      const id = navGroupId(group.label);
      if (seenIds.has(id)) {
        errors.push(
          `Navigation group id collision: "${id}" (from label "${group.label}").`,
        );
      }
      seenIds.add(id);
      for (const item of group.items ?? []) {
        validateHref(item.href, `item "${item.label}" in group "${group.label}"`, errors);
      }
    }

    if (hasHref) {
      validateHref(group.href as string, `group "${group.label}"`, errors);
    }
  }

  if (errors.length > 0 && shouldThrow) {
    throw new Error(`Invalid navigation config:\n - ${errors.join("\n - ")}`);
  }
}

/**
 * Apply feature gating and drop groups left empty. Pure — used by the header
 * fallback and by `getPrimaryNav()`.
 */
export function resolveNavigationGroups(
  config: NavConfig,
  features: Partial<Record<string, boolean>> = {},
): NavGroup[] {
  return config.groups
    .map((group) => {
      if (!group.items) return group;
      const items = group.items.filter(
        (item) => !item.feature || features[item.feature] !== false,
      );
      return { ...group, items };
    })
    .filter((group) =>
      group.items ? group.items.length > 0 : Boolean(group.href),
    );
}

// Surface a misconfigured IA immediately in development — a no-op in production.
validateNavigation(navigationConfig);
