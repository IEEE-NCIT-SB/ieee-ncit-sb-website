/**
 * Runtime theme CSS builder.
 * ------------------------------------------------------------------
 * Turns a resolved site into the `:root{…}` override block that
 * `<TenantTheme />` injects as the first child of `<body>`.
 *
 * Returns `null` when the resolved palette equals the IEEE defaults, so no
 * `<style>` is emitted and the static `styles/tokens/colors.css` tokens apply
 * verbatim — this is the invariant that keeps today's output byte-identical.
 */

import { buildPaletteVars, isIeeeDefaultPalette } from "./color";
import type { ResolvedSite } from "./types";

/**
 * Build the tenant theme override, or `null` when no override is needed.
 * The default check compares **normalised hex**, not env presence (design risk R1).
 */
export function buildTenantThemeCss(site: ResolvedSite): string | null {
  if (site.isDefaultPalette || isIeeeDefaultPalette(site.branding.palette)) {
    return null;
  }

  const vars = buildPaletteVars(site.branding.palette);
  const body = Object.entries(vars)
    .map(([name, value]) => `${name}:${value};`)
    .join("");

  return `:root{${body}}`;
}
