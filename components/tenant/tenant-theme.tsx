/**
 * TenantTheme — SSR runtime theme injector.
 * ------------------------------------------------------------------
 * A **server** component that resolves the tenant palette and, only when it
 * differs from the IEEE defaults, renders a `<style id="tenant-theme">` block
 * with `:root{…}` custom-property overrides.
 *
 * Source-order contract (design risk R2): it must be rendered as the **first
 * child of `<body>`**, after the head stylesheets imported by `app/globals.css`
 * (`styles/tokens/colors.css`), so the injected `:root` block wins the cascade.
 * `styles/tokens/colors.css` is never edited — when the palette is default this
 * component renders `null` and the static tokens apply verbatim.
 */

import { resolveSite } from "@/lib/tenant/resolve";
import { buildTenantThemeCss } from "@/lib/tenant/theme-style";

export function TenantTheme() {
  const site = resolveSite();
  const css = buildTenantThemeCss(site);

  if (!css) return null;

  return (
    <style
      id="tenant-theme"
      // The value is a self-contained `:root{…}` block built from validated hex
      // values (see lib/tenant/color.ts) — no user-controlled markup.
      dangerouslySetInnerHTML={{ __html: css }}
    />
  );
}
