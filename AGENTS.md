# AGENTS.md — IEEE NCIT Student Branch

Guidance for AI agents and contributors working on this repo. Follow IEEE digital brand rules first; map them to this codebase’s tokens and components second.

## Source of truth (official IEEE)

- Branding & visual elements (color, type, images, “IEEE” lettering, buttons):  
  https://brand-experience.ieee.org/guidelines/digital/style-guide/branding-visual-elements/
- Color palette section:  
  https://brand-experience.ieee.org/guidelines/digital/style-guide/branding-visual-elements/#colorpalette
- Button design guidelines:  
  https://brand-experience.ieee.org/guidelines/digital/style-guide/branding-visual-elements/button-design-guidelines/
- Global page elements (header / footer / Master Brand / search):  
  https://brand-experience.ieee.org/guidelines/digital/style-guide/global-page-element-and-branding-requirements/
- Digital guidelines hub:  
  https://brand-experience.ieee.org/guidelines/digital/
- Accessibility objective: WCAG 2.0 Level A (prefer AA contrast 4.5:1 for normal text in practice)

When IEEE Brand Experience and this repo disagree on **brand identity**, prefer IEEE. When they disagree on **implementation details already shipped here** (e.g. Figtree/Montserrat stack), preserve existing patterns unless the task is an explicit brand/font migration.

## Project context

- Public site: IEEE NCIT Student Branch marketing + content.
- Admin: `/dashboard` CMS for officers — own shell, **no** public `SiteChrome` (utility bar / blue HOME nav).
- **Design tokens (single source of truth):** `styles/tokens/` — density, type scale, colors. Imported via `app/globals.css`.
- Shared UI class recipes: `@/lib/design` (`ui.fieldLabel`, `ui.fieldControl`, …).
- Tailwind color/font bridge: `app/globals.css` `@theme` (do **not** redefine `--text-*` there — type lives in `styles/tokens/type.css`).
- Astryx bridge: `styles/ieee-theme.css`. Admin chrome only: `styles/dashboard.css`.
- Admin UI system: `design-system/ieee-ncit-admin/MASTER.md` + `components/dashboard/*`.
- Buttons: `components/ui/button.tsx` (IEEE blue Tailwind variants — avoid broken StyleX paints on CTAs).
- **CMS body content:** TipTap HTML **or** Markdown (GFM). Editor has Rich text / Markdown toggle. Always render with `contentToSafeHtml` / `<SafeContent />` — never raw `dangerouslySetInnerHTML` without sanitize.
- **Outbound email is disabled:** No SMTP/Resend sending. Contact forms save to `/dashboard/messages`, mailing list signups save to `/dashboard/mailing-list`, event registrations persist on-screen `REG-...` check-in references in `/dashboard/events/[id]/attendees`, and password resets are issued as one-time temporary passwords in `/dashboard/members` (with self-service password change on `/profile`).

## Modular Fork Architecture (IEEE NCIT, IEEE CS, IEEE WIE & Other Chapters)

This repo is the **upstream template** for IEEE NCIT Student Branch and downstream chapter/affinity-group forks (such as **IEEE CS NCIT** and **IEEE WIE NCIT**). Keep the two zones strictly separated:

| Zone | Paths | Purpose |
|------|-------|---------|
| **Fork Overlay** | `site/`, `public/site/` | Chapter-specific identity (`site/site.json`), JSON page copy & section order (`site/content/*.json`), custom CSS (`site/theme.css`), optional React component overrides & custom sections (`site/overrides/index.tsx`), and chapter logos/media. |
| **Upstream Core** | `app/`, `components/`, `lib/`, `styles/tokens/`, `config/`, `scripts/`, `Dockerfile` | Shared CMS, auth/RBAC, APIs, SEO, UI primitives, and Zod content schemas (`lib/site-content/`). |

### Rules for agents and contributors working in a fork
- **Chapter-specific branding, copy, layout order, or custom UI:** edit **only** `site/` and `public/site/`. Starter presets live in `docs/presets/ieee-cs/` and `docs/presets/ieee-wie/`. Run `pnpm site:validate` after editing any `site/*.json` file.
- **Core functional improvements or bugfixes (`app/`, `components/`, `lib/`, `styles/tokens/`):** do **not** mix core edits directly into a fork's `main` branch. Instead, create a dedicated feature branch off `upstream/main` (e.g. `git checkout -b feat/my-improvement upstream/main`), commit clean upstream-only changes, and open a **Pull Request** back to `IEEE-NCIT-SB/ieee-ncit-sb-website`. Once merged, every chapter fork pulls the improvement cleanly via `git fetch upstream && git merge upstream/main`.
- **Verification before PR:** run `pnpm site:validate && pnpm typecheck && pnpm lint && pnpm test`.

## Density & type (Comfortable / Large — site-wide)

**Default density is Comfortable (Large), not compact.** Applies to public site, login, forms, and admin — not dashboard-only.

| Knob | Where to change it |
|------|--------------------|
| Type scale (`text-xs`…`text-4xl`, body 17px) | `styles/tokens/type.css` (`--type-*`; bridged in `app/globals.css` `@theme`) |
| Padding / control height / table rhythm | `styles/tokens/density.css` |
| Brand + surface colors (`--ieee-*`, `--dash-*`) | `styles/tokens/colors.css` |
| Repeated form/label class strings | `lib/design/ui.ts` → `import { ui } from "@/lib/design"` |

- Body ≥ **17px** (`--type-base`), line-height ≥ **1.55**. IEEE digital floor is 15px — do not ship below that.
- Prefer `ui.*` recipes over copy-pasted `text-sm` / border stacks on new forms.
- To make the whole UI larger/smaller later: edit `styles/tokens/type.css` (and density if needed). Avoid one-off `text-[13px]` hacks.

## Color palette (required)

Use IEEE web hex values. Prefer **2–3 dominant colors** site-wide; other palette colors only as rare accents.

### Primary (always)

| Name | Hex | Token / usage |
|------|-----|----------------|
| IEEE Blue | `#00629B` | `ieee-blue`, `brand-500`, primary CTAs, links |
| IEEE Navy (dark) | `#002855` | `ieee-navy`, strong headings, footer/navy surfaces |
| Cyan (bright) | `#00B5E2` | `ieee-cyan`, focus rings, selection accents |
| White | `#FFFFFF` | surfaces, on-primary text |

IEEE Blue is PMS **3015 C**. Only approved tints of this blue (100 / 80 / 60 / 40 / 20%) for tinted fills — we approximate with `brand-50`…`brand-900`.

### Expanded palette (use sparingly)

**Bright:** `#FFA300` · `#FFD100` · `#78BE20` · `#00843D` · `#BA0C2F` · `#981D97` · `#009CA6` · `#00629B` · `#00B5E2` · `#FFFFFF`

**Dark:** `#E87722` · `#FFC72C` · `#658D1B` · `#006341` · `#861F41` · `#772583` · `#007377` · `#002855` · `#75787B` · `#000000`

### Local tokens (repo)

| Token | Hex | Note |
|-------|-----|------|
| `ieee-gold` / accent | `#C5A059` | **Not** on the official digital table — keep rare (badges/heritage accents only). Prefer IEEE golds `#FFA300` / `#FFC72C` for new work when a warm accent is needed. |
| Admin `--dash-*` | aliases in `styles/tokens/colors.css` | CMS chrome surfaces |

### Do not

- Invent purple/indigo AI-default themes, neon glows, or off-palette brand blues.
- Use gray-on-gray text that fails contrast.
- Put raw one-off hex in components when a token exists (`ieee-blue`, `ieee-navy`, `ieee-cyan`, `brand-*`).

## Typography

IEEE digital recommendation: **Open Sans**, body ≥ **15px**, line-height ≥ **1.5**.

**This repo today:** Figtree (`font-sans`) + Montserrat (`font-display`) + JetBrains Mono (slugs/IDs). Do not casually swap the stack mid-task. For new marketing surfaces, Open Sans is the IEEE-aligned choice if a font change is in scope.

**Size:** Comfortable / Large via `styles/tokens/type.css` (body **17px**). Tailwind `text-sm` / `text-base` / etc. resolve to that scale site-wide. Do not introduce a second, smaller scale for “admin density.”

- Always write **IEEE** in capitals in titles and body copy.
- Do not use the Master Brand kite+wordmark as a substitute for the letters “IEEE” in product/page titles — letters only in titles; Master Brand for logo lockups.
- Avoid fonts that mimic Univers 75 (Master Brand wordmark font) for the letters IEEE.

## Imagery

Prefer real people, real environments, and the IEEE pillars: people, technology, knowledge, connections, global, historical. Avoid generic stock that could be any brand. Alt text required for meaningful images.

## Buttons & CTAs

Follow IEEE button guidelines + our `Button` component:

- Few buttons per view; one clear primary action.
- Active, task-specific labels (≤ ~4 words): “Create Event”, “Sign in”, “Search” — not “Go” / “Submit” / “Click here”.
- Primary: IEEE Blue fill, white text. Outline: navy/blue border on light surfaces.
- Contrast ≥ **4.5:1** (normal text) / **3:1** (large text).
- Visible focus (cyan ring). `cursor-pointer` on clickable controls.
- Never nest `<Link><Button/></Link>` — use `<Button href="…">`.

## Layout & chrome

- **Public:** IEEE utility bar + brand band + blue primary nav + footer patterns already in `components/layouts/*`. Align with [global page elements](https://brand-experience.ieee.org/guidelines/digital/style-guide/global-page-element-and-branding-requirements/).
- **Admin:** full-viewport CMS shell only (`components/layouts/dashboard-layout.tsx`). No public marketing header on `/dashboard`.

## Accessibility checklist

- Text/background contrast meets WCAG; don’t rely on color alone for status.
- Keyboard focus visible; interactive targets usable on mobile.
- Semantic headings (one H1 per page).
- Prefer light institutional UI; dark-mode-first is out of brand for this site unless IEEE requests it.

## Admin CMS (extra)

Read `design-system/ieee-ncit-admin/MASTER.md` before changing dashboard UI. Use `@/components/dashboard` primitives and `@/lib/design` (`ui`) for form field classes. Density/type still come from `styles/tokens/` — same as the public site.

## Anti-patterns (brand)

- Glassmorphism / purple gradients / generic SaaS “AI” look
- Emoji as icons (use Lucide)
- Replacing IEEE Blue with a different blue “because it looks nicer”
- Decorative Master Brand misuse in titles
- Mixing Astryx StyleX-painted CTAs that render as solid black — use the Tailwind `Button`
