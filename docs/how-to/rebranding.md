# Rebranding this site for another IEEE society

This site is a **forkable, multi-tenant base**: one build artifact can be themed
per deployment. A second IEEE student society rebrands by editing **one config
file plus environment variables** — no shared component needs to change.

> **Rule:** config/env is the only source of truth. Components never hardcode a
> tenant value. When nothing is configured the output is byte-identical to the
> IEEE NCIT defaults.

---

## 1. What you change (checklist)

### 1a. `config/club.config.ts` — the defaults

| Key | What it controls |
|-----|------------------|
| `name`, `shortName`, `slug` | Site name, short name, URL slug |
| `parentOrg` | Parent organisation (IEEE) name/URL/logo |
| `college` | Host institution name/fullName/URL/location |
| `branch` | Branch `code`, `region`, `section` |
| `contact` | Public `email`, `phone`, `address` |
| `social` | Per-network profile URLs (empty string hides a network) |
| `branding.primaryColor` | Brand primary hex → `--ieee-blue` + blue scale |
| `branding.navyColor` | Brand navy hex → `--ieee-navy` |
| `branding.secondaryColor` | Brand accent hex (the cyan role) → `--ieee-cyan` + cyan scale |
| `branding.accentColor` | Heritage gold → `--ieee-gold` (rare accents; not one of the three fork hexes) |
| `branding.logo` / `ieeeWordmark` / `favicon` | Brand asset paths |
| `branding.footerBackground` | Footer background image path |
| `strings` | All tenant copy (see `TenantStrings`) |
| `features` | Feature toggles (blog, gallery, registration, contact form, …) |
| `auth.allowedDomains` | Email domains allowed to sign in |
| `seo` | Title, description, keywords, OG image |
| `ieeeChrome` | IEEE-fixed corporate chrome (utility bar, corporate footer, socials) |
| `navigation` | Default nav (overridden by CMS menus once seeded) |

`strings` keys (type `TenantStrings`):

| Key | Example default |
|-----|-----------------|
| `branchTitle` | `IEEE Nepal College of Information Technology Student Branch` |
| `branchTitleSuffix` | `Student Branch` |
| `heroEyebrow` | `IEEE NCIT Student Branch` |
| `footerTagline` | `A student community at NCIT for learning, building, and sharing technology.` |
| `searchLabel` | `Search IEEE NCIT` |
| `organizerLine` | `Organized by IEEE NCIT Student Branch` |
| `locationLine` | `Balkumari, Lalitpur, Nepal` |
| `campusName` | `NCIT Campus` |
| `affiliationLine` | `Region 10 (Asia-Pacific) · Nepal Section` |

### 1b. Environment variables — per-deployment overrides (env > config)

Set these in `.env` (see `.env.example`). Unset keys fall back to `club.config.ts`.

**Identity (`NEXT_PUBLIC_SITE_*`)**

| Variable | Maps to |
|----------|---------|
| `NEXT_PUBLIC_SITE_NAME` | `identity.name` |
| `NEXT_PUBLIC_SITE_SHORT_NAME` | `identity.shortName` |
| `NEXT_PUBLIC_SITE_SLUG` | `identity.slug` |

**Identity overrides**

| Variable | Maps to |
|----------|---------|
| `NEXT_PUBLIC_PARENT_ORG_NAME` / `_FULL_NAME` / `_URL` / `_LOGO` | `identity.parentOrg.*` |
| `NEXT_PUBLIC_COLLEGE_NAME` / `_FULL_NAME` / `_URL` / `_LOCATION` | `identity.college.*` |
| `NEXT_PUBLIC_BRANCH_CODE` / `_REGION` / `_SECTION` | `identity.branch.*` |
| `NEXT_PUBLIC_CONTACT_EMAIL` / `_PHONE` / `_ADDRESS` | `identity.contact.*` |

**Brand colours (`NEXT_PUBLIC_BRAND_*`)**

| Variable | Maps to |
|----------|---------|
| `NEXT_PUBLIC_BRAND_PRIMARY` | `palette.primary` → `--ieee-blue` + blue scale |
| `NEXT_PUBLIC_BRAND_NAVY` | `palette.navy` → `--ieee-navy` |
| `NEXT_PUBLIC_BRAND_ACCENT` | `palette.accent` → `--ieee-cyan` + cyan scale |
| `NEXT_PUBLIC_BRAND_LOGO` / `_IEEE_WORDMARK` / `_FAVICON` / `_OG_IMAGE` / `_FOOTER_BACKGROUND` | Brand asset paths |
| `NEXT_PUBLIC_BRAND_BLUE_50..900` | Optional explicit blue shade overrides |
| `NEXT_PUBLIC_BRAND_CYAN_50..900` | Optional explicit cyan shade overrides |

**Analytics (`NEXT_PUBLIC_ANALYTICS_*`)** — private by default; see §4.

---

## 2. How the theme applies (no component edits)

Brand colour flows through CSS custom properties only:

```
config/club.config.ts ⊕ NEXT_PUBLIC_BRAND_*
        ▼
lib/tenant/resolve.ts        → resolveSite()
        ▼
lib/tenant/theme-style.ts    → buildTenantThemeCss()  →  ":root{…}"  |  null
        ▼
components/tenant/tenant-theme.tsx  (first child of <body>)
        ▼
styles/tokens/colors.css      (static IEEE defaults — never edited)
```

- **When the resolved palette equals the IEEE defaults** (`#00629b` / `#002855` /
  `#00b5e2`), `buildTenantThemeCss()` returns `null`, no `<style>` is emitted, and
  the static tokens apply verbatim. This is compared on **normalised hex**, not on
  whether the env var was set — so `NEXT_PUBLIC_BRAND_PRIMARY=#00629b` still counts
  as "default" (design risk R1).
- **Otherwise** the overrides are emitted as a `:root{…}` block at request time
  (SSR). Every `bg-ieee-blue`, `text-site-brand`, focus ring, tint, and the hero
  diagram re-skins site-wide and in the admin CMS — with no component change.

Shade scales (`--ieee-blue-50…900`, `--ieee-cyan-50…900`) are derived from the
base hex by mixing toward white (50–400) / black (600–900). Use the
`NEXT_PUBLIC_BRAND_{BLUE,CYAN}_*` overrides if you need hand-tuned shades.

---

## 3. What stays IEEE-fixed

These are IEEE global page elements / brand rules and should not be changed for
an IEEE society fork:

- The IEEE Master Brand / wordmark usage and the "IEEE" letters.
- The IEEE corporate utility bar and corporate footer links
  (`clubConfig.ieeeChrome` — overridable, but only change if you are **not** an
  IEEE entity).
- Figtree / Montserrat / JetBrains Mono typography, the Comfortable (17px) type
  scale, and the token system in `styles/tokens/*`.
- IEEE Blue / Navy / Cyan remain the **defaults**; overrides are for *other
  societies*, not for re-skinning an IEEE branch off-brand.

---

## 4. Analytics is off until you configure it

Analytics is **fail-closed**: it is a strict no-op (zero events, zero network
calls) unless `NEXT_PUBLIC_ANALYTICS_PROVIDER` is a known value **and** its
credential is present. A fresh fork ships private by default.

| Provider | Required env |
|----------|--------------|
| `plausible` | `NEXT_PUBLIC_ANALYTICS_DOMAIN`, optional `NEXT_PUBLIC_ANALYTICS_HOST` |
| `umami` | `NEXT_PUBLIC_ANALYTICS_SITE_ID`, optional `NEXT_PUBLIC_ANALYTICS_HOST` |
| `posthog` | `NEXT_PUBLIC_ANALYTICS_API_KEY`, optional `NEXT_PUBLIC_ANALYTICS_HOST` |
| `custom` | `NEXT_PUBLIC_ANALYTICS_HOST`, optional `NEXT_PUBLIC_ANALYTICS_API_KEY` |

Privacy is binding: no form field values are ever sent. `search_query` carries
only `{ query_length, results_count }`, never the raw term.

---

## 5. Verify your rebrand

```bash
pnpm typecheck
pnpm test
pnpm build
```

Then check: the CTAs/links/focus rings use your palette; the header/footer show
your name, branch code, region and section; the hero diagram is your colours; and
with `NEXT_PUBLIC_ANALYTICS_*` unset there are **zero** analytics network calls.
