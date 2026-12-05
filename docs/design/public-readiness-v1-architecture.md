# System Design — Multi-tenant Public Readiness v1

**Project:** `ieee-ncit` — IEEE NCIT Student Branch website
**Increment:** `multi_tenant_public_readiness_v1`
**Author:** 高见远 (Architect)
**Date:** 11 October 2026
**Status:** Implementation-ready (binding to the lead's decisions)
**Upstream:** `docs/prd/public-readiness-v1.md`, `docs/research/doc-verification-2026-10-11.md`, `DESIGN-SYSTEM.md`, `AGENTS.md`

> **Baseline is green and must stay green.** `pnpm typecheck` ✅ · `pnpm test` 15/15 ✅ · Postgres at `localhost:5432` ✅.
> This design **extends** the existing Next.js 15 / React 19 / Tailwind v4 / Drizzle + Postgres / NextAuth v5 app. It does not redesign what exists.

---

## Part A — System Design

### 1. Solution overview

Three pipelines, one shared rule: **config/env is the only source of truth; components never hardcode tenant values; when nothing is configured the output is byte-identical to today.**

#### 1.1 Tenant resolution pipeline

```
config/club.config.ts  (IEEE NCIT defaults, source of truth for identity)
        │
        ├── ⊕  NEXT_PUBLIC_* env overrides  (per-society build)
        ▼
lib/tenant/resolve.ts  →  resolveSite()  →  ResolvedSite { identity, branding, strings, seo, features }
        │
        ├── brand palette: { primary, navy, accent }  ⊕  optional per-shade env
        │        ▼
        │   lib/tenant/color.ts  →  deriveShadeScale()  →  --ieee-blue-50…900 / --ieee-cyan-50…900
        ▼
lib/tenant/theme-style.ts  →  buildTenantThemeCss(site)  →  ":root{ --ieee-blue:…; … }"  |  null
        ▼
components/tenant/tenant-theme.tsx  (server component, first child of <body>)
        →  <style id="tenant-theme">:root{…}</style>
        ▼
styles/tokens/colors.css  (static IEEE defaults, unchanged)
        →  @theme inline bridge in app/globals.css
        →  every `bg-ieee-blue` / `text-site-brand` / focus ring re-skins site-wide + admin
```

**Key invariants**

| Invariant | Mechanism |
|-----------|-----------|
| IEEE defaults byte-identical when unset | `colors.css` is **never edited**; `buildTenantThemeCss()` returns `null` when the resolved palette equals the IEEE defaults, so no `<style>` is emitted and the static tokens apply verbatim. |
| One artifact, themed per deployment | Overrides are emitted as `:root{…}` CSS custom properties at request time (SSR), cascading over the static `:root` block. |
| No component edits to rebrand | All colour flows through `--ieee-*` / `--site-*`; the hero SVG's raw hex (T5) is the only remaining raw-colour exception and is fixed in T04. |
| Forker privacy by default | Analytics is a strict no-op unless `NEXT_PUBLIC_ANALYTICS_PROVIDER` is a known value **and** its credential is present. |

**Colour role mapping (binding)**

| Role | Env | Config key | CSS vars produced | IEEE default |
|------|-----|-----------|-------------------|--------------|
| primary | `NEXT_PUBLIC_BRAND_PRIMARY` | `branding.primaryColor` | `--ieee-blue`, `--ieee-blue-50…900` | `#00629b` |
| navy | `NEXT_PUBLIC_BRAND_NAVY` | `branding.navyColor` *(new)* | `--ieee-navy` | `#002855` |
| accent | `NEXT_PUBLIC_BRAND_ACCENT` | `branding.secondaryColor` | `--ieee-cyan`, `--ieee-cyan-50…900` | `#00b5e2` |

> `branding.accentColor` (`#C5A059`, heritage gold) stays as `--ieee-gold` and is **not** one of the three fork hexes.
> Optional per-shade overrides: `NEXT_PUBLIC_BRAND_BLUE_{50..900}` / `NEXT_PUBLIC_BRAND_CYAN_{50..900}`.

**Derived shade scale** (only computed when the base ≠ IEEE default): mix the base toward `#ffffff` for 50–400 and toward `#000000` for 600–900.

```
50 = mix(base, #fff, 0.92)   100 = mix(base, #fff, 0.84)   200 = mix(base, #fff, 0.68)
300 = mix(base, #fff, 0.52)  400 = mix(base, #fff, 0.30)   500 = base
600 = mix(base, #000, 0.14)  700 = mix(base, #000, 0.28)   800 = mix(base, #000, 0.42)
900 = mix(base, #000, 0.56)
```

#### 1.2 Analytics layer (dependency-free, provider-agnostic)

```
NEXT_PUBLIC_ANALYTICS_PROVIDER ∈ { plausible | umami | posthog | custom }
  + _DOMAIN / _SITE_ID / _HOST / _API_KEY
        ▼
lib/analytics/config.ts  →  resolveAnalyticsConfig()  →  AnalyticsConfig
        │  unset OR unknown OR missing credential  ⇒  { enabled: false }   (fail closed)
        ▼
lib/analytics/events.ts   →  AnalyticsEvent discriminated union (typed payloads)
lib/analytics/transport.ts→  provider adapter → single HTTP POST (no SDK, no new dep)
lib/analytics/provider.tsx→  <AnalyticsProvider> (context) + <PageViewTracker> + useTrack()
        ▼
components/providers.tsx  (existing mount point, unchanged import path @/lib/analytics)
```

| Rule | Implementation |
|------|----------------|
| **Strict no-op** | `track()` early-returns before any `fetch`/`sendBeacon` when `enabled === false`. `<PageViewTracker>` renders `null` and its effect returns immediately. Zero network calls, zero events. |
| **No new runtime dep** | Hand-written `fetch`/`navigator.sendBeacon` adapters only. |
| **No PII / no form values** | The event union has no field for form input. `guestName`/`guestEmail` are never in any payload. `form_error` carries only `{ form, field }` (a field *name*, not a value). |
| **IP anonymisation** | Set per provider where the API supports it; posthog uses a random per-session `distinct_id` (never the user id/email). |

#### 1.3 Event facts & registration integrity

`mode` is added as an enum column and backfilled from `isOnline`/`venue`; `isOnline` is **kept**. Public reads prefer `mode`, falling back to `isOnline`/venue for un-backfilled rows. Registration state is a **pure function** over `registrationStatus` + `registrationDeadline` + capacity + time, replacing the boolean `registrationOpen`-only check.

### 2. File map

Every file to create (＋) or modify (✎). Paths are relative to the repo root.

#### 2.1 Tenant / rebrand layer (T)

| # | File | Purpose |
|---|------|---------|
| ＋ | `lib/tenant/types.ts` | `BrandPalette`, `TenantIdentity`, `TenantBranding`, `TenantStrings`, `ResolvedSite`, `TenantEnv`. |
| ＋ | `lib/tenant/color.ts` | `normalizeHex`, `mixHex`, `deriveShadeScale`, `buildPaletteVars`. Pure, unit-tested. |
| ＋ | `lib/tenant/resolve.ts` | `readTenantEnv()`, `resolveBrand()`, `resolveSite()`. Env ⊕ `clubConfig`. |
| ＋ | `lib/tenant/theme-style.ts` | `buildTenantThemeCss(site): string \| null`. |
| ＋ | `components/tenant/tenant-theme.tsx` | SSR `<style id="tenant-theme">` injector (server component). |
| ＋ | `config/navigation.config.ts` | Five-group nav hierarchy + `validateNavigation()` (throws in dev on orphan/invalid href). |
| ＋ | `lib/nav/route-registry.ts` | Known internal routes + `isKnownRoute()` used by nav validation and breadcrumbs. |
| ✎ | `config/club.config.ts` | Add `branding.navyColor`; add `strings` (tenant copy); repoint `navigation` to the group shape (keep `header`/`footer` arrays for back-compat). |
| ✎ | `config/index.ts` | Drop dead `theme` re-export; re-export `navigationConfig`, tenant types. |
| ✎ | `docs/how-to/rebranding.md` | ＋ Actually **create**: the T7 fork checklist (config keys + env vars; what stays IEEE-fixed). |
| ✎ | `FORKING.md` | Point §2–§3 at the new config/env keys and `docs/how-to/rebranding.md`. |
| ✎ | `.env.example` | Document `NEXT_PUBLIC_BRAND_*`, `NEXT_PUBLIC_SITE_*`, `NEXT_PUBLIC_ANALYTICS_*`. |
| ✖ | `config/theme.tokens.ts` | **Delete** (dead, contradictory: Inter + `#009CA6`). |
| ✖ | `config/theme.config.ts` | **Delete** (only consumer is the file above). |

#### 2.2 Analytics (W0)

| # | File | Purpose |
|---|------|---------|
| ＋ | `lib/analytics/index.ts` | Barrel: re-exports `AnalyticsProvider`, `useTrack`, `track`, types (keeps `@/lib/analytics` import path). |
| ＋ | `lib/analytics/config.ts` | `resolveAnalyticsConfig()` — fail-closed. |
| ＋ | `lib/analytics/events.ts` | `AnalyticsEvent` union + `AnalyticsEventName`. |
| ＋ | `lib/analytics/transport.ts` | `dispatchEvent(config, event)` — provider adapters. |
| ＋ | `lib/analytics/provider.tsx` | `AnalyticsProvider`, `PageViewTracker`, `useTrack`. |
| ✖ | `lib/analytics.tsx` | **Delete** (replaced by the directory above; import path preserved). |
| ✎ | `components/providers.tsx` | Keep `AnalyticsProvider` mount (import unchanged). |

#### 2.3 Event facts & registration (W2)

| # | File | Purpose |
|---|------|---------|
| ✎ | `lib/db/schema.ts` | Add `eventModeEnum`, `skillLevelEnum`, `registrationStatusEnum`; add 6 columns to `events`. |
| ＋ | `scripts/backfill-event-facts.ts` | Idempotent backfill of `mode` + `registration_status` from legacy columns. |
| ✎ | `lib/events/registration-policy.ts` | Add `EventRegistrationStatus`, `deriveRegistrationStatus`, `deriveRegistrationState`; keep `isEventRegistrationAvailable` (delegates). |
| ✎ | `lib/validators.ts` | Extend `insertEventSchema` with the 6 new fields (enum coercions, optional). |
| ✎ | `lib/actions/events.ts` | Persist the new fields in `saveEvent`/`getEvent`. |
| ✎ | `lib/actions/registration.ts` | Field-level errors + summary, durable reference, saved-vs-delivered, date guard via `deriveRegistrationState`. |
| ＋ | `components/marketing/event-facts.tsx` | Facts-first summary block (date/time NPT, mode, venue, fee, eligibility, deadline, skill, capacity) — shared. |
| ✎ | `app/(public)/events/[slug]/page.tsx` | Use `event-facts`; mode from `mode` (fallback); tenant strings; registration state; JSON-LD. |
| ✎ | `app/(public)/events/[slug]/register/page.tsx` | Distinct closed / full / cancelled / walk-in states. |
| ✎ | `app/(public)/events/[slug]/register/register-form.tsx` | Error summary + field errors + focus-first-invalid + durable reference. |
| ✎ | `app/(public)/events/page.tsx` | Row facts (time, fee, skill), mode-aware badge, tenant strings. |
| ✎ | `components/marketing/home-grids.tsx` | Mode/fee on the featured event; tenant strings. |
| ✎ | `lib/search.ts` | Mode-aware badge (prefer `mode`); tenant strings. |
| ✎ | `app/(dashboard)/dashboard/events/[id]/page.tsx` | "Event facts" field group (fee, eligibility, deadline, mode, skill, status). |
| ＋ | `lib/__tests__/registration-state.test.ts` | Full state-matrix unit tests. |

#### 2.4 Navigation / IA (W4.1)

| # | File | Purpose |
|---|------|---------|
| ＋ | `components/layouts/primary-nav.tsx` | Desktop grouped nav + keyboard-accessible dropdowns. |
| ＋ | `components/layouts/mobile-nav.tsx` | Mobile accordion nav (reuses `components/ui/accordion.tsx`). |
| ✎ | `components/layouts/header.tsx` | Replace 9 flat links with `<PrimaryNav>` / `<MobileNav>`; tenant strings; `nav_click` tracking. |
| ✎ | `lib/navigation.ts` | `getPrimaryNav` returns the group shape (CMS menu → single group, else config groups). |
| ✎ | `components/layouts/footer.tsx` | Tenant strings (tagline, footer bg path); `nav_click` tracking. |
| ＋ | `lib/__tests__/navigation-config.test.ts` | `validateNavigation` tests. |

#### 2.5 SEO (SEO1–SEO3)

| # | File | Purpose |
|---|------|---------|
| ＋ | `lib/seo/jsonld.ts` | `organizationJsonLd`, `eventJsonLd`, `articleJsonLd`, `breadcrumbJsonLd`. |
| ＋ | `components/seo/json-ld.tsx` | `<JsonLdScript data={…} />` → `<script type="application/ld+json">`. |
| ✎ | `app/layout.tsx` | Organization JSON-LD site-wide; `<TenantTheme />`; keep single title template. |
| ✎ | `app/(public)/events/[slug]/page.tsx` | `Event` + `BreadcrumbList` JSON-LD. |
| ✎ | `app/(public)/blog/[slug]/page.tsx` | `Article` + `BreadcrumbList` JSON-LD; tenant strings. |
| ✎ | `app/(public)/events/page.tsx`, `app/(public)/blog/page.tsx`, `app/(public)/about/page.tsx`, `app/(public)/contact/page.tsx` | Unique description + `BreadcrumbList` where nested; audit for duplicate title suffix. |
| ✎ | `app/sitemap.ts` | Include `/p/[slug]` lastModified; keep canonical base from `site-url.ts`. |

#### 2.6 Login clarity (W7.2)

| # | File | Purpose |
|---|------|---------|
| ✎ | `app/(public)/login/login-form.tsx` | Honest explainer (local credentials), recovery help link. |
| ✎ | `middleware.ts` / `app/(dashboard)/layout.tsx` | Redirect to `/login?callbackUrl=<path>` so the intended destination is preserved. |

### 3. Data structures and interfaces

#### 3.1 Drizzle schema diff — `events`

```ts
// lib/db/schema.ts  (new enums)
export const eventModeEnum = pgEnum("event_mode", ["in_person", "online", "hybrid"]);
export const skillLevelEnum = pgEnum("event_skill_level", ["beginner", "intermediate", "advanced", "all"]);
export const registrationStatusEnum = pgEnum("event_registration_status", ["open", "closed", "full", "cancelled", "walk_in"]);

// lib/db/schema.ts  (events table — 6 new nullable columns; isOnline KEPT)
export const events = pgTable("events", {
  /* …existing columns unchanged… */
  isOnline: boolean("is_online").notNull().default(false),   // KEPT
  registrationOpen: boolean("registration_open").notNull().default(false), // KEPT (legacy)

  fee: text("fee"),
  eligibility: text("eligibility"),
  registrationDeadline: timestamp("registration_deadline", { withTimezone: true }),
  mode: eventModeEnum("mode"),
  skillLevel: skillLevelEnum("skill_level"),
  registrationStatus: registrationStatusEnum("registration_status"),
}, (t) => [ /* …existing indexes… */
  index("events_mode_idx").on(t.mode),
  index("events_registration_status_idx").on(t.registrationStatus),
]);
```

**Backfill SQL** (also implemented idempotently in `scripts/backfill-event-facts.ts`):

```sql
-- mode ← isOnline / venue (only rows not yet backfilled)
UPDATE events SET mode = CASE
  WHEN is_online AND venue ILIKE '%hybrid%' THEN 'hybrid'::event_mode
  WHEN is_online                             THEN 'online'::event_mode
  WHEN venue ILIKE '%hybrid%'                THEN 'hybrid'::event_mode
  WHEN venue ILIKE '%online%'                THEN 'online'::event_mode
  ELSE 'in_person'::event_mode
END
WHERE mode IS NULL;

-- registration_status ← status / registration_open
UPDATE events SET registration_status = CASE
  WHEN status <> 'published' THEN 'closed'::event_registration_status
  WHEN registration_open     THEN 'open'::event_registration_status
  ELSE 'closed'::event_registration_status
END
WHERE registration_status IS NULL;
-- skillLevel: intentionally left NULL (no reliable source); UI shows "not specified".
```

**Migration mechanism.** There is no `drizzle/` migrations dir; `pnpm db:migrate` runs `drizzle-kit push`. Flow: edit `schema.ts` → `pnpm db:generate` (optional, emits SQL into `lib/db/migrations`) → `pnpm db:migrate` (push: creates enums + columns) → `pnpm tsx scripts/backfill-event-facts.ts`. Push is non-destructive for added nullable columns; `isOnline` is untouched.

#### 3.2 Tenant types & resolver

```ts
// lib/tenant/types.ts
export type BrandRole = "primary" | "navy" | "accent";

export type BrandPalette = {
  primary: string;                                   // → --ieee-blue + blue scale
  navy: string;                                      // → --ieee-navy
  accent: string;                                    // → --ieee-cyan + cyan scale
  shadeOverrides?: Partial<Record<`blue-${number}` | `cyan-${number}`, string>>;
};

export type TenantIdentity = {
  name: string; shortName: string; slug: string;
  parentOrg: { name: string; fullName: string; url: string; logo: string };
  college: { name: string; fullName: string; url: string; location: string };
  branch: { code: string; region: string; section: string };
  contact: { email: string; phone: string; address: string };
  social: Record<string, string>;
};

export type TenantBranding = {
  logo: string; ieeeWordmark: string; favicon: string; ogImage: string;
  palette: BrandPalette;
};

export type TenantStrings = {
  branchTitle: string;        // "IEEE Nepal College of Information Technology Student Branch"
  branchTitleSuffix: string;  // "Student Branch"
  heroEyebrow: string;        // "IEEE NCIT Student Branch"
  footerTagline: string;
  searchLabel: string;        // "Search IEEE NCIT"
  organizerLine: string;      // "Organized by IEEE NCIT Student Branch"
  locationLine: string;       // "Balkumari, Lalitpur, Nepal"
  campusName: string;         // "NCIT Campus"
  affiliationLine: string;    // "Region 10 (Asia-Pacific) · Nepal Section"
};

export type ResolvedSite = {
  identity: TenantIdentity;
  branding: TenantBranding;
  strings: TenantStrings;
  seo: { title: string; description: string; keywords: string[]; ogImage: string };
  features: Record<string, boolean>;
  auth: { allowedDomains: string[]; enableGuestRegistration: boolean };
  isDefaultPalette: boolean;  // true ⇒ emit no theme override
};
```

```ts
// lib/tenant/color.ts
export function normalizeHex(input: string): string | null;              // "#RRGGBB" | null
export function mixHex(a: string, b: string, weight: number): string;    // weight toward b
export function deriveShadeScale(baseHex: string): Record<50|100|200|300|400|500|600|700|800|900, string>;
export function buildPaletteVars(p: BrandPalette): Record<string, string>; // css-var → value

// lib/tenant/resolve.ts
export function readTenantEnv(env?: NodeJS.ProcessEnv): TenantEnv;
export function resolveBrand(env: TenantEnv, base?: ClubConfig["branding"]): { palette: BrandPalette; isDefault: boolean };
export function resolveSite(env?: TenantEnv): ResolvedSite;

// lib/tenant/theme-style.ts
export function buildTenantThemeCss(site: ResolvedSite): string | null; // ":root{…}" | null
```

#### 3.3 Analytics types

```ts
// lib/analytics/config.ts
export type AnalyticsProvider = "plausible" | "umami" | "posthog" | "custom";
export type AnalyticsConfig =
  | { enabled: false }
  | { enabled: true; provider: "plausible"; domain: string; host: string }
  | { enabled: true; provider: "umami";   siteId: string; host: string }
  | { enabled: true; provider: "posthog"; apiKey: string; host: string }
  | { enabled: true; provider: "custom";  host: string; apiKey?: string };
export function resolveAnalyticsConfig(env?: NodeJS.ProcessEnv): AnalyticsConfig;

// lib/analytics/events.ts
export type AnalyticsEvent =
  | { name: "page_view";          props: { path: string } }
  | { name: "event_detail_view";  props: { slug: string } }
  | { name: "register_start";     props: { slug: string } }
  | { name: "register_complete";  props: { slug: string } }
  | { name: "cta_click";          props: { target: "sign_in" | "get_involved" | "join"; location?: string } }
  | { name: "nav_click";          props: { item: string } }
  | { name: "search_query";       props: { query_length: number; results_count: number } }
  | { name: "form_error";         props: { form: string; field: string } }
  | { name: "gallery_open";       props: { slug?: string } }
  | { name: "lightbox_open";      props: { slug?: string } }
  | { name: "not_found";          props: { path: string } }
  | { name: "og_missing";         props: { path: string } };
export type AnalyticsEventName = AnalyticsEvent["name"];

// lib/analytics/transport.ts
export function dispatchEvent(config: AnalyticsConfig, event: AnalyticsEvent): void; // never throws

// lib/analytics/provider.tsx
export function AnalyticsProvider(props: { children: React.ReactNode }): JSX.Element;
export function useTrack(): (event: AnalyticsEvent) => void;
export function track(event: AnalyticsEvent): void;  // module-level, no-op safe
```

> **Privacy note (binding).** `search_query` carries `query_length` + `results_count`, **not** the raw term — the search box is a form control and the lead's rule is "never send form field values." One-line change in `events.ts` if the lead later prefers the raw term. Flagged in §7.

#### 3.4 Registration state machine

```ts
// lib/events/registration-policy.ts
export type EventRegistrationStatus = "open" | "closed" | "full" | "cancelled" | "walk_in";

export type RegistrationEvent = {
  status: string;                                   // content status (published/draft/archived)
  registrationOpen: boolean;                        // legacy
  startDate: Date;
  endDate?: Date | null;
  registrationStatus?: EventRegistrationStatus | null;
  registrationDeadline?: Date | null;
  maxAttendees?: number | null;
  attendeeCount?: number;
  isOnline?: boolean;
  venue?: string | null;
};

export type RegistrationState = {
  status: EventRegistrationStatus;
  canRegister: boolean;      // status === "open" && featureEnabled && published && not past
  isPast: boolean;
  deadlinePassed: boolean;
  mode: "in_person" | "online" | "hybrid";  // resolved (mode ?? isOnline/venue)
};

export function deriveRegistrationStatus(e: RegistrationEvent, now?: Date): EventRegistrationStatus;
export function deriveRegistrationState(e: RegistrationEvent, now?: Date, featureEnabled?: boolean): RegistrationState;

/** Back-compat wrapper — existing tests + call sites keep working. */
export function isEventRegistrationAvailable(e: RegistrationEvent, now?: Date, featureEnabled?: boolean): boolean;
```

**Precedence (binding).** `cancelled > full > (past → closed) > walk_in > closed > open`, then deadline.
`cancelled` / `full` / capacity-full are **terminal** — they outrank the past check, so a cancelled or
sold-out event is never silently relabelled merely "completed".

```
base = registrationStatus ?? (registrationOpen ? "open" : "closed")
if (status !== "published") → "closed"
if (base === "cancelled") → "cancelled"                  // terminal — beats the past check
if (base === "full") → "full"                            // terminal — beats the past check
if (maxAttendees != null && attendeeCount >= maxAttendees) → "full"
if (endDate ?? startDate) <= now → "closed"              // past event → completed/closed
if (base === "walk_in") → "walk_in"                      // walk-in ignores the deadline
if (base === "closed") → "closed"
if (base === "open") → deadlinePassed ? "closed" : "open"

// `canRegister` is `status === "open" && featureEnabled && published && !isPast`,
// so no past event is ever registrable regardless of the label above.
```

`mode` resolution: `mode ?? (isOnline ? (venue matches /hybrid/i ? "hybrid" : "online") : (venue matches /hybrid/i ? "hybrid" : "in_person"))`.

#### 3.5 Nav config type

```ts
// config/navigation.config.ts
export type NavLink  = { label: string; href: string; description?: string };
export type NavGroup = { label: string; href?: string; items?: NavLink[] };   // href XOR items
export type NavConfig = { groups: NavGroup[] };

export const navigationConfig: NavConfig;                 // five groups
export function validateNavigation(config: NavConfig): void; // throws (dev) on orphan/invalid href
```

Five groups (binding): **Events · Get involved · Projects & updates · Our branch · Contact**.

#### 3.6 JSON-LD helper signatures

```ts
// lib/seo/jsonld.ts
export type JsonLd = Record<string, unknown>;
export function organizationJsonLd(site: ResolvedSite): JsonLd;
export function eventJsonLd(e: Event, site: ResolvedSite, opts: { url: string }): JsonLd;
export function articleJsonLd(p: Post, site: ResolvedSite, opts: { url: string; author?: string }): JsonLd;
export function breadcrumbJsonLd(items: { name: string; url: string }[]): JsonLd;

// components/seo/json-ld.tsx
export function JsonLdScript(props: { data: JsonLd | JsonLd[] }): JSX.Element;
```

#### 3.7 Class diagram

```mermaid
classDiagram
  class ClubConfig {
    +name : string
    +shortName : string
    +branding : Branding
    +navigation : NavLegacy
    +strings : TenantStrings
  }
  class TenantEnv {
    +SITE_NAME? : string
    +BRAND_PRIMARY? : string
    +BRAND_NAVY? : string
    +BRAND_ACCENT? : string
    +ANALYTICS_PROVIDER? : string
  }
  class ResolvedSite {
    +identity : TenantIdentity
    +branding : TenantBranding
    +strings : TenantStrings
    +seo : Seo
    +isDefaultPalette : boolean
  }
  class BrandPalette {
    +primary : string
    +navy : string
    +accent : string
    +shadeOverrides? : Record
  }
  class ColorUtil {
    +normalizeHex(hex) string
    +mixHex(a, b, w) string
    +deriveShadeScale(base) Record
    +buildPaletteVars(palette) Record
  }
  class ThemeStyle {
    +buildTenantThemeCss(site) string
  }
  class TenantTheme {
    +render() style
  }
  class AnalyticsConfig {
    +enabled : boolean
    +provider : string
  }
  class AnalyticsEvent {
    <<union>>
    +name : string
    +props : object
  }
  class Transport {
    +dispatchEvent(config, event) void
  }
  class AnalyticsProvider {
    +track(event) void
    +useTrack() fn
  }
  class RegistrationEvent {
    +status : string
    +registrationStatus : enum
    +registrationDeadline : Date
    +maxAttendees : number
    +attendeeCount : number
  }
  class RegistrationState {
    +status : EventRegistrationStatus
    +canRegister : boolean
    +isPast : boolean
    +deadlinePassed : boolean
    +mode : string
  }
  class RegistrationPolicy {
    +deriveRegistrationStatus(e, now) EventRegistrationStatus
    +deriveRegistrationState(e, now, on) RegistrationState
    +isEventRegistrationAvailable(e, now, on) boolean
  }
  class NavConfig {
    +groups : NavGroup[]
  }
  class JsonLd {
    <<builder>>
    +organizationJsonLd(site)
    +eventJsonLd(event, site, opts)
    +articleJsonLd(post, site, opts)
    +breadcrumbJsonLd(items)
  }
  class Event {
    +id : serial
    +mode : enum
    +fee : text
    +eligibility : text
    +registrationDeadline : timestamptz
    +skillLevel : enum
    +registrationStatus : enum
    +isOnline : boolean
  }

  ClubConfig --> ResolvedSite : merged with
  TenantEnv --> ResolvedSite : overrides
  ResolvedSite --> BrandPalette : has
  ColorUtil --> BrandPalette : derives scales for
  ResolvedSite --> ThemeStyle : input
  ThemeStyle --> TenantTheme : renders
  AnalyticsConfig --> Transport : gates
  AnalyticsEvent --> Transport : payload
  Transport --> AnalyticsProvider : invoked by
  RegistrationEvent --> RegistrationPolicy : input
  RegistrationPolicy --> RegistrationState : output
  Event --> RegistrationEvent : projected to
  NavConfig --> ResolvedSite : consumed by chrome
  ResolvedSite --> JsonLd : feeds
  Event --> JsonLd : feeds
```

### 4. Call flows

#### 4.1 (a) Request → resolve tenant → inject CSS vars → render

```mermaid
sequenceDiagram
  autonumber
  participant B as Browser
  participant RSC as RootLayout (server)
  participant T as resolveSite()
  participant C as buildTenantThemeCss()
  participant H as <head>/<body>

  B->>RSC: GET /events
  RSC->>T: resolveSite(process.env)
  T->>T: readTenantEnv() ⊕ clubConfig
  T->>T: resolveBrand() → {palette, isDefault}
  T-->>RSC: ResolvedSite
  RSC->>C: buildTenantThemeCss(site)
  alt palette is IEEE default
    C-->>RSC: null (no override)
  else forker palette
    C-->>RSC: ":root{--ieee-blue:#…;--ieee-blue-50:#…;…}"
  end
  RSC->>H: render <TenantTheme/> (style#tenant-theme, first child of body)
  RSC->>H: render <JsonLdScript Organization/>
  RSC->>H: render <Providers><SiteChrome>…</SiteChrome></Providers>
  Note over H: static styles/tokens/colors.css :root applies when no override
  H-->>B: HTML (themed, JSON-LD, no analytics calls)
```

#### 4.2 (b) Event detail → derive mode/facts/registration → render + JSON-LD

```mermaid
sequenceDiagram
  autonumber
  participant B as Browser
  participant P as events/[slug]/page.tsx
  participant DB as Postgres
  participant RP as registration-policy
  participant JL as jsonld.ts

  B->>P: GET /events/{slug}
  P->>DB: select event by slug (published)
  DB-->>P: event row (mode, fee, eligibility, deadline, skillLevel, registrationStatus, isOnline, venue, maxAttendees)
  P->>DB: count(event_attendees)
  DB-->>P: attendeeCount
  P->>RP: deriveRegistrationState(event + count, now, featureEnabled)
  RP-->>P: { status, canRegister, isPast, mode }
  P->>P: resolveEventMode(event) → in_person|online|hybrid (prefer mode, fallback isOnline/venue)
  P->>P: render <EventFacts/> + sidebar state (open/closed/full/cancelled/walk_in)
  P->>JL: eventJsonLd(event, site, {url})
  JL-->>P: Event JSON-LD (ISO start/end, location)
  P->>JL: breadcrumbJsonLd([Home, Events, title])
  P-->>B: HTML + <JsonLdScript> x2 (Event, BreadcrumbList)
```

#### 4.3 (c) Client nav → track("page_view")

```mermaid
sequenceDiagram
  autonumber
  participant U as User
  participant L as <Link> (nav)
  participant AP as AnalyticsProvider
  participant PV as PageViewTracker
  participant CFG as resolveAnalyticsConfig()
  participant TP as dispatchEvent()

  U->>L: click /events
  L-->>U: client navigation
  AP->>PV: usePathname() changed
  PV->>CFG: resolveAnalyticsConfig()
  alt provider unset / unknown / no credential
    CFG-->>PV: {enabled:false}
    Note over PV,TP: strict no-op — no fetch, no beacon, zero events
  else configured
    CFG-->>PV: {enabled:true, provider, host, …}
    PV->>TP: dispatchEvent(cfg, {name:"page_view", props:{path:"/events"}})
    TP->>TP: build provider payload (no PII)
    TP-->>U: fetch(host, {method:POST, keepalive:true})
  end
```

### 5. Ordered task list

> Workstream-grouped, dependency-ordered — the engineer's work queue.
> **Consolidation:** these 16 tasks land as **5 merge/PR batches** (see the mapping under the graph in §5.1) — infra (T01), tenant+analytics (T02–T05), events (T06–T10), nav+seo+login (T11–T15), verify (T16).

#### Workstream T — Tenant / rebrand layer

| ID | Task | Files | Change | Deps | Pri |
|----|------|-------|--------|------|-----|
| **T01** | Tenant resolution core | `lib/tenant/types.ts`＋, `lib/tenant/color.ts`＋, `lib/tenant/resolve.ts`＋, `lib/tenant/theme-style.ts`＋, `config/club.config.ts`✎, `config/index.ts`✎, `lib/__tests__/tenant-resolve.test.ts`＋, `lib/__tests__/color-scale.test.ts`＋ | Types, env⊕config resolver, hex/scale derivation, `buildTenantThemeCss` (null when default). Add `branding.navyColor` + `strings`. Tests: default ⇒ `isDefaultPalette:true`; override ⇒ correct `--ieee-*` vars. | — | P0 |
| **T02** | Runtime theme injection | `components/tenant/tenant-theme.tsx`＋, `app/layout.tsx`✎ | SSR `<style id="tenant-theme">` as first child of `<body>`; verify it overrides `colors.css` and that the design-token test stays green (colors.css untouched). | T01 | P0 |
| **T03** | Dead-theme removal + rebrand docs | `config/theme.tokens.ts`✖, `config/theme.config.ts`✖, `docs/how-to/rebranding.md`＋, `FORKING.md`✎, `.env.example`✎ | Delete dead files; document the fork checklist (3 hexes + env); document all new `NEXT_PUBLIC_*`. | T01 | P1 |
| **T04** | De-hardcode tenant strings (public chrome + marketing) | `components/layouts/header.tsx`✎, `components/layouts/footer.tsx`✎, `components/marketing/home-hero.tsx`✎, `components/marketing/home-grids.tsx`✎, `lib/search.ts`✎, `app/(public)/events/page.tsx`✎, `app/(public)/blog/page.tsx`✎, `app/(public)/blog/[slug]/page.tsx`✎, `app/(public)/about/page.tsx`✎, `app/(public)/contact/page.tsx`✎, `app/(public)/page.tsx`✎, `app/(dashboard)/dashboard/homepage/page.tsx`✎ | Replace hardcoded tenant copy with `site.strings.*`; hero SVG raw hex → `var(--ieee-*)` / `currentColor`. | T01 | P0 |

#### Workstream W0 — Measurement foundation

| ID | Task | Files | Change | Deps | Pri |
|----|------|-------|--------|------|-----|
| **T05** | Analytics core + provider | `lib/analytics/index.ts`＋, `lib/analytics/config.ts`＋, `lib/analytics/events.ts`＋, `lib/analytics/transport.ts`＋, `lib/analytics/provider.tsx`＋, `lib/analytics.tsx`✖, `components/providers.tsx`✎, `lib/__tests__/analytics-config.test.ts`＋ | `resolveAnalyticsConfig` (fail-closed), typed event union, HTTP adapters, `AnalyticsProvider` + `PageViewTracker` + `useTrack`. Test: unset/unknown ⇒ `enabled:false` and `dispatchEvent` makes no call. | — | P0 |
| **T06** | Instrument taxonomy | `app/(public)/events/[slug]/page.tsx`✎, `app/(public)/events/[slug]/register/register-form.tsx`✎, `app/(public)/search/page.tsx`✎, `components/layouts/header.tsx`✎, `components/layouts/footer.tsx`✎, `app/(public)/gallery/gallery-client.tsx`✎, `app/(public)/error.tsx`✎, `app/(dashboard)/error.tsx`✎ | Emit `event_detail_view`, `register_start`/`register_complete`, `cta_click`, `nav_click`, `search_query`+`results_count`, `form_error`, `gallery_open`/`lightbox_open`, `not_found`, `og_missing`. No form values. | T05 | P0 |

#### Workstream W2 — Event facts & registration integrity

| ID | Task | Files | Change | Deps | Pri |
|----|------|-------|--------|------|-----|
| **T07** | Schema + migration + backfill | `lib/db/schema.ts`✎, `scripts/backfill-event-facts.ts`＋ | 3 enums + 6 columns on `events`; idempotent backfill of `mode`/`registration_status`; `isOnline` kept. `db:generate` → `db:migrate` → backfill. | T01 | P0 |
| **T08** | Registration state machine | `lib/events/registration-policy.ts`✎, `lib/__tests__/registration-state.test.ts`＋ | `deriveRegistrationStatus`/`deriveRegistrationState`; keep `isEventRegistrationAvailable` delegating (existing tests stay green). Full state-matrix tests incl. deadline×walk_in×cancelled/full×past. | — | P0 |
| **T09** | Event facts surfaces | `components/marketing/event-facts.tsx`＋, `app/(public)/events/[slug]/page.tsx`✎, `app/(public)/events/page.tsx`✎, `app/(public)/events/[slug]/register/page.tsx`✎, `lib/search.ts`✎, `components/marketing/home-grids.tsx`✎ | Facts-first block; mode from `mode`; listing rows show time/fee/skill; register page renders distinct closed/full/cancelled/walk-in states. | T04, T07, T08 | P0/P1 |
| **T10** | Registration form + editor + validators | `lib/actions/registration.ts`✎, `app/(public)/events/[slug]/register/register-form.tsx`✎, `lib/validators.ts`✎, `lib/actions/events.ts`✎, `app/(dashboard)/dashboard/events/[id]/page.tsx`✎ | Field-level errors + summary + focus-first-invalid + durable reference; saved-vs-delivered; event-date guard via `deriveRegistrationState`; dashboard "Event facts" group. | T07, T08 | P0/P1 |

#### Workstream W4.1 — Navigation / IA

| ID | Task | Files | Change | Deps | Pri |
|----|------|-------|--------|------|-----|
| **T11** | Nav config + validation | `config/navigation.config.ts`＋, `lib/nav/route-registry.ts`＋, `lib/__tests__/navigation-config.test.ts`＋ | Five-group hierarchy; `validateNavigation` throws (dev) on orphan/invalid href. | T01 | P1 |
| **T12** | Grouped nav components | `components/layouts/primary-nav.tsx`＋, `components/layouts/mobile-nav.tsx`＋, `components/layouts/header.tsx`✎, `lib/navigation.ts`✎ | Keyboard dropdowns (Escape closes + focus returns, `aria-expanded`/`aria-controls`, arrow keys); mobile accordion; CMS-menu→single-group fallback. | T11 | P1 |

#### Workstream SEO — Structured data & metadata

| ID | Task | Files | Change | Deps | Pri |
|----|------|-------|--------|------|-----|
| **T13** | JSON-LD helpers + site-wide Organization | `lib/seo/jsonld.ts`＋, `components/seo/json-ld.tsx`＋, `app/layout.tsx`✎ | Typed builders + `<JsonLdScript>`; `Organization` in root layout. | T01 | P1 |
| **T14** | Event / Article / Breadcrumb JSON-LD + metadata audit | `app/(public)/events/[slug]/page.tsx`✎, `app/(public)/blog/[slug]/page.tsx`✎, `app/(public)/events/page.tsx`✎, `app/(public)/blog/page.tsx`✎, `app/(public)/about/page.tsx`✎, `app/(public)/contact/page.tsx`✎, `app/sitemap.ts`✎ | Emit `Event`/`Article`/`BreadcrumbList`; unique descriptions; confirm **no** page appends a brand suffix (single template in `app/layout.tsx`); canonical + OG (`/og-image.png` → 200). | T09, T13 | P1 |

#### Workstream W7.2 — Login clarity

| ID | Task | Files | Change | Deps | Pri |
|----|------|-------|--------|------|-----|
| **T15** | Login explainer + return URL | `app/(public)/login/login-form.tsx`✎, `middleware.ts`✎, `app/(dashboard)/layout.tsx`✎ | Honest copy (local credentials, not "college account"), recovery link; preserve `callbackUrl` on protected redirects. | T04 | P2 |

#### Verification

| ID | Task | Files | Change | Deps | Pri |
|----|------|-------|--------|------|-----|
| **T16** | Regression gate | — | `pnpm typecheck` ✅, `pnpm test` (existing 15 + new suites) ✅, `pnpm build` ✅. Confirm IEEE defaults render identically when no env is set; confirm zero analytics calls when unconfigured. | all | P0 |

**Merge/PR batching (5):** ① T01–T05 (infra: tenant core + theme + analytics core) · ② T06–T10 (events + instrumentation) · ③ T11–T12 (nav) · ④ T13–T15 (seo + login) · ⑤ T16 (verify). Batches ②③④ are independent after ①.

#### 5.1 Task dependency graph

```mermaid
graph TD
  T01[T01 Tenant core] --> T02[T02 Theme injection]
  T01 --> T03[T03 Dead-theme removal + docs]
  T01 --> T04[T04 De-hardcode strings]
  T01 --> T07[T07 Schema + backfill]
  T01 --> T11[T11 Nav config]
  T01 --> T13[T13 JSON-LD helpers]

  T05[T05 Analytics core] --> T06[T06 Instrument taxonomy]
  T06 --> T16

  T07 --> T09[T09 Event facts surfaces]
  T08[T08 Registration state] --> T09
  T08 --> T10[T10 Register form + editor]
  T07 --> T10
  T04 --> T09
  T04 --> T15[T15 Login clarity]

  T11 --> T12[T12 Grouped nav]
  T09 --> T14[T14 Event/Article/Breadcrumb JSON-LD]
  T13 --> T14

  T02 --> T16[T16 Regression gate]
  T03 --> T16
  T05 --> T16
  T10 --> T16
  T12 --> T16
  T14 --> T16
  T15 --> T16
```

### 6. Shared conventions

| Concern | Convention |
|---------|-----------|
| **Where tenant strings live** | `ResolvedSite.strings` (resolved from `clubConfig.strings` ⊕ env). Components import `resolveSite()` (server) or receive `site` as a prop. **No tenant literal in a shared component.** |
| **How new tokens are bridged** | Add the CSS var to `styles/tokens/colors.css` only if it is a *static* IEEE default; bridge to Tailwind in `app/globals.css` `@theme inline`. Runtime overrides are **never** written into `colors.css` — they are injected by `<TenantTheme>`. |
| **No new runtime deps** | Analytics uses `fetch`/`sendBeacon`; nav uses hand-built dropdowns; JSON-LD is `JSON.stringify`. Primitives keep to `cn` + `lucide-react`. |
| **Naming** | Files `kebab-case`; types `PascalCase`; pure functions `camelCase`; DB columns `snake_case` (Drizzle maps). Enums: `event_mode`, `event_skill_level`, `event_registration_status`. |
| **Server vs client** | Tenant resolution, theme injection, JSON-LD, facts, and registration derivation are **server**; analytics, nav dropdowns, register form, lightbox are **client** (`"use client"`). |
| **Time** | All public times rendered with `timeZone: "Asia/Kathmandu"` and the literal "Nepal Time (NPT)". Stored as timestamptz (UTC). |
| **A11y** | WCAG 2.0 A min / AA contrast; visible cyan focus ring; one H1/page; status never colour-only; `<Button href>` never `<Link><Button>`. |
| **Test expectations** | New pure modules get Vitest unit tests (`lib/__tests__/*.test.ts`, node env). The existing 15 tests must remain green — `isEventRegistrationAvailable` keeps its signature; `colors.css` keeps `--ieee-blue:#00629b` etc. |
| **Copy** | "IEEE" always uppercase. No unverified stats/awards. |

### 7. Risks / watch-items / ambiguities

| # | Item | Severity | Mitigation |
|---|------|----------|-----------|
| R1 | **Derived scale ≠ hand-tuned IEEE scale** when a forker explicitly sets `NEXT_PUBLIC_BRAND_PRIMARY=#00629b` (same as default but *set*). | Low | Treat "resolved value equals IEEE default" as default (compare normalized hex, not env presence) ⇒ `isDefaultPalette` stays true, no injection. Documented. |
| R2 | **`:root` cascade order.** A `<style>` in `<body>` must beat the imported `colors.css` `:root`. | Medium | Render `<TenantTheme>` as the **first child of `<body>`** (source order after all head stylesheets). Verify in T02 with a real override; fall back to `@layer`/`!important`-free `:root` in `<head>` if a bundler reorders. |
| R3 | **`search_query` raw term vs "no form field values."** PRD W0.3 wants the term; the lead's rule forbids form values. | Medium | Implemented privacy-first (`query_length` + `results_count`). **Needs a one-line confirmation from the lead** if the raw term is desired. |
| R4 | **Push-based migrations.** `drizzle-kit push` can prompt/alter on drift; no `drizzle/` history. | Medium | `db:generate` first (captures SQL), review, then `push`; run backfill only after columns exist. Never drop `isOnline`. |
| R5 | **`isOnline` + `mode` divergence** during the transition. | Low | `mode` is authoritative when non-null; fallback keeps old rows correct; editor writes both on save. |
| R6 | **Analytics provider endpoints** (plausible/umami/posthog paths) may differ by self-host version. | Low | All endpoints/hosts are env-driven (`_HOST`); adapters isolate the path; no SDK to version-pin. |
| R7 | **`lib/analytics.tsx` → `lib/analytics/` path swap** could break an import. | Low | Keep the public specifier `@/lib/analytics` (resolves to `lib/analytics/index.ts`); update the single importer (`components/providers.tsx`) in the same commit; `pnpm typecheck` gates it. |
| R8 | **Nav `aria-controls` IDs** must be unique and stable across desktop/mobile. | Low | Derive IDs from `group.label` slug; assert uniqueness in `validateNavigation`. |
| R9 | **JSON-LD `Event` location/offers** for online/hybrid events. | Low | Omit `location` for pure-online; use `VirtualLocation` when `mode === "online"`; `offers` only when `fee` parses. |
| R10 | **Dashboard redirect without `callbackUrl`** currently drops intent. | Low | T15 appends `callbackUrl` in `middleware.ts` authorized callback + dashboard layout. |

**Genuinely ambiguous / assumptions made**

1. **Accent semantics.** Assumed the lead's "accent" = the **cyan** role (`#00b5e2`, `branding.secondaryColor`), with heritage gold (`branding.accentColor`, `#C5A059`) remaining `--ieee-gold` and *not* one of the three fork hexes. If "accent" was meant to be gold, the mapping in §1.1 flips.
2. **`skillLevel` backfill.** No reliable source column exists, so backfilled rows keep `skillLevel = NULL`; UI shows "not specified". Assumed acceptable (W2.1 lists skillLevel but gives no legacy source).
3. **`registrationStatus` default for new rows.** Editor will set it explicitly; schema keeps it nullable with no default so existing rows stay un-backfilled until the script runs.
4. **`og_missing` / `404` events.** Assumed these fire client-side on the error/404 surfaces (`app/(public)/error.tsx`, `app/(dashboard)/error.tsx`, and a not-found boundary), since Next 15 has no server-side analytics transport here.
5. **`config/navigation.config.ts` vs existing CMS `menus` table.** Assumed the config is the validated **default/fallback**, and a seeded CMS `primary` menu still wins (single group) — matching today's `lib/navigation.ts` behaviour.

---

## Part B — Deliverables index

| Artifact | Path |
|----------|------|
| This design | `docs/design/public-readiness-v1-architecture.md` |
| Class diagram | `docs/design/class-diagram.mermaid` |
| Sequence diagram | `docs/design/sequence-diagram.mermaid` |
