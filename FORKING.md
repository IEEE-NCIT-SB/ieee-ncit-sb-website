# Forking this Template (IEEE CS, IEEE WIE & Other Chapters)

This repository is structured into **two clean zones** so downstream chapters and societies can customize **content, branding, layout order, and even custom React components** while still pulling core bugfixes and features from upstream cleanly:

| Zone | Paths | Who edits it |
|---|---|---|
| **Fork Overlay** | `site/`, `public/site/` | **Your chapter/branch** (identity, colors, page JSON, section order, CSS & component overrides, logos) |
| **Upstream Core** | `app/`, `components/`, `lib/`, `styles/tokens/`, `config/`, `scripts/` | **Upstream template** (CMS, Auth, APIs, SEO, database, UI primitives) |

If your fork only edits `site/` and `public/site/`, `git fetch upstream && git merge upstream/main` pulls new features without merge conflicts in core files.

---

## 1. Create Your Chapter Repo from This Template

Create a new repo from GitHub **Use this template** (or clone + add `upstream`):

```bash
git clone <your-fork-url>
cd <your-fork-dir>
git remote add upstream https://github.com/IEEE-NCIT-SB/ieee-ncit-sb-website.git
```

---

## 2. Quick-Start from a Built-In Chapter Preset

Starter manifests for **IEEE Computer Society (`docs/presets/ieee-cs/`)** and **IEEE Women in Engineering (`docs/presets/ieee-wie/`)** are included and CI-validated against the same Zod schemas:

### Option A — IEEE Computer Society Chapter

```bash
cp docs/presets/ieee-cs/site.json site/site.json
cp docs/presets/ieee-cs/home.json site/content/home.json
cp docs/presets/ieee-cs/about.json site/content/about.json
cp docs/presets/ieee-cs/membership.json site/content/membership.json
pnpm site:validate
```

### Option B — IEEE Women in Engineering Affinity Group

```bash
cp docs/presets/ieee-wie/site.json site/site.json
cp docs/presets/ieee-wie/home.json site/content/home.json
cp docs/presets/ieee-wie/about.json site/content/about.json
cp docs/presets/ieee-wie/membership.json site/content/membership.json
pnpm site:validate
```

*(Then replace the logo/OG images in `public/images/` or point `branding.logo` / `seo.ogImage` in `site/site.json` to `/site/...` under `public/site/`.)*

---

## 3. Customize Content, Layout Structure & Branding (`site/`)

### A. Identity, colors, and features — `site/site.json`
Edit `site/site.json`:
- `name`, `shortName`, `slug`, `college`, `contact`, `branch`, `social`
- `branding` colors (`primaryColor`, `navyColor`, `secondaryColor`, `accentColor`) and asset paths
- `strings` (eyebrow, footer tagline, organizer line, search label)
- `features` toggles (`enableBlog`, `enableGallery`, `enableEventRegistration`, `enableContactForm`, `enableNewsletter`)
- `ieeeChrome` and `navigation` defaults

Per-deployment overrides via `NEXT_PUBLIC_*` env vars still work on top of `site/site.json` — see [docs/how-to/rebranding.md](./docs/how-to/rebranding.md).

### B. Page content & homepage layout order — `site/content/*.json`
Every public page reads validated JSON manifests from `site/content/`:
- `site/content/home.json` — **controls homepage section order, visibility, and extra blocks**:
  - Built-in sections: `hero`, `announcements`, `events`, `posts`, `ways_to_take_part`, `cta`
  - Composable JSON blocks: `cards_grid` (2/3/4 columns with Lucide icon keys) and `highlight_band`
  - Custom React block: `{ "type": "custom", "id": "my-block", "component": "MyCustomSection" }`
- `site/content/about.json` — About story, vision, mission, objectives, pillars, CTA
- `site/content/membership.json` — Benefits, enrollment steps, dues card, FAQs
- `site/content/achievements.json` — Verified awards timeline (`records` array or empty state)
- `site/content/contact.json` — Contact page headings & copy
- `site/content/pages.json` — Intros & metadata for Team, Gallery, and Search suggestions

String tokens like `{{shortName}}`, `{{name}}`, `{{collegeName}}`, `{{collegeFullName}}`, `{{branchCode}}`, `{{region}}`, and `{{section}}` are automatically interpolated from the resolved site config.

Validate edits anytime with:
```bash
pnpm site:validate
```

### C. Custom CSS — `site/theme.css`
Add fork-specific CSS rules or token overrides in `site/theme.css` (imported last in `app/globals.css`). Never edit `styles/tokens/colors.css` or `app/globals.css` directly in a fork.

### D. Custom React components — `site/overrides/index.tsx`
Want a completely different Hero, Join CTA, PageIntro, or a custom homepage widget?
Add your component under `site/overrides/` and register it in `site/overrides/index.tsx`:

```tsx
import { CustomTracks } from "./custom-tracks";
import type { SiteOverrides } from "@/lib/site-content/overrides";

export const siteOverrides: SiteOverrides = {
  // HomeHero: MyCustomHero,
  customSections: {
    CustomTracks,
  },
};
```
Then reference `"component": "CustomTracks"` inside `site/content/home.json` (`"type": "custom"`).

---

## 4. Syncing & Contributing Core Improvements Back Upstream

### Pulling upstream improvements into your fork

When upstream adds new CMS features, security fixes, or performance updates:

```bash
git fetch upstream
git merge upstream/main
pnpm site:validate
pnpm typecheck && pnpm test
```

> **Tip:** If your fork customized `site/` heavily and you want `git merge` to keep your `site/` files on conflict:
> ```bash
> git config merge.ours.driver true
> ```
> (Then resolve any `site/` conflict by keeping your fork's version.)

### Contributing core changes from a fork (Branch + PR)

Fork maintainers are welcome to build new core features or bugfixes (`app/`, `components/`, `lib/`, `styles/tokens/`). Do that work on a **separate branch from `upstream/main`** and open a Pull Request to upstream so IEEE NCIT, IEEE CS, IEEE WIE, and future chapters all receive it cleanly:

```bash
git fetch upstream
git checkout -b feat/my-core-improvement upstream/main
# Make your core changes (without mixing chapter-specific site/ edits)
pnpm site:validate && pnpm typecheck && pnpm lint && pnpm test
git push -u origin feat/my-core-improvement
# Open a Pull Request on GitHub against IEEE-NCIT-SB/ieee-ncit-sb-website (main)
```

Once the PR is merged upstream, switch back to your fork's `main` and run `git fetch upstream && git merge upstream/main`.

---

## 5. Environment, Database & Deployment

1. Copy `.env.example` → `.env` and set `DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL`, `NEXT_PUBLIC_APP_URL`, and `RUSTFS_*` (outbound email is disabled; inbox, attendees, and mailing list are managed in `/dashboard`).
2. Push schema & create your first admin:
   ```bash
   pnpm db:migrate
   pnpm db:seed           # local development only (disabled in production)
   ```
   For production:
   ```bash
   USER_EMAIL=chair@example.edu USER_PASSWORD='choose-a-strong-password' USER_ROLE=admin pnpm user:create
   ```
3. Deploy via `Dockerfile` or `docker-compose.yml` (`pnpm docker:build`).
