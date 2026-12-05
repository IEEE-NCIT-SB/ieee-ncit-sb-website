# IEEE NCIT — Independent Verification of the Research & Plan Docs

**Date:** 11 October 2026
**Author role:** Delivery lead (engineering verification pass)
**Method:** direct inspection of the working tree at commit `6214178` + `pnpm typecheck` + `pnpm test`
**Scope:** verify every status claim in `user-research-package-2026-10-11.md` §6 and
`implementation-plan-2026-10-11.md` §2 against the code as it actually is.

---

## 1. Environment baseline (measured)

| Check | Result |
|-------|--------|
| `pnpm typecheck` (`tsc --noEmit`) | **Pass** — no errors |
| `pnpm test` (`vitest run`) | **Pass** — 3 files, 15 tests |
| Postgres reachable at `localhost:5432` | **Yes** |
| `node_modules` installed (next binary present) | **Yes** |

The build is healthy. The plan's premise — that the remaining work is quality, not
repair — holds.

---

## 2. Claims confirmed ACCURATE

### 2.1 "Remediated — verify" items (plan §2.1)

| ID | Claim | Evidence in code | Verdict |
|----|-------|------------------|---------|
| F3 | Newsletter disabled | `config/club.config.ts` → `features.enableNewsletter: false` | ✅ Confirmed |
| F7 | Mobile menu a11y done | `components/layouts/header.tsx`: `aria-expanded`, `aria-controls="primary-mobile-navigation"`, `max-h-[calc(100svh-5rem)] overflow-y-auto`, Escape handler + `menuButtonRef.current?.focus()`, `h-11 w-11` targets | ✅ Confirmed |
| F23 | robots/sitemap/OG added | `app/robots.ts`, `app/sitemap.ts` exist; `public/og-image.png` present (25,993 bytes) | ✅ Confirmed |
| F1 (awards) | Honest empty state | `app/(public)/achievements/page.tsx` renders "No recognition records are published yet"; `app/(public)/page.tsx` excludes stats via `ne(homepageSections.type, "stats")` | ✅ Confirmed |
| F15 (wording) | No "Regional Section" | `grep -r "Regional Section" app/` → **0 matches** | ✅ Confirmed |
| F17 (byline) | No "Branch Admin" | `grep -r "Branch Admin" app/` → **0 matches**; `posts.authorId` exists in schema | ✅ Confirmed |
| F13 (sort+filters) | Nearest-first + filter preservation | `app/(public)/events/page.tsx`: CASE-based ordering puts upcoming first; `eventFilterHref()` re-emits the other filter | ✅ Confirmed (the "add time/fee/skill to listing" half remains open — see §3) |
| F6 | Astryx boundary unresolved | `lib/design/ui.ts` defines `ui.fieldControl`, **but** `components/ui/input.tsx` routes text/email/password through `AstryxTextInput`; only the `file` branch uses the recipe | ✅ Confirmed — the plan's §2.2 warning is correct |

### 2.2 "Genuinely open" items (plan §2.3)

| Item | Evidence | Verdict |
|------|----------|---------|
| W0 analytics is a stub | `lib/analytics.tsx` = 15 lines, `AnalyticsProvider` returns `<>{children}</>`; wired in `components/providers.tsx`; no analytics dep in `package.json` | ✅ Confirmed |
| W2 no event-fact columns | `lib/db/schema.ts` `events` table has `venue`, `isOnline`, `maxAttendees`, `registrationOpen` — **no** `fee`, `eligibility`, `registrationDeadline`, `mode`, `skillLevel`, `registrationStatus` | ✅ Confirmed |
| W4 nav = 9 equal links | `clubConfig.navigation.header` has exactly 9 flat entries; `header.tsx` renders them as equal-weight flex items | ✅ Confirmed |
| W6 no achievements table / no ownership | No `achievements` table in schema; no `ownerId`/`reviewDate`/`expiresAt` on any table; contacts live in `config/club.config.ts` | ✅ Confirmed |
| F14 mode inferred from venue string | `app/(public)/events/[slug]/page.tsx` → `const isHybrid = /hybrid/i.test(event.venue ?? "")` | ✅ Confirmed |

---

## 3. Claims that are INCOMPLETE or now stale

- **F21 (search)** is marked "Open (partial)" in the research package. In fact
  `lib/search.ts` **already** indexes key static pages via a `publicPages` array
  (`membership`, `about`, `contact`, `team`, `gallery`) with a term list — so
  "Membership" resolves. Only *deep-linking to a person/section* and *failure vs
  zero-result distinction* remain. **Doc understates progress.**
- **F13** — the plan correctly notes only the "listing facts" half remains, but the
  research package still shows F13 as fully Open. **Docs disagree with each other.**

---

## 4. Issues NOT covered by either document (new findings)

These matter specifically for the user's stated goal of **reusing the base for other
societies (multi-tenant / rebrandable)**.

### 4.1 Dead, contradictory theme file
`config/theme.tokens.ts` declares **Inter** fonts and a **different palette**
(`secondary: #009CA6`, `accent: #FFB81C`) that contradicts `DESIGN-SYSTEM.md`
(Figtree/Montserrat, cyan `#00B5E2`). It also duplicates `config/theme.config.ts`.
It is a rebranding hazard: a forker may edit it and see no effect.

### 4.2 Tenant identity hardcoded into shared components
Rebranding requires editing component source, not config:

| File | Hardcoded tenant content |
|------|--------------------------|
| `components/layouts/header.tsx` | branch title suffix `" Student Branch"`; IEEE corporate nav (`IEEE.org`, `IEEE Xplore Digital Library`, `IEEE Standards`, `IEEE Spectrum`, `More Sites`); `title="Search IEEE NCIT"` |
| `components/layouts/footer.tsx` | tagline "A student community at NCIT for learning, building, and sharing technology."; `IEEE_FOOTER_LINKS` + `IEEE_SOCIAL` arrays; `/images/ieee/footer-bkg.png` |
| `components/marketing/home-hero.tsx` | eyebrow "IEEE NCIT Student Branch"; inline SVG org diagram hardcodes "Nepal Section", "Region 10", "Nepal College of Information Technology" **and raw hex** `#00629b` / `#00b5e2` / `#002855` instead of tokens |
| `app/(public)/events/[slug]/page.tsx` | "Organized by IEEE NCIT Student Branch (STB98471)", "Balkumari, Lalitpur, Nepal", "NCIT Campus", "Region 10 (Asia-Pacific) · Nepal Section", share title `"… - IEEE NCIT Student Branch"` |
| `app/(public)/events/page.tsx` | eyebrow "What's happening at IEEE NCIT" |
| `lib/search.ts` | "IEEE NCIT Student Branch" in result descriptions |

### 4.3 Theming is already 90% centralised (good news)
Every brand colour resolves from `:root` custom properties in
`styles/tokens/colors.css` (`--ieee-blue`, `--ieee-navy`, `--ieee-cyan`) and the
`--site-*` role set, bridged to Tailwind in `app/globals.css` `@theme inline`.
**Consequence:** a runtime `<style>:root{--ieee-blue: …}</style>` override injected
from tenant config is sufficient to re-skin the entire public site + admin — no CSS
edits needed. The remaining gap is only the raw hex in the hero SVG (§4.2).

---

## 5. Bottom line

- The research package and implementation plan are **substantially accurate**. Every
  "Open"/"Remediated" status we could test matched the code.
- Two status rows are **stale in the research package** (F13, F21) and one internal
  disagreement exists between the two docs (F13).
- The documents **miss the single biggest obstacle to the user's multi-tenant goal**:
  tenant identity is baked into shared components (§4.2) and a contradictory dead
  theme file exists (§4.1).
- The CSS-variable architecture (§4.3) makes the fix cheap and high-leverage.

**Recommended:** treat the tenant/rebrand layer as a P0 workstream alongside W0/W2 —
it is not in either document but is the user's primary requirement.
