# IEEE NCIT — Implementation Plan: Closing the Research Backlog

**Date:** 11 October 2026
**Author role:** Engineering planning (engagement)
**Inputs:**
- `docs/research/user-research-package-2026-10-11.md` (research package; findings backlog F1–F25)
- `docs/audits/public-ui-ux-2026-10-06.md` (heuristic audit)
- `specs/001-multi-club-website/` (spec, plan, tasks — the standing "Task/Todo" list)
- Direct code inspection of the current build (11 Oct 2026)

**Status:** Draft for stakeholder review
**Companion to:** the research package §6 backlog and §7 roadmap

---

## 0. How to read this plan

The research package turned the 6 October audit into a **prioritised, owner-assigned backlog (F1–F25)**. This document turns that backlog into an **engineering plan**: what to change, in which files, in what order, and how we prove it worked.

Two things to keep straight:

1. **This plan is grounded in the code as it actually is today, not as the audit described it.** Several items the research package still lists as *Open* are already fixed in the build, and at least one item it lists as *Remediated* is only partly true. §2 reconciles the two. Work only what §2 confirms is open.
2. **Measurement comes first.** The research package §5.4 recommends shipping analytics before any study. That is correct and it is genuinely unbuilt: `lib/analytics.tsx` is a no-op stub. W0 fixes that with no user involvement required.

**Ordering principle (from the audit's own "Ordered implementation plan"):** correctness and core interactions → participation and authentic presentation → maintenance and discovery. Do not start a broad visual redesign until W1–W2 and W4 are done and verified.

---

## 1. Scope & guiding constraints

**In scope:** the public site (`app/(public)/*`), the public-facing CMS surfaces that supply it (`app/(dashboard)/dashboard/*`), the data model (`lib/db/schema.ts`), and the analytics layer (`lib/analytics.tsx`).

**Out of scope for this cycle:** font migration, dark-mode-first, broad visual redesign, external production deployment.

**Non-negotiable constraints (from `AGENTS.md`):**

- IEEE brand roles stay: IEEE Blue `#00629B`, Navy `#002855`, Cyan `#00B5E2`, white. 2–3 dominant colors.
- Density/type come from `styles/tokens/*` only. Body ≥ 17px, line-height ≥ 1.55. No `text-[13px]` hacks.
- Repeated form/label classes go through `@/lib/design` (`ui.*`), never copy-pasted.
- CMS body content renders via `contentToSafeHtml` / `<SafeContent />` — never raw `dangerouslySetInnerHTML`.
- WCAG 2.0 Level A minimum, AA contrast in practice. Semantic headings, one H1/page.
- Buttons: `<Button href="…">`, never `<Link><Button/></Link>`.
- After every change: `pnpm typecheck` and `pnpm test` must pass; add scoped rendered checks (§7).

---

## 2. Reconciled status — research backlog vs current code

This is the most important section. Each row states what the code actually does today, so we do not spend engineering time re-fixing solved problems.

### 2.1 Already resolved in code — verify and close (no build work)

| ID | Research status | Reality in code (11 Oct) | Action |
|----|-----------------|--------------------------|--------|
| F3 | Remediated | `clubConfig.features.enableNewsletter = false`; no newsletter form in `app/(public)/blog/*` | Verify flag is honoured at render; add a regression note |
| F7 | Remediated | `components/layouts/header.tsx` has `aria-expanded`/`aria-controls`, `max-h-[calc(100svh-5rem)] overflow-y-auto`, Escape handler + focus return, `h-11 w-11` targets | Verify at 320×568; add e2e |
| F9 | Remediated | Gallery controls/labels/focus trap present | Verify keyboard path; add e2e |
| F23 | Remediated | `app/robots.ts`, `app/sitemap.ts` exist; OG image configured | Verify `/og-image.png` resolves (200) |
| F1 (awards half) | Open | `app/(public)/achievements/page.tsx` is now an **honest empty state**; homepage stats section excluded via `ne(homepageSections.type, "stats")` | Confirm seed contains no published claims; keep the CMS model as F18 |
| F15 (wording half) | Open | No `"Regional Section"` string remains in `app/(public)`; About uses correct labels | Verify Region 10 / Nepal Section copy; add establishment date |
| F17 (byline half) | Open | No `"Branch Admin"` string remains in `app/(public)`; `posts.authorId` exists | Verify blog renders the real author name |
| F13 (sort + filters) | Open | `app/(public)/events/page.tsx` sorts **nearest-first** and `eventFilterHref()` **preserves the other filter** | Only the "add time/fee/skill to listing" half remains |

### 2.2 Partly done — finish the remaining half

| ID | What's done | What's still missing |
|----|-------------|----------------------|
| F4 | Event detail + register + list all format times with explicit `timeZone: "Asia/Kathmandu"` | **No per-event fields**: fee, eligibility, registration deadline, mode, skill level |
| F5 | Register page no longer promises "instant email"; truthful "saved" confirmation (`role="status"`) | Per-event registration status (open/closed/full/cancelled/walk-in); **field-level** errors + error summary; durable on-screen reference; email-delivery reported separately |
| F6 | `ui.fieldControl` recipe exists with visible border, padding, cyan focus | **`components/ui/input.tsx` routes text/email/password through `AstryxTextInput`, not `ui.fieldControl`** — rendered height/border/placeholder contrast on that path is unverified. Only the `file` branch uses the recipe |
| F11 | Hero has an SVG org diagram (right column no longer empty) + 2 CTAs | Authentic **photo** + caption; nearest confirmed event brought above the fold |
| F12 | `PageIntro` now carries the primary membership CTA near the top; copy separates local vs paid | Explicit **volunteer / propose-a-project** path |
| F14 | Timezone correct; open/completed/not-open states present; hybrid badge exists | Facts-first summary block; mode derived from **venue string** (`/hybrid/i.test(venue)`) rather than data |
| F21 | Search paginates; distinguishes request failure from zero results (audit) | Index key static pages so "Membership" resolves; deep-link to person/section |

### 2.3 Genuinely open — build work required

- **W0 Analytics** — `lib/analytics.tsx` is a no-op `AnalyticsProvider`; wired in `components/providers.tsx` but tracks nothing. No analytics dependency in `package.json`.
- **W2 Event facts model** — `events` table has no fee/eligibility/deadline/mode/skill/registrationStatus columns.
- **W4 IA** — `clubConfig.navigation.header` still has **9 equal-weight links**; no grouping.
- **W6 CMS content ownership** — no `achievements` table; no owner/reviewDate/expiresAt on any table; contacts still in `config/club.config.ts`.
- **W7 Discovery/polish** — login explainer + return-URL; brand logo min-size check; image optimization.

---

## 3. Workstreams

Each workstream lists concrete tasks with file targets, the finding IDs it closes, and acceptance criteria. Effort: **S** ≤ ½ day · **M** 1–3 days · **L** > 3 days.

---

### W0 — Measurement foundation (Phase 0, ships first, no users needed)

Closes: the research package §5.4 gap. Enables baseline for every other metric.

**Decision needed:** analytics provider. The SRS (`specs/001-multi-club-website/research.md`) already chose **PostHog (self-hostable)**; the research package suggests Plausible or GA4. Recommend PostHog to match the SRS and keep data self-hosted; fall back to Plausible if simplicity wins.

| # | Task | Files | Effort |
|---|------|-------|--------|
| W0.1 | Implement real provider behind `NEXT_PUBLIC_ANALYTICS_*` env; no-op when unset (keeps forks clean) | `lib/analytics.tsx`, `components/providers.tsx`, `.env.example` | M |
| W0.2 | Add page-view tracking per route | `lib/analytics.tsx` | S |
| W0.3 | Instrument the event set: `event_detail_view` (+slug), `register_start`, `register_complete`, `cta_click` (`sign_in`/`get_involved`/`join`), `nav_click`, `search_query`+`results_count`, `form_error`+field, `gallery_open`/`lightbox_open`, `404`/`og_missing` | events detail/register pages, `components/layouts/header.tsx`, `app/(public)/search/page.tsx`, contact + register forms, gallery client | M |
| W0.4 | Privacy: IP anonymisation on, no PII, no form contents to third parties | `lib/analytics.tsx` | S |
| W0.5 | Baseline report (2 weeks): home bounce, event→register conversion, top exits, mobile/desktop split, search zero-result rate | `scripts/` (new report script) | S |

**Acceptance:** analytics fire in dev with a test key; zero events when env unset; a written baseline with the §8 numbers filled in.

---

### W1 — Trust & correctness (P0)

| # | Task | Finding | Files | Effort |
|---|------|---------|-------|--------|
| W1.1 | Confirm no unverified stats/awards render; keep honest empty states | F1 | `app/(public)/page.tsx`, `app/(public)/achievements/page.tsx`, `scripts/seed.ts` | S |
| W1.2 | Enforce real event photos: reject `images/team/*` in galleries at write time (server), not just render time | F2 | `app/(public)/events/[slug]/page.tsx`, dashboard event editor, `lib/validators.ts` | M |
| W1.3 | Gallery: group into albums with date + link to event report; captions visible on touch | F2 | `app/(public)/gallery/*`, schema (album fields) | M |
| W1.4 | Verify `enableNewsletter:false` blocks the form at render; document fork behaviour | F3 | `app/(public)/blog/page.tsx`, `config/club.config.ts` | S |
| W1.5 | Verify Region/Section wording; add verified establishment date + college support | F15 | `app/(public)/about/page.tsx` | S |

**Acceptance:** every public metric/award has a date + definition + source, or is absent; no portrait is presented as event documentation; `pnpm test` + `pnpm typecheck` pass.

---

### W2 — Event facts & registration integrity (P0/P1)

**Schema migration (Drizzle) — the enabling change for F4/F5/F13/F14.**

Add to `events` in `lib/db/schema.ts`:

| Column | Type | Purpose |
|--------|------|---------|
| `fee` | `text` (e.g. "Free", "NPR 500") | F4/F13 |
| `eligibility` | `text` | F4 |
| `registrationDeadline` | `timestamp with tz` | F4/F5 |
| `mode` | enum `in_person \| online \| hybrid` | F4/F14 (replaces venue-string inference; keep `isOnline` for back-compat or migrate) |
| `skillLevel` | enum/text `beginner \| intermediate \| advanced \| all` | F13 |
| `registrationStatus` | enum `open \| closed \| full \| cancelled \| walk_in` | F5 (replaces ambiguous `registrationOpen` boolean logic) |

| # | Task | Files | Effort |
|---|------|-------|--------|
| W2.1 | Migration + enum + backfill from existing `isOnline`/`venue` | `lib/db/schema.ts`, `drizzle-kit generate` | M |
| W2.2 | Event detail: facts-first summary block (date/time NPT, mode, venue, fee, eligibility, deadline, skill, capacity); mode from `mode` not `venue` | `app/(public)/events/[slug]/page.tsx` | M |
| W2.3 | Events listing: show time, fee, skill in each row | `app/(public)/events/page.tsx` | S |
| W2.4 | Registration policy: derive from `registrationStatus` + `registrationDeadline`, not `registrationOpen` alone | `lib/events/registration-policy.ts` | M |
| W2.5 | Register page + form: render accurate closed/full/cancelled/walk-in states | `app/(public)/events/[slug]/register/*` | M |
| W2.6 | Registration action: field-level errors, error summary with focus-first-invalid, durable on-screen reference, capacity check atomic, case-insensitive guest dedupe, event-date guard | `lib/actions/registration.ts` | M |
| W2.7 | Email: include schedule/details; report delivery status separately from "registration saved" | `lib/email.ts`, register flow | M |
| W2.8 | Dashboard event editor: expose new fields | `app/(dashboard)/dashboard/events/[id]/page.tsx` | M |

**Acceptance:** a student can state when/where/cost/eligibility and whether they can walk in, entirely from public data; all public times are Asia/Kathmandu; confirmation is truthful and durable; delivery reported separately.

---

### W3 — Form controls & feedback (P1)

| # | Task | Finding | Files | Effort |
|---|------|---------|-------|--------|
| W3.1 | Resolve the Astryx boundary: either theme `AstryxTextInput` to meet 44–48px height, visible border, ≥15px label, AA placeholder contrast — or migrate text/email/password to native inputs using `ui.fieldControl` | F6 | `components/ui/input.tsx`, `components/ui/textarea.tsx`, `styles/ieee-theme.css`, `lib/design/ui.ts` | M |
| W3.2 | Add announced error summary + focus-first-invalid to contact and registration forms | F5/F6 | `app/(public)/contact/contact-form.tsx`, register form | M |
| W3.3 | Render-test the real controls (not just token contracts): measure height/border/contrast | F6 | new test file | S |

**Acceptance:** measured control height 44–48px, visible outline, labels ≥15px, placeholder contrast ≥4.5:1; errors announced.

---

### W4 — Navigation, IA & homepage (P1)

| # | Task | Finding | Files | Effort |
|---|------|---------|-------|--------|
| W4.1 | Collapse 9 links into the validated hierarchy: **Events · Get involved · Projects & updates · Our branch · Contact**; implement grouped/parent nav with keyboard support | F10 | `config/navigation.config.ts`, `config/club.config.ts`, `components/layouts/header.tsx` | M |
| W4.2 | Unify footer nav to one CMS source; consistent labels | F22 | `config/club.config.ts`, footer component | S |
| W4.3 | Homepage hero: authentic branch photo + caption; bring nearest confirmed event (or active notice) into the opening viewport | F11 | `components/marketing/home-hero.tsx`, `app/(public)/page.tsx` | M |
| W4.4 | Fix/verify event breadcrumb at 320px (no horizontal overflow) | F8 | `app/(public)/events/[slug]/page.tsx` | S |
| W4.5 | Tree-test the proposed hierarchy with users before locking it | F10/RQ5 | research instrument | — |

**Acceptance:** nav has a clear primary action; homepage answers "what is this / what's next / how do I join" above the fold; no 320px overflow on any route.

---

### W5 — Participation & authentic presentation (P1/P2)

| # | Task | Finding | Files | Effort |
|---|------|---------|-------|--------|
| W5.1 | Membership: explicit "volunteer / propose a project without paid membership" path | F12 | `app/(public)/membership/page.tsx` | S |
| W5.2 | Blog: real bylines (`posts.authorId`); relabel to "Student articles"/"Project write-ups"/"Event reports"; repo/demo links; drop peer-review implication | F17 | `app/(public)/blog/*`, `app/(public)/blog/[slug]/page.tsx` | M |
| W5.3 | Team: confirm term, split current/past, consistent crops, fix anchor offset under sticky header | F16 | `app/(public)/team/page.tsx` | S |
| W5.4 | About: verified history, establishment date, actual programmes | F15 | `app/(public)/about/page.tsx` | S |

---

### W6 — CMS & content ownership (P2/P3)

| # | Task | Finding | Files | Effort |
|---|------|---------|-------|--------|
| W6.1 | `achievements` table (date, recipient/team, awarding body, evidence URL, status) + public render + dashboard CRUD | F18 | `lib/db/schema.ts`, `app/(public)/achievements/page.tsx`, `app/(dashboard)/dashboard/*` | L |
| W6.2 | Content ownership: `ownerId` / `reviewDate` / `expiresAt` on time-sensitive records; surface in dashboard | F25 | `lib/db/schema.ts`, dashboard | L |
| W6.3 | Contacts + verified socials into CMS/settings; tap-to-call; distinguish branch vs college switchboard | F19 | `config/club.config.ts` → `siteSettings`, `app/(public)/contact/*` | M |
| W6.4 | Event facts editable by officers (depends on W2) | F4/F25 | dashboard event editor | M |

---

### W7 — Discovery & polish (P3)

| # | Task | Finding | Files | Effort |
|---|------|---------|-------|--------|
| W7.1 | Search: index key static pages ("Membership" → 1 result), deep-link to person/section | F21 | `lib/search.ts`, `app/(public)/search/page.tsx`, `app/api/search/route.ts` | M |
| W7.2 | Login: honest account explainer, preserve intended event return URL, recovery help | F20 | `app/(public)/login/*`, `middleware.ts` | S |
| W7.3 | Verify `/og-image.png` 200, single title template, sitemap live | F23 | `app/sitemap.ts`, `app/robots.ts`, metadata | S |
| W7.4 | Brand check: responsive logo min size/clear-space | F24 | `components/branding/*` | S |
| W7.5 | Image optimization: responsive delivery + stable aspect ratios for portraits | audit perf note | `next.config.ts`, image components | M |

---

### W8 — Accessibility hardening (continuous)

| # | Task | Finding | Files | Effort |
|---|------|---------|-------|--------|
| W8.1 | Verify gallery keyboard path + focus restore (already implemented) | F9 | `app/(public)/gallery/gallery-client.tsx` | S |
| W8.2 | Add scoped rendered checks: 320px overflow, menu reachability, gallery keyboard, Nepal event times, truthful success states | audit §"design-system follow-through" | `e2e/` | M |
| W8.3 | Manual a11y sweep of nav groups after W4.1 | F10 | — | S |

---

## 4. Sequenced plan

| Phase | Window | Workstreams | Exit criteria |
|-------|--------|-------------|---------------|
| **0 — Baseline** | Week 0–1 | W0; verify-and-close §2.1 items (F3/F7/F9/F23) | Analytics live; baseline metrics documented; remediated items closed with tests |
| **1 — Correctness** | Weeks 1–3 | W1, W2, W3, W4.1–W4.4 | P0/P1 correctness + core interactions done; event facts public; forms meet targets |
| **2 — Participation** | Weeks 3–7 | W5, W6, W4.5 tree test, W8 | Authentic content + IA validated by users; redesign variant chosen |
| **3 — Sustain** | Quarterly + annual | W7, W6.2 review cadence | Stale content purged; roadmap updated; re-test after major change |

**Parallelisation:** W0 and §2.1 verification run in parallel with W1/W3. W2 (schema) must land before W2.6–W2.8 and W6.4. W4.1 (nav) should follow the tree test if the team wants user validation before locking the hierarchy.

---

## 5. Research-execution track (non-engineering, runs alongside)

Engineering must not wait on users for the §2.1/§2.2 fixes, but the studies decide what comes after.

| Instrument (research package §) | Answers | Feeds |
|--------------------------------|---------|-------|
| Analytics + 2-week baseline (§5.4) | RQ1, RQ2 | Confirms severity of F11/F13/F14 |
| Moderated usability test T1–T5 (§5.3) | RQ1–RQ4 | Confirms P0/P1; measures post-fix improvement |
| Generative interviews (§5.2) | RQ3, RQ4, RQ6 | Prioritises W5/W6 |
| Survey + tree test (§5.1/§5.5) | RQ5 | Validates W4.1 hierarchy before locking |
| A/B homepage/nav | RQ1, RQ5 | Picks the W4.3/W4.1 variant |
| Officer interview + annual content audit | RQ6 | Drives W6.2 cadence |

---

## 6. Testing strategy

- **Unit (Vitest):** `registration-policy` state machine (open/closed/full/cancelled/walk-in × deadline × past/future), event time formatter (Nepal pinning), search ranking/zero-result distinction.
- **E2E (Playwright):** register flow to truthful confirmation; gallery keyboard + focus restore; 320px no-overflow sweep; menu Escape + focus return; search "Membership" returns ≥1.
- **Rendered checks:** real control height/border/contrast (W3.3); truthful success states.
- **Gate:** `pnpm typecheck` + `pnpm test` + `pnpm test:e2e` green before each phase exit.

---

## 7. Definition of done & success metrics

Reused from research package §8, with owners:

| Metric | Baseline (Wk 2) | Target | Owner |
|--------|-----------------|--------|-------|
| Homepage task success (T1) | measure | ≥ 85% | Design |
| SUS (post-usability) | — | ≥ 70 (goal 80) | Design |
| Event detail → register completion | measure | ≥ 60% | Web |
| Search zero-result rate | measure | < 10% | Web |
| Verified-content coverage (metrics/awards/photos) | 0% | 100% before launch | Content |
| 404 / missing-OG incidents | measure | 0 | Web |
| Mobile overflow @320px | 1 route | 0 routes | Web |

**Phase is done when:** acceptance criteria met, tests green, analytics events firing, and the relevant research instrument has confirmed or refuted the finding.

---

## 8. Relationship to the existing spec tasks

`specs/001-multi-club-website/tasks.md` covers **feature completeness** (missing pages, edge cases, test infra) — all 12 tasks are checked as done in the current build (login, profile, registration, gallery dashboard, error boundaries, rate limiting, Vitest, Playwright). This plan is the **next layer**: quality, trust, participation, and maintainability, driven by the audit and research. It does not replace `tasks.md`; it extends it. Recommended: add a `specs/002-public-readiness/` folder mirroring this plan if the team wants spec-kit tracking, or keep this doc as the living tracker and update the §2 status column as items close.

---

## 9. Risks & watch-items

| Risk | Impact | Mitigation |
|------|--------|------------|
| Research backlog status drifts from code | Re-work / mis-prioritisation | §2 is the source of truth; update it on every merge |
| `AstryxTextInput` theming fights the design tokens | Forms stay non-compliant | W3.1 decides once: theme Astryx **or** migrate to native + `ui.fieldControl` |
| Schema migration touches live event data | Data loss / wrong times | Backfill from `isOnline`/`venue`; keep `isOnline` until W2 verified; test migration on a copy |
| IA change before tree test | Churn | Sequence W4.1 after the tree test if user validation is desired |
| Analytics adds third-party PII risk | Privacy/compliance | Self-host PostHog; IP anon; never send form contents |
| No named content owner | Stale content returns | W6.2 makes ownership a schema field, reviewed annually |

---

*This plan is a living document. Update §2 status and §7 baselines as workstreams complete. Engineering closes the backlog; research proves which closures mattered.*
