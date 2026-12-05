# IEEE NCIT — User Research Package

**Date:** 11 October 2026
**Author role:** User Experience Researcher (engagement)
**Status:** Draft for stakeholder review
**Companion document:** `docs/audits/public-ui-ux-2026-10-06.md` (expert heuristic audit, 6 Oct 2026)

---

## 0. How to read this document

The 6 October audit is an **expert heuristic inspection** — it tells us what a trained reviewer sees. It is *not* user research: no students, parents, recruiters, or officers were observed, interviewed, or measured. This package closes that gap. It is the connective tissue between "we think these are problems" and "we know, because we asked the people who use the site."

Three things to keep straight:

- **Findings backlog (§6)** = the audit's issues, re-expressed as research-backed, owner-assigned actions with priority, effort, and acceptance criteria. Each item names the study that will *confirm or refute* it.
- **Research instruments (§5)** = the actual surveys, interview guides, test scripts, and analytics plan you run to get that evidence.
- **Personas & journeys (§4)** = who "all public visitors" really are, and the paths they try to walk.

> Nothing here replaces the audit. Everything here makes the audit *decidable* — so the branch spends engineering time on problems that are real, not just plausible.

---

## 1. Executive summary

The IEEE NCIT site is a broad, brand-consistent public site with a working CMS. Its single biggest risk is **not visual polish — it is trust and task clarity**. A first-time visitor cannot reliably answer seven questions (§4.3), and several surfaces currently imply facts the data cannot support.

**Top 3 things research must confirm before more build work:**

1. **Does the homepage convince a newcomer to act?** The hero is text-only with empty desktop space and real activity below the fold (audit §"Structural", Homepage). We suspect this suppresses sign-up intent — but only a usability test with real first-years will tell us.
2. **Can a student complete "attend an event" end to end?** Event time-zone errors, misleading registration states, and weak form controls (audit Findings 4–5) suggest friction. Measured task-completion will quantify it.
3. **Do visitors trust the branch?** Unverified stats, awards, and mis-contextualised photos (audit Findings 1–3) are credibility landmines for parents and recruiters especially.

**Recommended immediate move (no users required):** ship the analytics instrumentation in §5.4 this week. You cannot prioritise research findings you cannot measure. Baseline first, study second.

**Why "all public visitors" matters:** the same site serves a 17-year-old deciding where to spend free time, a parent vetting an extracurricular, and a company scout judging partnership worth. Their success criteria differ; the IA and content must serve all three without diluting any.

---

## 2. Research strategy

### 2.1 Research questions

| # | Question | Type | Answered by |
|---|----------|------|-------------|
| RQ1 | Can a first-time visitor understand what IEEE NCIT is and decide to engage within 60 seconds? | Evaluative | Usability test, analytics (bounce/time-on-home) |
| RQ2 | Can a visitor register for and attend a real event without confusion or error? | Evaluative | Usability test, analytics (funnel) |
| RQ3 | What actually stops a student from joining / participating? | Generative | Interview, survey |
| RQ4 | Do visitors (esp. parents/recruiters) find the branch credible and current? | Generative + Evaluative | Interview, content-trust probe |
| RQ5 | Is the navigation hierarchy scannable and does it match visitor mental models? | Evaluative | Tree test (survey), usability test |
| RQ6 | Which public content is stale, unverified, or missing from the officer's view? | Generative | Officer interview, content audit |

### 2.2 Method mix

We use a **mixed-methods** approach so quantified signal and human context cross-check each other:

| Phase | Method | Sample | Output |
|-------|--------|--------|--------|
| 0 | Analytics instrumentation + 2-week baseline | All visitors (anonymised) | Funnel, engagement, error data |
| 1 | Moderated usability testing | 5–8 students (new + senior) | Task success, SUS, verbatim pain points |
| 1 | Generative 1:1 interviews | 6–8 students + 2 officers | Motivations, barriers, mental models |
| 2 | Quantitative survey + tree test | 60–120 respondents | Prioritised needs, IA validation |
| 2 | A/B test (homepage / nav redesign) | Live traffic split | Which variant converts better |
| 3 | Quarterly metric review + annual content audit | Officers | Living roadmap, stale-content purge |

### 2.3 Principles

- **Evidence before redesign.** Fix correctness and task clarity (audit "First: correctness") before any broad visual refresh. Research validates which fixes matter.
- **Honesty is a feature.** Never ship a claim, stat, or photo the branch cannot evidence. Research tests how fast distrust appears.
- **Accessibility is non-negotiable.** WCAG 2.0 Level A minimum, AA contrast in practice. Keyboard operability and announcements are test items, not afterthoughts.
- **Privacy by default.** Student visitors are adults (18+ at NCIT), but we still collect only what we need, anonymise analytics, and never put personal data in third-party trackers. See §8.
- **Brand fidelity.** IEEE Blue / Navy / Cyan roles and the Figtree+M Montserrat stack stay; research informs *structure and copy*, not the brand system.

---

## 3. Who we are researching (audience framing)

"All public visitors" decomposes into five segments. The first two are primary (highest volume + highest stake); the rest are secondary but high-credibility-impact.

| Segment | Goal on site | What they fear | Why they matter |
|---------|--------------|----------------|-----------------|
| Prospective first-year student | "Is this for me? What's on? How do I show up?" | Wasted time, looking naïve, unclear cost | Core growth funnel |
| Senior / curious student | "What projects can I join? Who does cool work?" | Irrelevance, no clear path in | Retention + project pipeline |
| Parent / guardian | "Is this a real, safe, worthwhile group?" | Scams, stale/unserious orgs | Gatekeeper of participation |
| Industry recruiter / partner | "Are these students worth partnering with?" | Unverifiable claims, no outcomes | Sponsorship + opportunities |
| IEEE Section / academic advisor | "Is the branch compliant and active?" | Missing affiliation, inactivity | Governance |

---

## 4. Personas & journey maps

### 4.1 Persona — Aarav, prospective first-year (primary)

- **Background:** Just started at NCIT, interested in electronics/software, overwhelmed by clubs.
- **Motivations:** Learn practical skills, meet people, pad his résumé honestly.
- **Tech comfort:** High. Mobile-first (Android).
- **Goals:** Understand IEEE NCIT in one visit; find a near event; know if paid membership is required.
- **Frustrations (hypothesised):** Long text hero, buried "join" action, event times that look wrong, no clear "do I need to pay?"
- **Success moment:** Leaves the site knowing the next event date, that he can attend without paying, and how to sign up.

### 4.2 Persona — Sita's mother, parent gatekeeper (secondary, credibility)

- **Background:** Wants her daughter in serious, safe extracurriculars.
- **Motivations:** Verify legitimacy, see real activity, confirm adult supervision.
- **Tech comfort:** Medium. Desktop.
- **Frustrations (hypothesised):** Awards with no evidence, photos that don't match captions, no establishment date or college link.
- **Success moment:** Sees a dated, sourced record of real activities and a verifiable college/IEEE affiliation.

### 4.3 Persona — Rohan, local industry recruiter (secondary, partnership)

- **Background:** Scouts student groups for internships/sponsorship.
- **Motivations:** Evidence of real output (projects, events, outcomes).
- **Frustrations (hypothesised):** Generic "Research & Technical Series" labels, no bylines, no repositories/demos, unverified metrics.
- **Success moment:** Finds concrete project write-ups with outcomes and links he can trust.

### 4.4 Persona — Anjali, senior student explorer (primary)

- **Background:** Second/third year, wants to lead a project.
- **Motivations:** Find a team, see past projects, understand officer roles.
- **Frustrations (hypothesised):** Team page doesn't distinguish current vs past; no "propose a project" path; inconsistent photo crops.
- **Success moment:** Identifies the current project lead and an open call for contributors.

### 4.5 Journey map A — "Should I join?" (Aarav)

| Stage | Actions | Thoughts | Pain points | Opportunity |
|-------|---------|----------|-------------|-------------|
| Discover | Lands on `/` from college notice | "What even is this?" | Text-only hero, empty right side, real info below fold | Authentic photo + one participation CTA above fold |
| Understand | Reads About | "Ok, tech club. But do I fit?" | Repetitive vision/mission; "Regional Section" mislabels Region 10 | Verified history + "who can join" |
| Evaluate cost | Opens Membership | "Do I have to pay?" | Action buried at y≈2929 on mobile; paid vs local unclear | Separate local participation from paid IEEE membership; action near top |
| Decide | Looks for next event | "When's the next thing?" | Upcoming sorted furthest-first; no time/fee/skill shown | Nearest event first + facts summary |
| Act | Tries to sign up | "How do I actually join?" | Login says "college account" but is local creds; no recovery help | Honest account explainer + return-URL preservation |

### 4.6 Journey map B — "Attend my first event" (Aarav)

| Stage | Actions | Pain points | Opportunity |
|-------|---------|-------------|-------------|
| Find | `/events` filter | Changing date filter drops category filter | Independent, resettable filters |
| Read | Event detail | Huge art, short overview; hybrid labelled in-person; time shows wrong zone (≈5h45m off) | Facts-first layout; explicit Asia/Kathmandu time |
| Register | `/events/[slug]/register` | Generic errors; "instant email" promised but unverified; closed≠walk-in conflated | Per-event status; truthful confirmation; field-level errors |
| Confirm | Post-submit | No durable on-screen reference; email delivery unverified | On-screen summary + separate delivery status |
| Attend | Show up | — | Pre-event reminder (future) |

### 4.7 Journey map C — "Are they legit?" (Sita's mother / Rohan)

| Stage | Actions | Pain points | Opportunity |
|-------|---------|-------------|-------------|
| Scan credibility | Home + Achievements | 140+ members / 48+ events / 8 awards with no source or date | Approved, dated, sourced metrics only |
| Check photos | Gallery | Member portraits used as "event documentation" | Real albums, captions on mobile, permission |
| Verify affiliation | About/Footer | "Regional Section" mislabels Region 10; social links unverified/empty | Correct "IEEE Region 10" / "Nepal Section"; verified links |
| Look for proof | Blog/Projects | Generic tutorials as "Technical Publications"; all "Branch Admin" byline | Real bylines, "Student articles", repo/demo links |

---

## 5. Research instruments (ready to run)

### 5.1 Screener survey (recruitment)

*Goal: fill quotas for usability tests + interviews. ~10 questions, 2 minutes.*

1. Are you currently an NCIT student? (Year: 1 / 2 / 3 / 4 / Alumni / Not a student)
2. Have you visited the IEEE NCIT website before? (Yes / No / Not sure)
3. Have you attended an IEEE NCIT event? (Yes / No)
4. Are you (or is your child) a prospective member? (Self / Parent of student / Neither)
5. Device you'd use to browse: (Phone / Laptop / Both)
6. Comfort with English site content: (Low / Medium / High)
7. Willing to do a 30-min recorded session for a small incentive? (Yes / No)
8. *(Parent/recruiter track)* Role: (Parent/guardian / Industry / Academic / Other)

**Quotas:** 5–8 students (≥3 first-years), 2 officers, optional 1–2 parents/recruiters.

### 5.2 Generative interview guide (45–60 min, 1:1)

*Warm-up:* Walk me through how you first heard about IEEE NCIT.
*Awareness & mental model:* When you hear "IEEE Student Branch," what do you expect?
*Motivations:* What would make a campus group worth your time? What turns you off?
*Decision criteria:* What would convince you (or your child) to join? What would make you leave?
*Content trust:* Show home + achievements. What makes you trust or distrust this? (probe photos, stats, awards)
*Event experience:* Tell me about the last event you considered. What stopped or helped you attend?
*Join barriers:* What's unclear about joining or paying? Where would you go for help?
*Closing:* If you had a magic wand, what's the one thing this site should do?

Record verbatim; tag to RQ2/RQ3/RQ4. No leading on "problems" — let them surface.

### 5.3 Moderated usability test script (30 min, think-aloud)

**Pre:** Consent + screen record. SUS administered after.

| # | Task (scenario) | Success criterion | Metric |
|---|-----------------|-------------------|--------|
| T1 | "You're a new student. In one minute, tell me what IEEE NCIT is and whether you'd engage." | Can state purpose + at least one action | Time, confidence (1–5) |
| T2 | "Find the next event you could actually attend. Tell me when, where, cost." | Names nearest event + time/cost correctly | Completes? errors? |
| T3 | "Register for that event as a guest." | Reaches confirmation with truthful state | Completes? time? errors? |
| T4 | "You're a parent. Is this a real, active group? Show me evidence." | Points to dated/sourced proof | What they trust/distrust |
| T5 | "Where would you go to propose or join a project?" | Finds Team/Get-involved or states missing | Recovery behaviour |

**Measures:** task completion (binary), time-on-task, error count, SEQ (single-ease question 1–7) per task, post-SUS (target ≥70, goal 80), verbatim confusion quotes.

### 5.4 Analytics & event-tracking plan (ship first — Phase 0)

Use a **privacy-respecting** analytics tool (Plausible or GA4 with IP anon + no PII). Track these events:

| Event | Why |
|-------|-----|
| `page_view` (per route) | Engagement, bounce |
| `event_detail_view` + `event_slug` | Interest vs attendance gap |
| `register_start` / `register_complete` | Funnel drop-off (T2→T3) |
| `cta_click` (`sign_in`, `get_involved`, `join`) | Homepage CTA efficacy |
| `search_query` + `results_count` | Discovery gaps (e.g. "Membership" → 0) |
| `form_error` (`contact`, `registration`) + field | Which fields fail |
| `gallery_open` / `lightbox_open` | Media engagement |
| `404` / `og_missing` | Discovery/SEO health |
| `nav_click` (per item) | IA usage vs equal-weight assumption |

**Baseline report (2 weeks):** home bounce, event→register conversion, top exit pages, mobile vs desktop split, search zero-result rate. This *quantifies* several audit hypotheses before any study.

### 5.5 On-site feedback micro-survey

A persistent, dismissible "Was this page helpful? Yes / No / Tell us why" on key pages (`/`, `/membership`, `/events`, `/contact`). Feeds RQ1/RQ4 cheaply and continuously.

---

## 6. Synthesized actionable findings backlog

Derived from the 6 Oct audit, re-expressed for action. **Priority:** P0 (block publication) · P1 (pre-launch) · P2 (fast-follow) · P3 (backlog). **Effort:** S ≤½ day · M 1–3 days · L >3 days. **Status** reflects code inspection on 11 Oct 2026. **Confirm via** maps to §5 instruments.

> Some Oct 6 findings (mobile menu scroll/Escape/focus, newsletter flag, gallery keyboard, several form/feedback states) appear **already remediated in code** (header `aria-expanded`/`aria-controls`, `max-h` scroll, `enableNewsletter:false`, gallery controls). They are marked *Remediated — verify*, not re-flagged as open.

### 6.1 Master backlog

| ID | Theme | Finding (from audit) | Pri | Effort | Owner | Status | Confirm via | Acceptance criteria |
|----|-------|----------------------|-----|--------|-------|--------|-------------|----------------------|
| F1 | Trust | Unverified stats/awards (140+ members, 48+ events, 8 awards, no source/date) | P0 | M | Content Lead + Chair | Open | Interview C, Survey | Every public metric has date, definition, source; awards have recipient/body/evidence or are hidden |
| F2 | Trust | Gallery uses member portraits as "event documentation" | P0 | M | Content Lead | Open (partial remediated) | Usability T4, Interview | Real event photos with captions; portraits only on roster |
| F3 | Trust | Newsletter "confirmed" with nothing saved | P0 | S | Web Officer | **Remediated** (`enableNewsletter:false`) | Analytics | Form hidden until real provider; truthful states |
| F4 | Participation | Event time-zone wrong (~5h45m off, server zone vs NPT) | P0 | M | Web Officer | Open | Usability T2/T3 | All public times explicit Asia/Kathmandu; UTC kept for calendar |
| F5 | Participation | Misleading registration states; closed≠walk-in; "instant email" unverified | P0 | M | Web Officer | Open | Usability T3 | Per-event status (open/closed/full/cancelled/walk-in); truthful confirmation; delivery reported separately |
| F6 | Interaction | Form controls weak (no borders, 26px tall, 14px labels, low-contrast placeholder) | P1 | M | Design + Web | **Remediated** (shared `ui.*` recipes) | Usability T3, Analytics `form_error` | 44–48px targets, visible outlines, ≥15px labels, AA contrast, announced errors |
| F7 | Mobile/IA | Short-screen menu previously cut off lower items | P1 | S | Web Officer | **Remediated** (viewport-bound scroll + Escape + focus) | Usability T1 | Menu reachable ≤320px; Escape closes; focus returns |
| F8 | Mobile | Event breadcrumb overflow at 320px (346px doc width) | P1 | S | Web Officer | Open (evidence JSON) | Analytics, manual 320px | No horizontal overflow at 320px on event detail |
| F9 | Accessibility | Gallery keyboard operability | P1 | M | Web Officer | **Remediated** (button thumbs, focus trap, labels) | Manual a11y, Usability | Full keyboard path; focus restored |
| F10 | IA | 9 equal-weight nav links; buried join; repeated chrome | P1 | M | Design + Content | Open | Tree test, Survey RQ5 | Candidate hierarchy validated: Events · Get involved · Projects & updates · Our branch · Contact |
| F11 | Homepage | Text-only hero, empty desktop side, real activity below fold | P1 | M | Design + Content | Open | Usability T1, A/B | Authentic photo + 1 CTA above fold; nearest event visible |
| F12 | Membership | Action buried (y≈2929 mobile); paid vs local unclear | P1 | M | Content + Web | Open | Usability T5, Interview | Action near intro; local vs paid separated; volunteer path clear |
| F13 | Events | Upcoming sorted furthest-first; filters reset; no time/fee/skill | P2 | M | Web Officer | Open | Usability T2, Analytics | Nearest-first; independent filters + reset; key facts listed |
| F14 | Event detail | Huge art, short overview; hybrid shown in-person | P2 | M | Web + Content | Open | Usability T2 | Facts-first; correct mode label |
| F15 | About | Repetitive; "Regional Section" mislabels Region 10 | P2 | S | Content | Open | Interview C | Correct "IEEE Region 10" / "Nepal Section"; verified history |
| F16 | Team | Term freshness; inconsistent crops; anchor offset under sticky header | P2 | S | Content + Web | Open | Interview (Anjali) | Confirmed term; current/past split; consistent crops; anchor offsets |
| F17 | Blog | Generic "Technical Publications"; all "Branch Admin" byline; implies peer-review | P2 | M | Content | Open | Interview (Rohan) | Real bylines; honest labels; repo/demo links; no false IEEE-peer-review claim |
| F18 | Achievements | No evidence-backed CMS model | P2 | L | Web + Content | Open | Officer interview | CMS records with date/recipient/body/evidence |
| F19 | Contact | Branch contacts in code; ownership unverified; no tap-to-call | P2 | M | Content + Web | Open | Interview C | Confirmed contacts; branch vs college switchboard; tap-to-call |
| F20 | Login | "College account" but local creds; no provisioning/recovery help | P2 | S | Web Officer | Open | Usability T1 | Honest account explainer; return-URL preserved; recovery help |
| F21 | Search | "Membership" suggested but 0 results; profile links to roster top; failures→empty | P2 | M | Web Officer | Open (partial) | Analytics `search_query` | Index key pages; deep-link; distinguish failure vs zero |
| F22 | Footer | Home 5 links vs Membership 11; inconsistent labels | P3 | S | Web Officer | Open | Tree test | One CMS nav source; consistent labels |
| F23 | Discovery | `/og-image` 404; duplicate title suffix; no sitemap/robots | P3 | S | Web Officer | **Remediated** (OG/sitemap/robots added per audit) | Analytics `404`/`og_missing` | Real OG image; single title template; sitemap live |
| F24 | Brand | Master Brand logo 81px, hidden < desktop; possible <100px min | P3 | S | Design | Open | Manual brand check | Verify responsive logo min size/clear-space vs IEEE guidance |
| F25 | CMS | Achievements/contact/event-facts not editable; no content owner/review date | P3 | L | Web + Officers | Open | Officer interview | Editable verified content; named owner + review/expiry |

### 6.2 How to read priority vs research

- **P0/P1** are mostly *correctness & core interaction* — research (esp. Usability T2/T3/T4 and Analytics funnel) confirms severity and measures post-fix improvement.
- **P2** are *participation & authentic presentation* — generative Interview + Survey tell us which to do first.
- **P3** are *maintenance & discovery* — Tree test + Analytics justify effort.

**Do not start a broad visual redesign until F1–F5 and F10–F12 are resolved and verified.** Research exists to prove those are the right calls.

---

## 7. Research roadmap & cadence

| Phase | Window | Activities | Exit criteria |
|-------|--------|------------|---------------|
| **0 — Baseline** | Week 0–2 | Ship §5.4 analytics; 2-week baseline report; fix F3/F6/F7/F9/F23 if not already | Analytics live; baseline metrics documented |
| **1 — Listen** | Weeks 1–3 | 5–8 usability tests (§5.3) + 6–8 interviews (§5.2); recruit via §5.1 | RQ1–RQ4 answered; P0/P1 severity confirmed |
| **2 — Decide** | Weeks 3–7 | Survey + tree test (§5.2/§5.5, n≈60–120); A/B homepage/nav; content-trust sprint (F1/F2/F15/F17) | RQ5/RQ6 quantified; redesign variant chosen; verified-content coverage ↑ |
| **3 — Sustain** | Quarterly + annual | Metric review; refresh personas; annual content audit (F25); re-test after major changes | Stale content purged; roadmap updated |

**Recruitment:** NCIT student societies, class groups, and the branch's own channels. Incentive: small (e.g. canteen voucher) — enough to show respect, not enough to bias.

**Sample sizes:** usability 5–8 (saturation typical by 5); interviews 6–8; survey 60+ for segment splits, 100+ preferred.

---

## 8. Success metrics

| Metric | Baseline (establish Wk 2) | Target |
|--------|---------------------------|--------|
| Homepage task success (T1 "what is it / would you engage") | measure | ≥ 85% |
| SUS (post-usability) | — | ≥ 70 (goal 80) |
| Event detail → register completion | measure | ≥ 60% |
| Search zero-result rate | measure | < 10% |
| Verified-content coverage (metrics/awards/photos) | 0% (demo only) | 100% before public launch |
| 404 / missing-OG incidents | measure | 0 |
| Mobile horizontal overflow @320px | 1 route (event) | 0 routes |

---

## 9. Ethics & privacy appendix

- **Consent:** recorded sessions require explicit opt-in; participants may stop anytime.
- **Anonymity:** analytics are anonymised; no names, emails, or form contents reach third-party trackers. `enableGuestRegistration` data stays server-side and access-controlled.
- **Minors:** NCIT entrants are typically 18+; if any under-18 participant appears, require parental consent.
- **Honesty in research, honesty on site:** we will not coach participants toward "finding" problems, and we will not ship unverifiable claims to "look better" in studies.
- **No dark patterns:** CTAs and confirmation states must be truthful (directly addresses F3/F5).
- **Data retention:** raw recordings kept ≤ 12 months, then deleted; summaries retained for the roadmap.

## 10. References

- Companion audit: `docs/audits/public-ui-ux-2026-10-06.md`
- IEEE Brand Experience (digital style guide): https://brand-experience.ieee.org/guidelines/digital/
- IEEE Student Branches: https://students.ieee.org/student-branches/
- WCAG 2.2 Contrast (Minimum): https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
- W3C Modal Dialog pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
- W3C Form feedback: https://www.w3.org/WAI/tutorials/forms/notifications/
- Source evidence (audit): `scripts/seed.ts`, `app/(public)/page.tsx`, `app/(public)/achievements/page.tsx`, `app/(public)/gallery/gallery-client.tsx`, `app/(public)/events/[slug]/page.tsx`, `app/(public)/events/[slug]/register/page.tsx`, `lib/actions/registration.ts`, `lib/email.ts`, `components/ui/input.tsx`, `components/layouts/header.tsx`, `config/club.config.ts`.

---

*This package is a living document. Update §6 status and §8 baselines as studies complete. Research turns the audit from opinion into evidence.*
