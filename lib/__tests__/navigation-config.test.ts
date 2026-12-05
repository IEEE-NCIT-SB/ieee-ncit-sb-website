import { describe, expect, it } from "vitest";
import {
  navigationConfig,
  navGroupId,
  resolveNavigationGroups,
  validateNavigation,
  type NavConfig,
} from "../../config/navigation.config";
import { isKnownRoute, toPathname } from "../nav/route-registry";

describe("navigationConfig — five-group hierarchy", () => {
  it("has exactly the five binding groups in order", () => {
    expect(navigationConfig.groups.map((g) => g.label)).toEqual([
      "Events",
      "Get involved",
      "Projects & updates",
      "Our branch",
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

  it("renders Contact as a plain link and the rest as dropdowns", () => {
    const contact = navigationConfig.groups.find((g) => g.label === "Contact");
    expect(contact?.href).toBe("/contact");
    expect(contact?.items).toBeUndefined();

    const dropdownGroups = navigationConfig.groups.filter((g) => g.items);
    expect(dropdownGroups).toHaveLength(4);
  });

  it("maps the fixed IA items", () => {
    const byLabel = Object.fromEntries(
      navigationConfig.groups.map((g) => [g.label, g.items?.map((i) => i.href) ?? g.href]),
    );
    expect(byLabel.Events).toEqual([
      "/events",
      "/events?filter=upcoming",
      "/events?filter=completed",
    ]);
    expect(byLabel["Get involved"]).toEqual(["/membership", "/contact"]);
    expect(byLabel["Projects & updates"]).toEqual(["/blog", "/gallery"]);
    expect(byLabel["Our branch"]).toEqual(["/about", "/team", "/achievements"]);
    expect(byLabel.Contact).toBe("/contact");
  });

  it("derives unique, stable aria-controls ids", () => {
    const ids = navigationConfig.groups
      .filter((g) => g.items)
      .map((g) => navGroupId(g.label));
    expect(new Set(ids).size).toBe(ids.length);
    expect(navGroupId("Projects & updates")).toBe("nav-group-projects-updates");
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
    const projects = groups.find((g) => g.label === "Projects & updates");
    expect(projects?.items?.map((i) => i.href)).toEqual(["/blog", "/gallery"]);
  });

  it("hides the Blog item when enableBlog is false", () => {
    const groups = resolveNavigationGroups(navigationConfig, { enableBlog: false });
    const projects = groups.find((g) => g.label === "Projects & updates");
    expect(projects?.items?.map((i) => i.href)).toEqual(["/gallery"]);
  });

  it("hides the Gallery item when enableGallery is false", () => {
    const groups = resolveNavigationGroups(navigationConfig, { enableGallery: false });
    const projects = groups.find((g) => g.label === "Projects & updates");
    expect(projects?.items?.map((i) => i.href)).toEqual(["/blog"]);
  });

  it("drops the whole group when both of its items are gated off", () => {
    const groups = resolveNavigationGroups(navigationConfig, {
      enableBlog: false,
      enableGallery: false,
    });
    expect(groups.some((g) => g.label === "Projects & updates")).toBe(false);
    expect(groups).toHaveLength(4);
  });

  it("keeps ungated groups untouched", () => {
    const groups = resolveNavigationGroups(navigationConfig, {});
    expect(groups).toHaveLength(5);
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
