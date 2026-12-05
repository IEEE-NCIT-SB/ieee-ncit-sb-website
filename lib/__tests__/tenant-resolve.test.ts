import { describe, expect, it } from "vitest";
import { readTenantEnv, resolveSite } from "../tenant/resolve";
import { buildTenantThemeCss } from "../tenant/theme-style";

const envOf = (vars: Record<string, string>) =>
  readTenantEnv(vars as unknown as NodeJS.ProcessEnv);

describe("resolveSite — defaults", () => {
  const site = resolveSite(envOf({}));

  it("resolves to the IEEE NCIT defaults when nothing is configured", () => {
    expect(site.identity.name).toBe("IEEE NCIT Student Branch");
    expect(site.identity.shortName).toBe("IEEE NCIT");
    expect(site.identity.college.fullName).toBe("Nepal College of Information Technology");
    expect(site.identity.branch.code).toBe("STB98471");
    expect(site.strings.heroEyebrow).toBe("IEEE NCIT Student Branch");
    expect(site.strings.searchLabel).toBe("Search IEEE NCIT");
    expect(site.branding.palette.primary).toBe("#00629B");
    expect(site.branding.palette.navy).toBe("#002855");
    expect(site.branding.palette.accent).toBe("#00B5E2");
  });

  it("marks the default palette and emits no theme override", () => {
    expect(site.isDefaultPalette).toBe(true);
    expect(buildTenantThemeCss(site)).toBeNull();
  });

  it("exposes the IEEE corporate chrome", () => {
    expect(site.chrome.utility).toHaveLength(5);
    expect(site.chrome.corporate.length).toBeGreaterThan(0);
    expect(site.chrome.socials.length).toBeGreaterThan(0);
  });
});

describe("resolveSite — overrides", () => {
  it("applies env brand colours and emits a :root override", () => {
    const site = resolveSite(
      envOf({
        NEXT_PUBLIC_BRAND_PRIMARY: "#ff0000",
        NEXT_PUBLIC_BRAND_NAVY: "#111111",
        NEXT_PUBLIC_BRAND_ACCENT: "#00ff00",
      }),
    );
    expect(site.isDefaultPalette).toBe(false);
    const css = buildTenantThemeCss(site);
    expect(css).not.toBeNull();
    expect(css).toContain("--ieee-blue:#ff0000;");
    expect(css).toContain("--ieee-navy:#111111;");
    expect(css).toContain("--ieee-cyan:#00ff00;");
    expect(css).toContain("--ieee-blue-500:#ff0000;");
    expect(css).toContain("--ieee-cyan-900:");
    expect(css!.startsWith(":root{")).toBe(true);
  });

  it("treats a set-but-equal default as default (R1)", () => {
    const site = resolveSite(
      envOf({
        NEXT_PUBLIC_BRAND_PRIMARY: "#00629b",
        NEXT_PUBLIC_BRAND_NAVY: "#002855",
        NEXT_PUBLIC_BRAND_ACCENT: "#00b5e2",
      }),
    );
    expect(site.isDefaultPalette).toBe(true);
    expect(buildTenantThemeCss(site)).toBeNull();
  });

  it("lets identity env override the config", () => {
    const site = resolveSite(
      envOf({
        NEXT_PUBLIC_SITE_NAME: "IEEE XYZ Student Branch",
        NEXT_PUBLIC_SITE_SHORT_NAME: "IEEE XYZ",
      }),
    );
    expect(site.identity.name).toBe("IEEE XYZ Student Branch");
    expect(site.identity.shortName).toBe("IEEE XYZ");
  });

  it("honours per-shade env overrides", () => {
    const site = resolveSite(
      envOf({
        NEXT_PUBLIC_BRAND_PRIMARY: "#ff0000",
        NEXT_PUBLIC_BRAND_BLUE_500: "#123456",
      }),
    );
    const css = buildTenantThemeCss(site);
    expect(css).toContain("--ieee-blue-500:#123456;");
  });

  it("ignores unparseable brand values (falls back to defaults)", () => {
    const site = resolveSite(envOf({ NEXT_PUBLIC_BRAND_PRIMARY: "not-a-hex" }));
    // An invalid value is dropped by `clean`/normalise, so the palette stays default.
    expect(site.isDefaultPalette).toBe(true);
  });
});
