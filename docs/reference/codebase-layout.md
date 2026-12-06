# Reference: codebase layout

High-level map for contributors. Prefer small modules with one job each.

## App Router

| Path | Responsibility |
|------|----------------|
| `app/(public)/` | Marketing pages, events, blog, team, gallery, search, login, profile |
| `app/(dashboard)/` | Officer/admin CMS (`/dashboard/*`) |
| `app/(style-guide)/` | Internal design-system preview (`/style-guide`, `noindex`) |
| `app/api/` | REST endpoints (`events`, `posts`, `members`, `search`, `contact`, `upload`, `health`) + Auth.js |
| `app/not-found.tsx` | Branded 404 page |
| `app/robots.ts`, `app/sitemap.ts` | Dynamic `robots.txt` and `sitemap.xml` |
| `middleware.ts` | Edge JWT guard for `/dashboard*` and `/profile` |

## Fork Overlay (`site/` & `public/site/`)

Downstream chapter forks (IEEE CS, IEEE WIE, etc.) customize only these files so upstream merges stay conflict-free:

| Path | Responsibility |
|------|----------------|
| `site/site.json` | Identity, brand colors, logos, feature flags, strings, default navigation |
| `site/content/*.json` | Zod-validated copy & section layout for `home`, `about`, `membership`, `achievements`, `contact`, `pages` |
| `site/theme.css` | Optional fork-only CSS overrides (imported last in `app/globals.css`) |
| `site/overrides/index.tsx` | Optional React overrides (`HomeHero`, `HomeJoinSection`, `PageIntro`, `customSections`) |
| `docs/presets/` | Validated starter manifests for `ieee-cs` and `ieee-wie` |

## Config, Design Tokens & Multi-Tenant Brand

| Path | Responsibility |
|------|----------------|
| `config/club.config.ts` | Re-exports typed config from `site/site.json` |
| `lib/site-content/` | Zod schemas, icon registry, token interpolation, and component override types |
| `config/navigation.config.ts` | Structured top-level & grouped navigation schema |
| `lib/tenant/` | Isomorphic tenant resolver (`resolveSite`), color scale generator, theme CSS builder |
| `styles/tokens/` | Single source of truth for foundations, colors, typography (`17px` base), and density |
| `styles/ieee-theme.css` | Astryx theme variable bridge |
| `styles/dashboard.css` | Admin CMS shell styles |
| `lib/design/ui.ts` | Shared Tailwind form/section class recipes (`ui.*`) |
| `public/images/` | Logos, event/blog illustrations, team portraits, IEEE assets |
| `data/team-members.json` | Team roster source for seeding/sync |

## Auth (`lib/auth/`)

| Module | Responsibility |
|--------|----------------|
| `config.ts` | Full Auth.js Node config (Credentials provider, rate-limited `authorize`, DB role/active refresh) |
| `edge.ts` | Edge-safe JWT Auth.js config imported by `middleware.ts` |
| `password.ts` | `scrypt` password hashing and constant-time verification |
| `temp-password.ts` | Readable one-time temporary password generator for zero-email resets |
| `allowed-email.ts` | College domain allowlist helper |
| `index.ts` | Exports `auth`, `handlers`, `signIn`, `signOut` |

Import with `@/lib/auth`.

## Domain, SEO & UI Modules

| Path | Responsibility |
|------|----------------|
| `lib/db/` | Drizzle client, PostgreSQL schema (`schema.ts`), SQL migrations |
| `lib/actions/` | Authenticated Server Actions for CMS CRUD and event registration |
| `lib/events/` | Event registration policy & state machine (`deriveRegistrationState`) |
| `lib/analytics/` | Fail-closed analytics provider and transport |
| `lib/seo/` | JSON-LD schema builders (`organizationJsonLd`, `eventJsonLd`, `articleJsonLd`, `breadcrumbJsonLd`) |
| `lib/email.ts` | HTML escaping helper (outbound email disabled) |
| `lib/mailing-list-csv.ts` | CSV formatter with formula-injection protection for mailing list exports |
| `lib/events/attendees-csv.ts` | CSV formatter for event attendee exports |
| `lib/rustfs.ts` | S3/RustFS upload, Sharp WebP resizing, and safe deletion |
| `lib/rate-limit.ts` | Self-pruning in-memory rate limiter |
| `lib/sanitize.ts`, `lib/content.ts` | TipTap HTML / GFM Markdown sanitization (`sanitizeHtml`, `contentToSafeHtml`) |
| `components/ui/` | Base accessible UI primitives |
| `components/dashboard/` | CMS shell, tables, panels, feedback alerts (`PageHeader`, `Panel`, `DataTable`, …) |
| `components/marketing/` | Homepage and public marketing sections |
| `components/layouts/` | Public `SiteChrome` (IEEE utility bar, header, footer) & `DashboardLayout` |
| `components/branding/` | `BranchLogo`, `IEEELogo`, `IEEEDiamond` |

## Scripts

| Script | Purpose |
|--------|---------|
| `scripts/seed.ts` | Development seed (disabled in production) |
| `scripts/create-admin.ts` | Provision or update production/dev users (`pnpm user:create`) |
| `scripts/sync-team.ts` | Replace `team_members` from `data/team-members.json` |
| `scripts/sync-discord-photos.ts` | Import Discord album HTML → RustFS + events |
| `scripts/backfill-event-facts.ts` | Backfill structured event fact columns |
| `scripts/migrate-object-storage.ts` | Copy legacy MinIO bucket objects to RustFS and rewrite URLs |
