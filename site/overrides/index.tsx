import type { SiteOverrides } from "@/lib/site-content/overrides";

/**
 * Fork-only component overrides (`site/overrides/index.tsx`).
 * ------------------------------------------------------------------
 * Keep empty in upstream so downstream forks (IEEE CS, IEEE WIE, etc.) can
 * swap shared layout blocks or register custom homepage section components
 * referenced by `{ "type": "custom", "id": "...", "component": "MyBlock" }`
 * in `site/content/home.json` without editing upstream `app/` or `components/`.
 *
 * Example:
 *   import { MyCustomHero } from "./my-custom-hero";
 *   export const siteOverrides: SiteOverrides = {
 *     HomeHero: MyCustomHero,
 *   };
 */
export const siteOverrides: SiteOverrides = {};
