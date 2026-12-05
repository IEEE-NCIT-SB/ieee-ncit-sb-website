/**
 * Colour utilities for the tenant theme — pure, dependency-free, unit-tested.
 * ------------------------------------------------------------------
 * All functions operate on `#RRGGBB` hex strings. Nothing here reads env or
 * config; `resolve.ts` decides the palette, this module only does the maths.
 */

import type { BrandPalette, Shade, ShadeKey } from "./types";

/** The ten shade steps, in ascending order. */
export const SHADES: readonly Shade[] = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];

/** IEEE default brand hexes (normalised, lowercase). */
export const IEEE_DEFAULT_PRIMARY = "#00629b";
export const IEEE_DEFAULT_NAVY = "#002855";
export const IEEE_DEFAULT_ACCENT = "#00b5e2";

/** Mix ratio table (design §1.1). Weight is toward the named endpoint. */
const SHADE_MIX: Record<Exclude<Shade, 500>, { other: string; weight: number }> = {
  50: { other: "#ffffff", weight: 0.92 },
  100: { other: "#ffffff", weight: 0.84 },
  200: { other: "#ffffff", weight: 0.68 },
  300: { other: "#ffffff", weight: 0.52 },
  400: { other: "#ffffff", weight: 0.3 },
  600: { other: "#000000", weight: 0.14 },
  700: { other: "#000000", weight: 0.28 },
  800: { other: "#000000", weight: 0.42 },
  900: { other: "#000000", weight: 0.56 },
};

/**
 * Normalise any `#rgb` / `#rrggbb` (with or without leading `#`) to lowercase
 * `#rrggbb`. Returns `null` for anything that is not a valid hex colour.
 */
export function normalizeHex(input: string): string | null {
  if (typeof input !== "string") return null;
  const value = input.trim();
  const six = value.match(/^#?([0-9a-fA-F]{6})$/);
  if (six) return `#${six[1].toLowerCase()}`;
  const three = value.match(/^#?([0-9a-fA-F]{3})$/);
  if (three) {
    const [r, g, b] = three[1].split("");
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return null;
}

function hexToRgb(hex: string): [number, number, number] {
  const normalised = normalizeHex(hex);
  if (!normalised) return [0, 0, 0];
  const int = parseInt(normalised.slice(1), 16);
  return [(int >> 16) & 0xff, (int >> 8) & 0xff, int & 0xff];
}

function clampByte(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => clampByte(n).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Linearly mix `a` toward `b`. `weight` is the proportion of `b`
 * (`0` ⇒ `a`, `1` ⇒ `b`). Inputs are normalised; unparseable inputs fall back
 * to the other operand (never throws).
 */
export function mixHex(a: string, b: string, weight: number): string {
  const na = normalizeHex(a);
  const nb = normalizeHex(b);
  if (!na && !nb) return typeof a === "string" ? a : "#000000";
  if (!na) return nb as string;
  if (!nb) return na;
  const w = Math.max(0, Math.min(1, weight));
  const [r1, g1, b1] = hexToRgb(na);
  const [r2, g2, b2] = hexToRgb(nb);
  return rgbToHex(
    r1 + (r2 - r1) * w,
    g1 + (g2 - g1) * w,
    b1 + (b2 - b1) * w,
  );
}

/**
 * Derive a full 50…900 shade scale from a base hex (design §1.1).
 * 500 is the base itself; 50–400 mix toward white, 600–900 toward black.
 */
export function deriveShadeScale(baseHex: string): Record<Shade, string> {
  const base = normalizeHex(baseHex) ?? "#000000";
  const scale = {} as Record<Shade, string>;
  for (const shade of SHADES) {
    if (shade === 500) {
      scale[500] = base;
    } else {
      const { other, weight } = SHADE_MIX[shade];
      scale[shade] = mixHex(base, other, weight);
    }
  }
  return scale;
}

/**
 * Build the CSS custom properties for a palette: `--ieee-blue`, `--ieee-navy`,
 * `--ieee-cyan` plus both shade scales. Per-shade env overrides win over the
 * derived values.
 */
export function buildPaletteVars(palette: BrandPalette): Record<string, string> {
  const blue = deriveShadeScale(palette.primary);
  const cyan = deriveShadeScale(palette.accent);
  const overrides = palette.shadeOverrides ?? {};

  const vars: Record<string, string> = {
    "--ieee-blue": normalizeHex(palette.primary) ?? palette.primary,
    "--ieee-navy": normalizeHex(palette.navy) ?? palette.navy,
    "--ieee-cyan": normalizeHex(palette.accent) ?? palette.accent,
  };

  for (const shade of SHADES) {
    const blueKey = `blue-${shade}` as ShadeKey;
    const cyanKey = `cyan-${shade}` as ShadeKey;
    const blueOverride = normalizeHex(overrides[blueKey] ?? "");
    const cyanOverride = normalizeHex(overrides[cyanKey] ?? "");
    vars[`--ieee-blue-${shade}`] = blueOverride ?? blue[shade];
    vars[`--ieee-cyan-${shade}`] = cyanOverride ?? cyan[shade];
  }

  return vars;
}

/**
 * True when a palette equals the IEEE defaults (normalised hex comparison) and
 * carries no shade overrides. Used to keep today's output byte-identical.
 */
export function isIeeeDefaultPalette(palette: BrandPalette): boolean {
  if (palette.shadeOverrides && Object.keys(palette.shadeOverrides).length > 0) {
    return false;
  }
  return (
    normalizeHex(palette.primary) === IEEE_DEFAULT_PRIMARY &&
    normalizeHex(palette.navy) === IEEE_DEFAULT_NAVY &&
    normalizeHex(palette.accent) === IEEE_DEFAULT_ACCENT
  );
}
