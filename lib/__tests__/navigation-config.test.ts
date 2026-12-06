import { describe, expect, it } from "vitest";
import {
  navigationConfig,
  navGroupId,
  resolveNavigationGroups,
  validateNavigation,
  type NavConfig,
} from "../../config/navigation.config";
import { isKnownRoute, toPathname } from "../nav/route-registry";

describe("navigationConfig — clean six-group hierarchy", () => {
  it("has the six top-level navigation groups in order", () => {
    expect(navigationConfig.groups.map((g) => g.label)).toEqual([
      "Home",
      "Events",
      "Membership",
      "Updates",
      "About",
      "Contact",
    ]);
  });

  it("uses href XOR items on every group", () => {
    for (const group of navigationConfig.groups) {
      const hasHref = typeof group.href === "string" && group.href.length > 0;
      const hasItems = Array.isArray(group.items) && group.items.length > 0;
      expect(hasHref !== hasItems).toBe(true);
    }
  });

  it("renders Home, Events, Membership, and Contact as plain links and Updates and About as dropdowns", () => {
    const contact = navigationConfig.groups.find((g) => g.label === "Contact");
    expect(contact?.href).toBe("/contact");
    expect(contact?.items).toBeUndefined();

    const plainLinks = navigationConfig.groups.filter((g) => Boolean(g.href));
    expect(plainLinks.map((g) => g.label)).toEqual(["Home", "Events", "Membership", "Contact"]);

    const dropdownGroups = navigationConfig.groups.filter((g) => g.items);
    expect(dropdownGroups).toHaveLength(2);
  });

  it("maps the non-overlapping IA items", () => {
    const byLabel = Object.fromEntries(
      navigationConfig.groups.map((g) => [g.label, g.items?.map((i) => i.href) ?? g.href]),
    );
    expect(byLabel.Home).toBe("/");
    expect(byLabel.Events).toBe("/events");
    expect(byLabel.Membership).toBe("/membership");
    expect(byLabel.Updates).toEqual(["/blog", "/gallery"]);
    expect(byLabel.About).toEqual(["/about", "/team", "/achievements"]);
    expect(byLabel.Contact).toBe("/contact");
  });

  it("derives unique, stable aria-controls ids", () => {
    const ids = navigationConfig.groups
      .filter((g) => g.items)
      .map((g) => navGroupId(g.label));
    expect(new Set(ids).size).toBe(ids.length);
    expect(navGroupId("Updates")).toBe("nav-group-updates");
    expect(navGroupId("About")).toBe("nav-group-about");
  });
});

describe("validateNavigation", () => {
  it("accepts the shipped config without throwing", () => {
    expect(() => validateNavigation(navigationConfig, { throwOnError: true })).not.toThrow();
  });

  it("throws on a duplicate group label", () => {
    const bad: NavConfig = {
      groups: [
        { label: "Events", href: "/events" },
        { label: "Events", href: "/blog" },
      ],
    };
    expect(() => validateNavigation(bad, { throwOnError: true })).toThrow(/Duplicate/);
  });

  it("throws on an unknown internal href", () => {
    const bad: NavConfig = {
      groups: [{ label: "Ghost", href: "/does-not-exist" }],
    };
    expect(() => validateNavigation(bad, { throwOnError: true })).toThrow(/Unknown internal route/);
  });

  it("validates the pathname of a query-string href, not the query", () => {
    const ok: NavConfig = {
      groups: [
        {
          label: "Events",
          items: [{ label: "Upcoming", href: "/events?filter=upcoming" }],
        },
      ],
    };
    expect(() => validateNavigation(ok, { throwOnError: true })).not.toThrow();
  });

  it("throws when a group defines both href and items (XOR)", () => {
    const bad: NavConfig = {
      groups: [
        { label: "Both", href: "/events", items: [{ label: "All", href: "/events" }] },
      ],
    };
    expect(() => validateNavigation(bad, { throwOnError: true })).toThrow(/exactly one/);
  });

  it("throws when a group defines neither href nor items", () => {
    const bad: NavConfig = { groups: [{ label: "Empty" }] };
    expect(() => validateNavigation(bad, { throwOnError: true })).toThrow(/exactly one/);
  });

  it("ignores external hrefs", () => {
    const ok: NavConfig = {
      groups: [{ label: "IEEE", href: "https://www.ieee.org" }],
    };
    expect(() => validateNavigation(ok, { throwOnError: true })).not.toThrow();
  });
});

describe("resolveNavigationGroups — feature gating", () => {
  it("keeps everything when features are enabled", () => {
    const groups = resolveNavigationGroups(navigationConfig, {
      enableBlog: true,
      enableGallery: true,
    });
    const updates = groups.find((g) => g.label === "Updates");
    expect(updates?.items?.map((i) => i.href)).toEqual(["/blog", "/gallery"]);
  });

  it("hides the Blog item when enableBlog is false", () => {
    const groups = resolveNavigationGroups(navigationConfig, { enableBlog: false });
    const updates = groups.find((g) => g.label === "Updates");
    expect(updates?.items?.map((i) => i.href)).toEqual(["/gallery"]);
  });

  it("hides the Gallery item when enableGallery is false", () => {
    const groups = resolveNavigationGroups(navigationConfig, { enableGallery: false });
    const updates = groups.find((g) => g.label === "Updates");
    expect(updates?.items?.map((i) => i.href)).toEqual(["/blog"]);
  });

  it("drops the whole group when both of its items are gated off", () => {
    const groups = resolveNavigationGroups(navigationConfig, {
      enableBlog: false,
      enableGallery: false,
    });
    expect(groups.some((g) => g.label === "Updates")).toBe(false);
    expect(groups).toHaveLength(5);
  });

  it("keeps ungated groups untouched", () => {
    const groups = resolveNavigationGroups(navigationConfig, {});
    expect(groups).toHaveLength(6);
  });
});

describe("route registry", () => {
  it("reduces hrefs to pathnames", () => {
    expect(toPathname("/events?filter=upcoming")).toBe("/events");
    expect(toPathname("/blog/hello-world#top")).toBe("/blog/hello-world");
    expect(toPathname("/about/")).toBe("/about");
    expect(toPathname("/")).toBe("/");
  });

  it("knows static and dynamic routes", () => {
    expect(isKnownRoute("/events")).toBe(true);
    expect(isKnownRoute("/events/my-event")).toBe(true);
    expect(isKnownRoute("/nope")).toBe(false);
    expect(isKnownRoute("https://ieee.org")).toBe(true);
  });
});
