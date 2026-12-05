export { clubConfig } from "./club.config";
export type { ClubConfig } from "./club.config";

/**
 * Tenant layer public surface. The dead `theme`/`ThemeConfig` re-exports
 * (from `config/theme.tokens.ts` / `config/theme.config.ts`) were removed in
 * public-readiness v1 — those files were unused and contradicted the design
 * system (Inter + `#009CA6` vs Figtree/Montserrat + cyan `#00B5E2`).
 *
 * `navigationConfig` is re-exported here once `config/navigation.config.ts`
 * lands (nav workstream); components should import it directly until then.
 */
export type {
  BrandRole,
  BrandPalette,
  TenantIdentity,
  TenantBranding,
  TenantStrings,
  ResolvedSite,
  TenantEnv,
} from "@/lib/tenant/types";
