/**
 * Tenant types — the shared vocabulary of the multi-tenant rebrand layer.
 * ------------------------------------------------------------------
 * These are pure types (no runtime import) so they can be consumed from both
 * server and client modules. The resolver (`lib/tenant/resolve.ts`) merges the
 * `config/club.config.ts` defaults with `NEXT_PUBLIC_*` env overrides into a
 * `ResolvedSite`, which is the single source of tenant truth for components.
 */

/** The three forkable brand roles. `accent` maps to the IEEE cyan role. */
export type BrandRole = "primary" | "navy" | "accent";

/** Shade-override key shape: `blue-50`…`blue-900` / `cyan-50`…`cyan-900`. */
export type ShadeKey = `blue-${number}` | `cyan-${number}`;

/** The numeric steps of a derived shade scale. */
export type Shade = 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900;

/** The three brand hexes plus optional per-shade overrides. */
export type BrandPalette = {
  /** → `--ieee-blue` + the blue shade scale. IEEE default `#00629b`. */
  primary: string;
  /** → `--ieee-navy`. IEEE default `#002855`. */
  navy: string;
  /** → `--ieee-cyan` + the cyan shade scale. IEEE default `#00b5e2`. */
  accent: string;
  /** Optional explicit per-shade overrides (env `NEXT_PUBLIC_BRAND_{BLUE,CYAN}_{50..900}`). */
  shadeOverrides?: Partial<Record<ShadeKey, string>>;
};

/** Tenant identity — who the branch is and where it sits in IEEE. */
export type TenantIdentity = {
  name: string;
  shortName: string;
  slug: string;
  parentOrg: { name: string; fullName: string; url: string; logo: string };
  college: { name: string; fullName: string; url: string; location: string };
  branch: { code: string; region: string; section: string };
  contact: { email: string; phone: string; address: string };
  social: Record<string, string>;
};

/** Tenant branding — asset paths plus the resolved palette. */
export type TenantBranding = {
  logo: string;
  ieeeWordmark: string;
  favicon: string;
  ogImage: string;
  footerBackground: string;
  palette: BrandPalette;
};

/** Tenant copy — every user-facing string that must not be hardcoded. */
export type TenantStrings = {
  /** "IEEE Nepal College of Information Technology Student Branch" */
  branchTitle: string;
  /** "Student Branch" */
  branchTitleSuffix: string;
  /** "IEEE NCIT Student Branch" */
  heroEyebrow: string;
  /** "A student community at NCIT for learning, building, and sharing technology." */
  footerTagline: string;
  /** "Search IEEE NCIT" */
  searchLabel: string;
  /** "Organized by IEEE NCIT Student Branch" */
  organizerLine: string;
  /** "Balkumari, Lalitpur, Nepal" */
  locationLine: string;
  /** "NCIT Campus" */
  campusName: string;
  /** "Region 10 (Asia-Pacific) · Nepal Section" */
  affiliationLine: string;
};

/** IEEE corporate chrome links — IEEE-fixed, but centralized so forks can override. */
export type ChromeLink = { label: string; href: string };
export type ChromeSocial = { label: string; href: string; icon: string };

/** The fully resolved site — what components read. */
export type ResolvedSite = {
  identity: TenantIdentity;
  branding: TenantBranding;
  strings: TenantStrings;
  seo: { title: string; description: string; keywords: string[]; ogImage: string };
  features: Record<string, boolean>;
  auth: { allowedDomains: string[]; enableGuestRegistration: boolean };
  /** IEEE-fixed corporate chrome (utility bar, corporate footer, IEEE socials). */
  chrome: {
    utility: ChromeLink[];
    corporate: ChromeLink[];
    socials: ChromeSocial[];
  };
  /** true ⇒ the resolved palette equals the IEEE defaults ⇒ emit no theme override. */
  isDefaultPalette: boolean;
};

/** Raw env surface read by `readTenantEnv()`. */
export type TenantEnv = {
  siteName?: string;
  siteShortName?: string;
  siteSlug?: string;

  parentOrgName?: string;
  parentOrgFullName?: string;
  parentOrgUrl?: string;
  parentOrgLogo?: string;

  collegeName?: string;
  collegeFullName?: string;
  collegeUrl?: string;
  collegeLocation?: string;

  branchCode?: string;
  branchRegion?: string;
  branchSection?: string;

  contactEmail?: string;
  contactPhone?: string;
  contactAddress?: string;

  logo?: string;
  ieeeWordmark?: string;
  favicon?: string;
  ogImage?: string;
  footerBackground?: string;

  brandPrimary?: string;
  brandNavy?: string;
  brandAccent?: string;
  shadeOverrides?: Partial<Record<ShadeKey, string>>;

  strings?: Partial<TenantStrings>;
};
