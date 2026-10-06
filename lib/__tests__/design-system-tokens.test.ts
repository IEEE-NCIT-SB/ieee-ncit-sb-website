import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

function readProjectFile(relativePath: string) {
  return readFileSync(path.join(projectRoot, relativePath), "utf8");
}

function getToken(stylesheet: string, token: string) {
  const declaration = stylesheet.match(new RegExp(`${token}:\\s*([^;]+);`));
  expect(declaration, `expected ${token} to be declared`).not.toBeNull();
  return declaration![1].trim();
}

describe("site design-token contract", () => {
  const colors = readProjectFile("styles/tokens/colors.css");
  const type = readProjectFile("styles/tokens/type.css");
  const tailwind = readProjectFile("app/globals.css");

  it("uses the four IEEE site palette roles as its base colors", () => {
    expect(getToken(colors, "--ieee-blue")).toBe("#00629b");
    expect(getToken(colors, "--ieee-navy")).toBe("#002855");
    expect(getToken(colors, "--ieee-cyan")).toBe("#00b5e2");
    expect(getToken(colors, "--color-bg-body")).toBe("#ffffff");

    expect(getToken(colors, "--site-canvas")).toBe("var(--color-bg-surface)");
    expect(getToken(colors, "--site-ink")).toBe("var(--ieee-navy)");
    expect(getToken(colors, "--site-brand")).toBe("var(--ieee-blue)");
    expect(getToken(colors, "--site-accent")).toBe("var(--ieee-cyan)");
  });

  it("keeps Figtree for body copy and Montserrat for headings", () => {
    expect(getToken(type, "--font-body")).toContain('"Figtree"');
    expect(getToken(type, "--font-heading")).toContain('"Montserrat"');
    expect(getToken(tailwind, "--font-sans")).toBe("var(--font-body)");
    expect(getToken(tailwind, "--font-display")).toBe("var(--font-heading)");
  });

  it("keeps body text readable and scales homepage headings by the golden ratio", () => {
    expect(getToken(type, "--type-base")).toBe("1.0625rem");
    expect(getToken(type, "--type-xs")).toBe("0.9375rem");
    expect(getToken(type, "--type-ratio")).toBe("1.618");
    expect(getToken(type, "--type-heading")).toBe("calc(var(--type-base) * var(--type-ratio))");
    expect(getToken(type, "--type-display")).toBe("calc(var(--type-heading) * var(--type-ratio))");
    expect(getToken(type, "--type-hero")).toContain("calc(var(--type-display) * var(--type-ratio))");
  });

  it("keeps unstyled paragraphs on the shared body scale", () => {
    expect(tailwind).toMatch(
      /@layer base\s*\{\s*p\s*\{\s*color:\s*inherit;\s*font-family:\s*inherit;\s*font-size:\s*inherit;\s*font-weight:\s*inherit;\s*line-height:\s*inherit;\s*\}\s*\}/,
    );
  });

  it("exposes the shared palette and type tokens through Tailwind 4", () => {
    expect(tailwind).toContain("@theme inline {");
    expect(getToken(tailwind, "--color-site-canvas")).toBe("var(--site-canvas)");
    expect(getToken(tailwind, "--color-site-brand")).toBe("var(--site-brand)");
    expect(getToken(tailwind, "--color-slate-600")).toBe("var(--site-muted)");
    expect(getToken(tailwind, "--color-stone-200")).toBe("var(--site-line)");
    expect(getToken(tailwind, "--color-red-600")).toBe("var(--status-danger-strong)");
    expect(getToken(tailwind, "--color-green-50")).toBe("var(--status-success-tint)");
    expect(getToken(tailwind, "--text-heading")).toBe("var(--type-heading)");
    expect(getToken(tailwind, "--text-section")).toBe("var(--type-section)");
    expect(getToken(tailwind, "--text-hero")).toBe("var(--type-hero)");
  });

  it("lets the dashboard use the same roles with CMS-specific neutral surfaces", () => {
    const dashboard = readProjectFile("styles/dashboard.css");

    expect(getToken(tailwind, "--color-dash-border")).toBe("var(--dash-border)");
    expect(getToken(dashboard, "--site-muted")).toBe("var(--dash-text-muted)");
    expect(getToken(dashboard, "--site-tint")).toBe("var(--dash-muted)");
  });
});
