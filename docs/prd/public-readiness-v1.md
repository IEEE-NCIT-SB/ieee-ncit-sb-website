# PRD — Multi-tenant Public Readiness v1

**Product:** IEEE NCIT Student Branch website (`ieee-ncit`)
**Release increment:** `multi-tenant-public-readiness-v1`
**Author:** 许清楚 (Product Manager)
**Date:** 11 October 2026
**Status:** Draft for stakeholder review
**Type:** Simple PRD (no competitive analysis — per brief)

**Source material (read in full for this PRD):**
- `docs/research/user-research-package-2026-10-11.md` (personas, journeys, RQ1–RQ6, backlog F1–F25)
- `docs/research/implementation-plan-2026-10-11.md` (workstreams W0–W8, reconciled status §2, §7 metrics)
- `DESIGN-SYSTEM.md`, `AGENTS.md` (brand + implementation constraints — non-negotiable)
- Code: `config/club.config.ts`, `config/theme.tokens.ts`, `config/theme.config.ts`, `lib/db/schema.ts`, `lib/analytics.tsx`, `lib/events/registration-policy.ts`, `lib/search.ts`, `components/layouts/{header,footer}.tsx`, `components/marketing/home-hero.tsx`, `app/(public)/events/{page.tsx,[slug]/page.tsx}`, `app/(public)/page.tsx`, `app/globals.css`, `styles/tokens/colors.css`

> **Ground truth note.** The lead has already independently verified the reconciled status in the plan's §2 (accurate items F3/F7/F13/F23/W0/W2/W4/W6, plus remediated F1 awards / F15 wording / F17 byline halves). This PRD does **not** re-litigate that. It specifies only the increment described below.

---

## 1. Project information

| Field | Value |
|-------|-------|
| Language | English |
| Stack | Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Drizzle ORM + Postgres · NextAuth v5 |
| Project name (snake_case) | `multi_tenant_public_readiness_v1` |
| Repo | `/Users/pablo/Development/Work/IEEE/ieee-ncit` |
| Baseline health | `pnpm typecheck` passes · `pnpm test` = 15/15 · Postgres reachable at `localhost:5432` |

### 1.1 Original requirement (restated verbatim intent)

> "Build this product based on the provided documentation, and independently verify the docs where possible to ensure accuracy. This is for our college IEEE NCIT Student Branch, and we intend to reuse the same base for other societies as well — only colors, logo, and minor content will be updated, with each society hosted separately, so design it to be easily rebrandable and multi-tenant friendly. Ensure the front-facing pages, overall UI, and SEO are high quality, and provide a solid, well-structured admin page for managing content."

### 1.2 The increment in one sentence

Turn the already-working single-tenant IEEE NCIT site into a **forkable, env-configurable base** that (a) lets any IEEE student society rebrand by changing only config/env, (b) makes the public event experience truthful and facts-first, (c) measures itself, (d) collapses navigation into a validated hierarchy, and (e) emits correct structured data for SEO — without breaking the existing brand system or the green baseline.

---

## 2. Product definition

### 2.1 Product goals (3, orthogonal)

1. **Rebrandable by config, not by code.** A second IEEE student society can stand up its own deployment by editing **one config file plus environment variables** — colors, logo, name, branch identity, contact, and tenant strings — with zero edits to shared components. Brand colors apply at runtime via CSS custom properties so the same build artifact can be themed per deployment.
2. **Truthful, task-completable public experience.** Every public event surface answers *when / where / cost / eligibility / can I just show up?* from data (not from string inference), every time is explicitly Nepal Time, and every registration state is honest — so a first-time visitor can act without confusion (personas Aarav, Anjali).
3. **Measurable and discoverable.** The site fires a real, privacy-respecting analytics taxonomy when configured (and is a clean no-op when not), and emits correct JSON-LD + metadata so search engines and social cards represent the branch accurately (personas Sita's mother, Rohan).

### 2.2 Personas & user stories

#### P1 — Aarav, prospective first-year (primary)
- As **Aarav**, I want to see the **nearest** upcoming event with its date, venue, fee, and whether I can attend without paying, so that I can decide in one visit whether to show up.
- As **Aarav**, I want event times shown in **Nepal Time (Asia/Kathmandu)** and the event **mode** (in-person / online / hybrid) stated from real data, so that I don't travel on the wrong assumption.
- As **Aarav**, I want a clear registration state ("open", "closed", "full", "cancelled", or "walk-in welcome") and a truthful on-screen confirmation, so that I know my registration actually happened.

#### P2 — Sita's mother, parent gatekeeper (secondary, credibility)
- As **Sita's mother**, I want the branch's affiliation (**IEEE Region 10 / Nepal Section**, branch code) stated consistently and correctly on public pages, so that I can verify it is a real, supervised IEEE student branch.
- As **Sita's mother**, I want no unverified statistics or awards presented as fact, so that I can trust what I read.

#### P3 — Rohan, industry recruiter (secondary, partnership)
- As **Rohan**, I want to reach a clear "Get involved / Projects & updates" area from the main navigation in one or two steps, so that I can judge whether these students produce real work.

#### P4 — Anjali, senior student explorer (primary)
- As **Anjali**, I want the main navigation grouped into a scannable hierarchy (Events · Get involved · Projects & updates · Our branch · Contact) with keyboard-accessible dropdowns, so that I can find project and officer paths without scanning nine equal-weight links.
- As **Anjali**, I want the event listing to show time, fee, and skill level per row, so that I can self-select relevant activities.

#### P5 — NEW: Dev/committee member of another IEEE student society ("the forker")
- As **a committee member of another IEEE student society**, I want to clone this repo, set my society's colors, logo, name, branch code, contact details, and section/region via **config + env only**, and deploy my own instance, so that I don't have to hunt down hardcoded "IEEE NCIT" strings across components or fight the design tokens.
- As **a forker**, I want the site to run with **analytics disabled** until I set my own key, so that my fork is private by default and never ships someone else's tracking.
- As **a forker**, I want the design tokens to be the single source of truth for brand color so that overriding my palette at runtime does not require editing component code.

---

## 3. Technical specification

### 3.1 Requirement pool (prioritised, mapped to findings)

**Priority legend:** **P0** = must-have (blocks "public-ready") · **P1** = should-have (pre-launch) · **P2** = nice-to-have (fast-follow). **Finding IDs** reference `docs/research/user-research-package-2026-10-11.md` §6. All requirements are written as **must/should/could**.

#### T — Tenant / rebrand layer (**P0**, the user's #1)

| # | Requirement | Priority | Findings | Acceptance criteria |
|---|-------------|----------|----------|---------------------|
| T1 | A single **tenant config source** (extend `config/club.config.ts`) must hold identity: site name, short name, slug, college, parent org, branch code/region/section, contact, socials, SEO, nav. | P0 | — (enables forking) | All tenant-identity values live in config; no other file is the source of truth. |
| T2 | Tenant identity and brand values **must be env-overridable** (`NEXT_PUBLIC_SITE_NAME`, `NEXT_PUBLIC_BRAND_PRIMARY`, `NEXT_PUBLIC_BRAND_NAVY`, `NEXT_PUBLIC_BRAND_ACCENT`, logo paths, etc.), falling back to `clubConfig` defaults when unset. Documented in `.env.example`. | P0 | — | Setting the env vars changes name/colors/logo with **no code edit**; unset behaves exactly like today's IEEE NCIT defaults. |
| T3 | Brand colors **must be applied at runtime via CSS custom properties** on `:root` (overriding `--ieee-blue`, `--ieee-navy`, `--ieee-cyan`, `--site-brand`, `--site-accent`, and their scale roots), so one build artifact can be themed per deployment. | P0 | — | Changing the runtime palette changes CTAs, links, focus rings, and tints site-wide without touching component classes. IEEE defaults remain when unset. |
| T4 | **De-hardcode tenant strings** out of shared components. At minimum: `components/layouts/header.tsx` (branch-title suffix "Student Branch", IEEE corporate utility links, "Search IEEE NCIT", `title`/`aria-label`), `components/layouts/footer.tsx` (tagline "A student community at NCIT…", hardcoded IEEE corporate footer links, `/images/ieee/footer-bkg.png`), `components/marketing/home-hero.tsx` (eyebrow "IEEE NCIT Student Branch" **and** the inline SVG org diagram's hardcoded "Nepal Section"/"Region 10"/"Nepal College of Information Technology" + raw hex `#00629b`/`#00b5e2`/`#002855`), `app/(public)/events/[slug]/page.tsx` ("Organized by IEEE NCIT Student Branch (STB98471)", "Balkumari, Lalitpur, Nepal", "NCIT Campus", "Region 10 (Asia-Pacific) · Nepal Section"), `app/(public)/events/page.tsx` ("What's happening at IEEE NCIT"), `lib/search.ts` (hardcoded "IEEE NCIT Student Branch" strings). | P0 | — | No tenant-specific literal remains in shared components; all such copy is sourced from config/env or a small tenant-strings module. |
| T5 | The inline org-diagram hex values in `home-hero.tsx` **must** be replaced with token references (`var(--ieee-*)` / `currentColor`) so the diagram re-themes with the palette. | P0 | — | Diagram stroke/fill values reference tokens; a palette override re-colors the diagram. |
| T6 | **Remove stale/dead theme code**: delete or consolidate `config/theme.tokens.ts` (declares Inter fonts + secondary `#009CA6`, contradicting `DESIGN-SYSTEM.md`'s Figtree/Montserrat + cyan `#00B5E2`, and duplicates `config/theme.config.ts`). | P1 | — | Only one theme source remains; `pnpm typecheck`/`pnpm test` still green; no imports break. |
| T7 | Rebrand procedure **must be documented** (one short section: which config keys + env vars to change, what stays IEEE-fixed). | P1 | — | A forker can follow a checklist and ship a differently-branded instance. |

**Constraint (non-negotiable):** IEEE brand roles stay as defaults — IEEE Blue `#00629B`, Navy `#002855`, Cyan `#00B5E2`; 2–3 dominant colors. Overrides are for *other societies*, not for re-skinning IEEE NCIT off-brand. Body ≥17px, tokens-only styling, WCAG 2.0 A / AA contrast.

#### W0 — Measurement foundation (**P0**)

| # | Requirement | Priority | Findings | Acceptance criteria |
|---|-------------|----------|----------|---------------------|
| W0.1 | `lib/analytics.tsx` must implement a **real provider behind `NEXT_PUBLIC_ANALYTICS_*` env**, and be a **strict no-op when unset** (keeps forks clean/private). | P0 | §5.4 gap | Events fire with a test key; **zero** events and zero network calls when env unset. |
| W0.2 | Page-view tracking per route must be emitted. | P0 | §5.4 | `page_view` fires on client navigation with route path. |
| W0.3 | The §5.4 event taxonomy must be instrumented: `event_detail_view` (+slug), `register_start`, `register_complete`, `cta_click` (`sign_in`/`get_involved`/`join`), `nav_click` (per item), `search_query` + `results_count`, `form_error` (+field), `gallery_open`/`lightbox_open`, `404`/`og_missing`. | P0 | §5.4 | Each event fires with the documented payload from the listed surfaces. |
| W0.4 | Privacy: IP anonymisation on, **no PII**, **no form contents** to third parties. | P0 | §8 ethics | No form field values or identifiers reach the tracker. |

#### W2 — Event facts & registration integrity (**P0/P1**)

| # | Requirement | Priority | Findings | Acceptance criteria |
|---|-------------|----------|----------|---------------------|
| W2.1 | `events` table must gain: `fee` (text), `eligibility` (text), `registrationDeadline` (timestamptz), `mode` (enum `in_person \| online \| hybrid`), `skillLevel` (enum/text `beginner \| intermediate \| advanced \| all`), `registrationStatus` (enum `open \| closed \| full \| cancelled \| walk_in`). Migration + backfill from `isOnline`/`venue`; keep `isOnline` until verified. | P0 | F4/F5/F13/F14 | Migration applies cleanly; existing rows backfilled; `pnpm test` green. |
| W2.2 | Event detail must render a **facts-first summary block** (date/time NPT, mode, venue, fee, eligibility, deadline, skill, capacity); mode **must** come from `mode`, not `/hybrid/i.test(venue)`. | P0 | F4/F14 | A visitor can state when/where/cost/eligibility from the page; mode label is data-driven. |
| W2.3 | Events listing must show **time, fee, and skill level** per row, nearest-first, with filters that preserve each other and offer a reset. | P1 | F13 | Listing rows show the three facts; changing one filter keeps the other; reset restores all. |
| W2.4 | Registration policy must derive from `registrationStatus` + `registrationDeadline` (not `registrationOpen` alone); define precedence (e.g. `cancelled > full > closed > walk_in > open` × deadline × past/future). | P0 | F5 | Unit tests cover the full state matrix; UI never shows a state the data contradicts. |
| W2.5 | Register page + form must render accurate **closed / full / cancelled / walk-in** states, distinct from "open". | P0 | F5 | Each state has distinct copy; "closed ≠ walk-in" is never conflated. |
| W2.6 | Registration action must return **field-level errors + an error summary** with focus-first-invalid, a **durable on-screen reference**, atomic capacity check, case-insensitive guest dedupe, and an event-date guard. | P0 | F5/F6 | Submitting an invalid form announces errors and focuses the first invalid field; success yields a durable on-screen reference. |
| W2.7 | Email must include schedule/details and report **delivery status separately** from "registration saved". | P1 | F5 | Confirmation never claims "instant email" unless delivery is verified; saved vs delivered are separate states. |
| W2.8 | Dashboard event editor must expose the new fields (fee, eligibility, deadline, mode, skillLevel, registrationStatus). | P1 | F4/F25 | An officer can set all new fields and see them reflected on the public page. |

#### W4.1 — Navigation / IA (**P1**)

| # | Requirement | Priority | Findings | Acceptance criteria |
|---|-------------|----------|----------|---------------------|
| W4.1 | The 9 equal-weight header links must collapse into the validated hierarchy **Events · Get involved · Projects & updates · Our branch · Contact**, implemented as grouped/parent nav with **keyboard-accessible dropdowns** (Escape closes, focus returns, `aria-expanded`/`aria-controls`), driven from a single validated config (`config/navigation.config.ts`). | P1 | F10 | Nav shows the five groups; every dropdown is reachable and operable by keyboard; config validated (no orphan hrefs). |

#### SEO — Structured data & metadata (**P1**)

| # | Requirement | Priority | Findings | Acceptance criteria |
|---|-------------|----------|----------|---------------------|
| SEO1 | Emit **JSON-LD**: `Organization` (site-wide), `Event` (event detail), `Article` (blog post), `BreadcrumbList` (nested pages). | P1 | F23 (extends) | Validators parse the JSON-LD; `Event` reflects real dates (ISO/NPT) and location. |
| SEO2 | **Per-page metadata** must be correct and unique (title, description) with a **single title template** (no duplicate suffix). | P1 | F23 | No page shows a doubled brand suffix; each page has a distinct description. |
| SEO3 | **Canonical + Open Graph** must be correct per page (absolute canonical, OG image resolves 200). | P1 | F23 | Canonical present and absolute; `/og-image.png` returns 200. |

#### W7.2 — Login clarity (**P2**)

| # | Requirement | Priority | Findings | Acceptance criteria |
|---|-------------|----------|----------|---------------------|
| W7.2 | Login must include an **honest account explainer** (local credentials, not "college account"), **preserve the intended return URL** (e.g. event register), and offer recovery help. | P2 | F20 | Deep-linking to a protected page returns the user there after sign-in; copy matches reality. |

### 3.2 UI / UX notes

**Front pages (public)**
- **Home:** keep the brand-led hero; bring the **nearest confirmed event (or active notice)** into the opening viewport (plan W4.3, F11). Replace hero diagram raw hex with tokens (T5). Hero eyebrow and diagram labels come from tenant config (T4).
- **Events listing:** nearest-first; each row shows category · upcoming/completed, title, **date (NPT), venue, time, fee, skill level**; independent, resettable filters (W2.3). No horizontal overflow at 320px (F8, keep verified).
- **Event detail:** facts-first block leads (date/time NPT, mode, venue, fee, eligibility, deadline, skill, capacity), then description, then gallery (real event photos only — never team portraits, F2). Organizer/affiliation block sourced from tenant config (T4). Registration sidebar shows the true state from `registrationStatus` (W2.5).
- **Register:** accurate state banner, field-level errors + summary, durable on-screen reference, truthful confirmation (W2.5–W2.7).
- **Nav:** five grouped items with keyboard dropdowns (W4.1); footer unified to one config source with consistent labels (F22).
- **Cross-cutting:** body ≥17px, tokens-only styling, visible cyan focus ring, WCAG 2.0 A minimum / AA contrast, one H1 per page, `<Button href>` (never `<Link><Button>`), CMS HTML via `contentToSafeHtml` / `<SafeContent />`.

**Admin (`/dashboard`)**
- Event editor gains a clear **"Event facts"** group: fee, eligibility, registration deadline, mode, skill level, registration status — with inline help explaining that mode/status drive public labels (W2.8).
- Keep the existing CMS shell (no public chrome), token-driven density/type, and `ui.*` form recipes.
- Tenant/brand settings surface read-only tenant identity so officers can see what their deployment is configured as (nice-to-have; could be P2 if it needs a settings page).

### 3.3 Success metrics

Reused from the plan §7 (baseline established Week 2):

| Metric | Baseline (Wk 2) | Target | Owner |
|--------|-----------------|--------|-------|
| Homepage task success (T1 "what is it / would you engage") | measure | ≥ 85% | Design |
| SUS (post-usability) | — | ≥ 70 (goal 80) | Design |
| Event detail → register completion | measure | ≥ 60% | Web |
| Search zero-result rate | measure | < 10% | Web |
| Verified-content coverage (metrics/awards/photos) | 0% (demo only) | 100% before public launch | Content |
| 404 / missing-OG incidents | measure | 0 | Web |
| Mobile horizontal overflow @320px | 1 route (event) | 0 routes | Web |

**Increment-specific acceptance (new):**
- **Forkability:** a fresh deployment rebrands by config + env only — no source edits to shared components; a checklist run produces a differently-branded instance.
- **Analytics safety:** zero events / zero network calls when `NEXT_PUBLIC_ANALYTICS_*` unset.
- **Regression gate:** `pnpm typecheck` and `pnpm test` stay green after every change.

### 3.4 Explicit non-goals

- **No competitive analysis / market research** — out of scope for this increment.
- **No font migration** (Figtree/Montserrat stay) and **no broad visual redesign**.
- **No dark-mode-first**; light institutional UI stays.
- **No shared-database multi-tenancy / single-deployment host routing.** The stated model is **each society hosted separately**, differentiated only by config/env — so no tenant-ID column, row-level tenancy, or subdomain routing is required.
- **No external production deployment** in this cycle.
- **No new runtime dependencies** beyond what the analytics provider decision requires (design-system rule: primitives use only `cn` + `lucide-react`).
- **Not** building the full `achievements` CMS model (F18/W6.1) or content-ownership schema (F25/W6.2) in this increment — they remain in the standing backlog.

### 3.5 Open questions for the lead

1. **Analytics provider:** the SRS chose **PostHog (self-hostable)**; the research package suggests Plausible or GA4. Confirm PostHog, or choose Plausible for simplicity? (Affects W0.1 dependency + privacy posture.)
2. **Env model:** Next.js `NEXT_PUBLIC_*` is baked at build time. Is a **per-society build with its own env** acceptable (matches "separate hosting"), or does the team need a single build re-themed purely at runtime (requires a server-injected runtime config instead of `NEXT_PUBLIC_*`)?
3. **Config precedence & scope:** confirm **env > `club.config.ts`** precedence, and whether overrides are limited to the 2–3 brand roles or should allow full palette-scale overrides.
4. **`mode` migration:** keep `isOnline` for back-compat until verified, or fully migrate and drop it in this increment?
5. **Registration state machine:** confirm precedence `cancelled > full > closed > walk_in > open`, and how `registrationDeadline` interacts with `walk_in` (walk-in likely ignores deadline).
6. **JSON-LD scope:** are all four types (Organization/Event/Article/BreadcrumbList) required in v1, or can Article/BreadcrumbList follow as P2?
7. **Nav hierarchy validation:** the plan sequences W4.1 **after** the tree test. Do we implement the five-group hierarchy now on the validated assumption, or gate it on the tree-test result?
8. **Tenant-settings admin surface:** is a read-only tenant-identity panel in the dashboard in scope (P2), or deferred?

---

## 4. Traceability summary

| Increment area | Priority | Findings closed/advanced | Workstream |
|----------------|----------|--------------------------|------------|
| Tenant/rebrand layer (T1–T5) | P0 | enables forking (new) | T |
| Dead theme cleanup (T6) | P1 | — | T |
| Rebrand docs (T7) | P1 | — | T |
| Analytics (W0.1–W0.4) | P0 | §5.4 gap | W0 |
| Event facts model + surfaces (W2.1, W2.2, W2.4–W2.6) | P0 | F4, F5, F14 | W2 |
| Event listing facts (W2.3) | P1 | F13 | W2 |
| Email/registration polish (W2.7–W2.8) | P1 | F5, F25 | W2 |
| Grouped nav (W4.1) | P1 | F10 | W4 |
| JSON-LD + metadata + canonical/OG (SEO1–SEO3) | P1 | F23 (extends) | W7 |
| Login explainer + return URL (W7.2) | P2 | F20 | W7 |

*Living document — update the traceability table as items land. Engineering closes the backlog; this PRD defines the "what" and "why" only.*
