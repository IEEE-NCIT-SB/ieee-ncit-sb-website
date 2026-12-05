/**
 * Tenant resolver — env ⊕ `club.config.ts` → `ResolvedSite`.
 * ------------------------------------------------------------------
 * Pure and isomorphic: it reads `process.env.NEXT_PUBLIC_*` (statically so
 * Next can inline them into the client bundle) and the `clubConfig` defaults.
 * There is deliberately **no** `server-only` import — `resolveSite()` must be
 * callable from both server and client components.
 *
 * Precedence: env > clubConfig. When nothing is set the resolved site equals
 * the IEEE NCIT defaults, so `isDefaultPalette` stays true and no theme override
 * is emitted.
 */

import { clubConfig, type ClubConfig } from "@/config/club.config";
import { isIeeeDefaultPalette, normalizeHex } from "./color";
import type {
  BrandPalette,
  ResolvedSite,
  ShadeKey,
  TenantBranding,
  TenantEnv,
  TenantIdentity,
  TenantStrings,
} from "./types";

/** Fallback strings if a fork removes the `strings` block from config. */
const DEFAULT_STRINGS: TenantStrings = {
  branchTitle: "IEEE Nepal College of Information Technology Student Branch",
  branchTitleSuffix: "Student Branch",
  heroEyebrow: "IEEE NCIT Student Branch",
  footerTagline:
    "A student community at NCIT for learning, building, and sharing technology.",
  searchLabel: "Search IEEE NCIT",
  organizerLine: "Organized by IEEE NCIT Student Branch",
  locationLine: "Balkumari, Lalitpur, Nepal",
  campusName: "NCIT Campus",
  affiliationLine: "Region 10 (Asia-Pacific) · Nepal Section",
};

const FALLBACK_NAVY = "#002855";
const FALLBACK_FOOTER_BACKGROUND = "/images/ieee/footer-bkg.png";

function clean(value: string | undefined): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

/**
 * Collect the public env surface. Written as literal `process.env.NEXT_PUBLIC_*`
 * member expressions so Next.js inlines them at build time in client bundles.
 */
function collectPublicEnv(): Record<string, string | undefined> {
  return {
    NEXT_PUBLIC_SITE_NAME: process.env.NEXT_PUBLIC_SITE_NAME,
    NEXT_PUBLIC_SITE_SHORT_NAME: process.env.NEXT_PUBLIC_SITE_SHORT_NAME,
    NEXT_PUBLIC_SITE_SLUG: process.env.NEXT_PUBLIC_SITE_SLUG,

    NEXT_PUBLIC_PARENT_ORG_NAME: process.env.NEXT_PUBLIC_PARENT_ORG_NAME,
    NEXT_PUBLIC_PARENT_ORG_FULL_NAME: process.env.NEXT_PUBLIC_PARENT_ORG_FULL_NAME,
    NEXT_PUBLIC_PARENT_ORG_URL: process.env.NEXT_PUBLIC_PARENT_ORG_URL,
    NEXT_PUBLIC_PARENT_ORG_LOGO: process.env.NEXT_PUBLIC_PARENT_ORG_LOGO,

    NEXT_PUBLIC_COLLEGE_NAME: process.env.NEXT_PUBLIC_COLLEGE_NAME,
    NEXT_PUBLIC_COLLEGE_FULL_NAME: process.env.NEXT_PUBLIC_COLLEGE_FULL_NAME,
    NEXT_PUBLIC_COLLEGE_URL: process.env.NEXT_PUBLIC_COLLEGE_URL,
    NEXT_PUBLIC_COLLEGE_LOCATION: process.env.NEXT_PUBLIC_COLLEGE_LOCATION,

    NEXT_PUBLIC_BRANCH_CODE: process.env.NEXT_PUBLIC_BRANCH_CODE,
    NEXT_PUBLIC_BRANCH_REGION: process.env.NEXT_PUBLIC_BRANCH_REGION,
    NEXT_PUBLIC_BRANCH_SECTION: process.env.NEXT_PUBLIC_BRANCH_SECTION,

    NEXT_PUBLIC_CONTACT_EMAIL: process.env.NEXT_PUBLIC_CONTACT_EMAIL,
    NEXT_PUBLIC_CONTACT_PHONE: process.env.NEXT_PUBLIC_CONTACT_PHONE,
    NEXT_PUBLIC_CONTACT_ADDRESS: process.env.NEXT_PUBLIC_CONTACT_ADDRESS,

    NEXT_PUBLIC_BRAND_PRIMARY: process.env.NEXT_PUBLIC_BRAND_PRIMARY,
    NEXT_PUBLIC_BRAND_NAVY: process.env.NEXT_PUBLIC_BRAND_NAVY,
    NEXT_PUBLIC_BRAND_ACCENT: process.env.NEXT_PUBLIC_BRAND_ACCENT,

    NEXT_PUBLIC_BRAND_LOGO: process.env.NEXT_PUBLIC_BRAND_LOGO,
    NEXT_PUBLIC_BRAND_IEEE_WORDMARK: process.env.NEXT_PUBLIC_BRAND_IEEE_WORDMARK,
    NEXT_PUBLIC_BRAND_FAVICON: process.env.NEXT_PUBLIC_BRAND_FAVICON,
    NEXT_PUBLIC_BRAND_OG_IMAGE: process.env.NEXT_PUBLIC_BRAND_OG_IMAGE,
    NEXT_PUBLIC_BRAND_FOOTER_BACKGROUND: process.env.NEXT_PUBLIC_BRAND_FOOTER_BACKGROUND,

    NEXT_PUBLIC_BRAND_BLUE_50: process.env.NEXT_PUBLIC_BRAND_BLUE_50,
    NEXT_PUBLIC_BRAND_BLUE_100: process.env.NEXT_PUBLIC_BRAND_BLUE_100,
    NEXT_PUBLIC_BRAND_BLUE_200: process.env.NEXT_PUBLIC_BRAND_BLUE_200,
    NEXT_PUBLIC_BRAND_BLUE_300: process.env.NEXT_PUBLIC_BRAND_BLUE_300,
    NEXT_PUBLIC_BRAND_BLUE_400: process.env.NEXT_PUBLIC_BRAND_BLUE_400,
    NEXT_PUBLIC_BRAND_BLUE_500: process.env.NEXT_PUBLIC_BRAND_BLUE_500,
    NEXT_PUBLIC_BRAND_BLUE_600: process.env.NEXT_PUBLIC_BRAND_BLUE_600,
    NEXT_PUBLIC_BRAND_BLUE_700: process.env.NEXT_PUBLIC_BRAND_BLUE_700,
    NEXT_PUBLIC_BRAND_BLUE_800: process.env.NEXT_PUBLIC_BRAND_BLUE_800,
    NEXT_PUBLIC_BRAND_BLUE_900: process.env.NEXT_PUBLIC_BRAND_BLUE_900,

    NEXT_PUBLIC_BRAND_CYAN_50: process.env.NEXT_PUBLIC_BRAND_CYAN_50,
    NEXT_PUBLIC_BRAND_CYAN_100: process.env.NEXT_PUBLIC_BRAND_CYAN_100,
    NEXT_PUBLIC_BRAND_CYAN_200: process.env.NEXT_PUBLIC_BRAND_CYAN_200,
    NEXT_PUBLIC_BRAND_CYAN_300: process.env.NEXT_PUBLIC_BRAND_CYAN_300,
    NEXT_PUBLIC_BRAND_CYAN_400: process.env.NEXT_PUBLIC_BRAND_CYAN_400,
    NEXT_PUBLIC_BRAND_CYAN_500: process.env.NEXT_PUBLIC_BRAND_CYAN_500,
    NEXT_PUBLIC_BRAND_CYAN_600: process.env.NEXT_PUBLIC_BRAND_CYAN_600,
    NEXT_PUBLIC_BRAND_CYAN_700: process.env.NEXT_PUBLIC_BRAND_CYAN_700,
    NEXT_PUBLIC_BRAND_CYAN_800: process.env.NEXT_PUBLIC_BRAND_CYAN_800,
    NEXT_PUBLIC_BRAND_CYAN_900: process.env.NEXT_PUBLIC_BRAND_CYAN_900,
  };
}

const SHADE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900] as const;

function collectShadeOverrides(
  source: Record<string, string | undefined>,
): Partial<Record<ShadeKey, string>> {
  const overrides: Partial<Record<ShadeKey, string>> = {};
  for (const shade of SHADE_STEPS) {
    const blue = normalizeHex(source[`NEXT_PUBLIC_BRAND_BLUE_${shade}`] ?? "");
    if (blue) overrides[`blue-${shade}` as ShadeKey] = blue;
    const cyan = normalizeHex(source[`NEXT_PUBLIC_BRAND_CYAN_${shade}`] ?? "");
    if (cyan) overrides[`cyan-${shade}` as ShadeKey] = cyan;
  }
  return overrides;
}

/** Map a raw env bag into the typed `TenantEnv` surface. */
function mapPublicEnv(source: Record<string, string | undefined>): TenantEnv {
  return {
    siteName: clean(source.NEXT_PUBLIC_SITE_NAME),
    siteShortName: clean(source.NEXT_PUBLIC_SITE_SHORT_NAME),
    siteSlug: clean(source.NEXT_PUBLIC_SITE_SLUG),

    parentOrgName: clean(source.NEXT_PUBLIC_PARENT_ORG_NAME),
    parentOrgFullName: clean(source.NEXT_PUBLIC_PARENT_ORG_FULL_NAME),
    parentOrgUrl: clean(source.NEXT_PUBLIC_PARENT_ORG_URL),
    parentOrgLogo: clean(source.NEXT_PUBLIC_PARENT_ORG_LOGO),

    collegeName: clean(source.NEXT_PUBLIC_COLLEGE_NAME),
    collegeFullName: clean(source.NEXT_PUBLIC_COLLEGE_FULL_NAME),
    collegeUrl: clean(source.NEXT_PUBLIC_COLLEGE_URL),
    collegeLocation: clean(source.NEXT_PUBLIC_COLLEGE_LOCATION),

    branchCode: clean(source.NEXT_PUBLIC_BRANCH_CODE),
    branchRegion: clean(source.NEXT_PUBLIC_BRANCH_REGION),
    branchSection: clean(source.NEXT_PUBLIC_BRANCH_SECTION),

    contactEmail: clean(source.NEXT_PUBLIC_CONTACT_EMAIL),
    contactPhone: clean(source.NEXT_PUBLIC_CONTACT_PHONE),
    contactAddress: clean(source.NEXT_PUBLIC_CONTACT_ADDRESS),

    logo: clean(source.NEXT_PUBLIC_BRAND_LOGO),
    ieeeWordmark: clean(source.NEXT_PUBLIC_BRAND_IEEE_WORDMARK),
    favicon: clean(source.NEXT_PUBLIC_BRAND_FAVICON),
    ogImage: clean(source.NEXT_PUBLIC_BRAND_OG_IMAGE),
    footerBackground: clean(source.NEXT_PUBLIC_BRAND_FOOTER_BACKGROUND),

    brandPrimary: clean(source.NEXT_PUBLIC_BRAND_PRIMARY),
    brandNavy: clean(source.NEXT_PUBLIC_BRAND_NAVY),
    brandAccent: clean(source.NEXT_PUBLIC_BRAND_ACCENT),
    shadeOverrides: collectShadeOverrides(source),
  };
}

/** Read the tenant env. Pass an explicit `env` bag in tests; otherwise `process.env`. */
export function readTenantEnv(env?: NodeJS.ProcessEnv): TenantEnv {
  return mapPublicEnv(env ?? collectPublicEnv());
}

/**
 * Resolve the brand palette from env ⊕ config, and report whether it equals the
 * IEEE defaults (normalised-hex comparison — not env presence; design risk R1).
 */
export function resolveBrand(
  env: TenantEnv,
  base: ClubConfig["branding"] = clubConfig.branding,
): { palette: BrandPalette; isDefault: boolean } {
  const baseNavy = base.navyColor ?? FALLBACK_NAVY;
  const palette: BrandPalette = {
    primary: normalizeHex(env.brandPrimary ?? "") ?? base.primaryColor,
    navy: normalizeHex(env.brandNavy ?? "") ?? baseNavy,
    accent: normalizeHex(env.brandAccent ?? "") ?? base.secondaryColor,
    shadeOverrides:
      env.shadeOverrides && Object.keys(env.shadeOverrides).length > 0
        ? env.shadeOverrides
        : undefined,
  };
  return { palette, isDefault: isIeeeDefaultPalette(palette) };
}

function resolveIdentity(env: TenantEnv): TenantIdentity {
  const cfg = clubConfig;
  return {
    name: env.siteName ?? cfg.name,
    shortName: env.siteShortName ?? cfg.shortName,
    slug: env.siteSlug ?? cfg.slug,
    parentOrg: {
      name: env.parentOrgName ?? cfg.parentOrg.name,
      fullName: env.parentOrgFullName ?? cfg.parentOrg.fullName,
      url: env.parentOrgUrl ?? cfg.parentOrg.url,
      logo: env.parentOrgLogo ?? cfg.parentOrg.logo,
    },
    college: {
      name: env.collegeName ?? cfg.college.name,
      fullName: env.collegeFullName ?? cfg.college.fullName,
      url: env.collegeUrl ?? cfg.college.url,
      location: env.collegeLocation ?? cfg.college.location,
    },
    branch: {
      code: env.branchCode ?? cfg.branch.code,
      region: env.branchRegion ?? cfg.branch.region,
      section: env.branchSection ?? cfg.branch.section,
    },
    contact: {
      email: env.contactEmail ?? cfg.contact.email,
      phone: env.contactPhone ?? cfg.contact.phone,
      address: env.contactAddress ?? cfg.contact.address,
    },
    social: { ...cfg.social },
  };
}

function resolveStrings(env: TenantEnv): TenantStrings {
  return {
    ...DEFAULT_STRINGS,
    ...clubConfig.strings,
    ...(env.strings ?? {}),
  };
}

function resolveBranding(env: TenantEnv, palette: BrandPalette): TenantBranding {
  const cfg = clubConfig.branding;
  return {
    logo: env.logo ?? cfg.logo,
    ieeeWordmark: env.ieeeWordmark ?? cfg.ieeeWordmark,
    favicon: env.favicon ?? cfg.favicon,
    ogImage: env.ogImage ?? clubConfig.seo.ogImage,
    footerBackground: env.footerBackground ?? cfg.footerBackground ?? FALLBACK_FOOTER_BACKGROUND,
    palette,
  };
}

function resolveChrome(): ResolvedSite["chrome"] {
  const chrome = clubConfig.ieeeChrome;
  return {
    utility: chrome.utility.map((link) => ({ label: link.label, href: link.href })),
    corporate: chrome.corporate.map((link) => ({ label: link.label, href: link.href })),
    socials: chrome.socials.map((social) => ({
      label: social.label,
      href: social.href,
      icon: social.icon,
    })),
  };
}

/**
 * Resolve the full site. With no argument it reads `process.env`; with no env
 * configured the result equals the IEEE NCIT defaults (`isDefaultPalette: true`).
 */
export function resolveSite(env?: TenantEnv): ResolvedSite {
  const tenantEnv = env ?? readTenantEnv();
  const { palette, isDefault } = resolveBrand(tenantEnv);
  const identity = resolveIdentity(tenantEnv);

  return {
    identity,
    branding: resolveBranding(tenantEnv, palette),
    strings: resolveStrings(tenantEnv),
    seo: {
      title: clubConfig.seo.title,
      description: clubConfig.seo.description,
      keywords: [...clubConfig.seo.keywords],
      ogImage: clubConfig.seo.ogImage,
    },
    features: { ...clubConfig.features },
    auth: {
      allowedDomains: [...clubConfig.auth.allowedDomains],
      enableGuestRegistration: clubConfig.auth.enableGuestRegistration,
    },
    chrome: resolveChrome(),
    isDefaultPalette: isDefault,
  };
}
