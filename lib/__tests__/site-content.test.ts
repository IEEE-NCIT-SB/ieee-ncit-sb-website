import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  getAboutContent,
  getMembershipContent,
  validateAllSiteContent,
} from "@/lib/site-content";
import {
  aboutContentSchema,
  homeContentSchema,
  membershipContentSchema,
  siteConfigSchema,
} from "@/lib/site-content/schemas";
import { readTenantEnv, resolveSite } from "@/lib/tenant/resolve";

function readPresetJson(preset: "ieee-cs" | "ieee-wie", file: string) {
  const fullPath = join(process.cwd(), "docs", "presets", preset, file);
  return JSON.parse(readFileSync(fullPath, "utf8")) as unknown;
}

describe("site/ manifests", () => {
  it("validates site/site.json and all site/content/*.json files", () => {
    const validated = validateAllSiteContent();
    expect(validated.site.slug).toBe("ieee-ncit");
    expect(validated.home.sections.length).toBeGreaterThanOrEqual(5);
    expect(validated.about.objectives.length).toBeGreaterThan(0);
    expect(validated.membership.faqSection.items.length).toBeGreaterThan(0);
    expect(validated.achievements.records).toEqual([]);
    expect(validated.pages.search.suggestions.length).toBeGreaterThan(0);
  });

  it("interpolates site identity tokens dynamically", () => {
    const customSite = resolveSite(
      readTenantEnv({
        NEXT_PUBLIC_SITE_NAME: "IEEE CS NCIT",
        NEXT_PUBLIC_SITE_SHORT_NAME: "IEEE CS",
        NEXT_PUBLIC_COLLEGE_NAME: "NCIT",
        NEXT_PUBLIC_BRANCH_CODE: "SBC98471",
      } as unknown as NodeJS.ProcessEnv),
    );

    const about = getAboutContent(customSite);
    const membership = getMembershipContent(customSite);

    expect(about.intro.eyebrow).toBe("IEEE CS NCIT");
    expect(about.cta.title).toContain("IEEE CS");
    expect(membership.intro.eyebrow).toContain("SBC98471");
  });

  it("accepts reordered sections, cards_grid, highlight_band, and custom blocks", () => {
    const parsed = homeContentSchema.parse({
      sections: [
        {
          id: "banner-1",
          type: "highlight_band",
          title: "Spring Recruitment",
          body: "Join our technical committees.",
          tone: "tint",
          primaryCta: { label: "Apply", href: "/contact" },
        },
        {
          id: "tracks",
          type: "cards_grid",
          title: "Tracks",
          columns: 2,
          tone: "canvas",
          items: [
            { icon: "code", title: "Software", description: "Build tools." },
            { icon: "cpu", title: "Hardware", description: "Embedded systems." },
          ],
        },
        {
          id: "custom-widget",
          type: "custom",
          component: "CustomSponsorStrip",
          props: { year: 2026 },
        },
        {
          id: "hero",
          type: "hero",
        },
      ],
    });

    expect(parsed.sections).toHaveLength(4);
    expect(parsed.sections[2]?.type).toBe("custom");
  });
});

describe("chapter starter presets", () => {
  it.each(["ieee-cs", "ieee-wie"] as const)(
    "validates %s preset files against Zod schemas",
    (preset) => {
      const site = siteConfigSchema.parse(readPresetJson(preset, "site.json"));
      const home = homeContentSchema.parse(readPresetJson(preset, "home.json"));
      const about = aboutContentSchema.parse(readPresetJson(preset, "about.json"));
      const membership = membershipContentSchema.parse(readPresetJson(preset, "membership.json"));

      expect(site.slug).toContain(preset);
      expect(home.sections.some((s) => s.type === "cards_grid")).toBe(true);
      expect(about.pillarsSection.items.length).toBeGreaterThanOrEqual(3);
      expect(membership.stepsSection.items.length).toBeGreaterThanOrEqual(3);
    },
  );
});
