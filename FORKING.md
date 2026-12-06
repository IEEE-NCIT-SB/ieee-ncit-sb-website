# Forking this site for another club

Goal: rebrand and deploy in under 30 minutes without changing core CMS logic.

## 1. Clone / use as template

```bash
gh repo create my-club-website --template <this-repo> --private
# or: git clone … && rm -rf .git && git init
```

## 2. Club identity

Edit [`config/club.config.ts`](./config/club.config.ts):

- `name`, `shortName`, `slug`
- `college`, `contact`, `social`
- `branding` colors (`primaryColor`, `navyColor`, `secondaryColor`), logo/wordmark/favicon paths, `footerBackground`
- `strings` — all tenant copy (`branchTitle`, `heroEyebrow`, `footerTagline`, `searchLabel`, `organizerLine`, `locationLine`, `campusName`, `affiliationLine`)
- `ieeeChrome` — IEEE-fixed corporate chrome (utility bar, corporate footer, socials)
- `features` toggles (blog, gallery, registration, …)
- `auth.allowedDomains`
- default `navigation` (overridden by CMS menus once seeded)

Any of the identity values above can also be overridden per-deployment via
`NEXT_PUBLIC_SITE_*` / `NEXT_PUBLIC_BRAND_*` / identity env vars — see
[`docs/how-to/rebranding.md`](./docs/how-to/rebranding.md).

## 3. Theme & colours

- IEEE defaults live in [`styles/tokens/colors.css`](./styles/tokens/colors.css)
  (static tokens — **never edited**) and are bridged to Tailwind in
  [`app/globals.css`](./app/globals.css) (`@theme inline`).
- To rebrand, change the three fork hexes (`branding.primaryColor` / `navyColor` /
  `secondaryColor`) or set `NEXT_PUBLIC_BRAND_PRIMARY` / `_NAVY` / `_ACCENT`.
  Runtime overrides are injected as a `:root{…}` block by
  [`components/tenant/tenant-theme.tsx`](./components/tenant/tenant-theme.tsx)
  (SSR) — **do not** write runtime overrides into `colors.css`.
- When nothing is configured the resolved palette equals the IEEE defaults and no
  override is emitted, so the output is byte-identical to today.
- Full checklist: [`docs/how-to/rebranding.md`](./docs/how-to/rebranding.md).

## 4. Environment

Copy `.env.example` → `.env` and set:

- `DATABASE_URL`
- `AUTH_SECRET`
- `RUSTFS_*` (or compatible S3)
- `NEXT_PUBLIC_APP_URL` / `AUTH_URL`

*(Outbound email is disabled — contact messages, event registrations, and mailing list signups are stored directly in PostgreSQL and viewed in `/dashboard`.)*

See [docs/reference/environment.md](./docs/reference/environment.md).

## 5. Database, seed & first admin

```bash
pnpm db:migrate
pnpm db:seed           # local development only (disabled in production)
```

For production (or to create additional accounts), provision an admin or officer directly:

```bash
USER_EMAIL=chair@example.edu USER_PASSWORD='choose-a-strong-password' USER_ROLE=admin pnpm user:create
```

Sign in at `/login` with your email and password, and manage further member roles from `/dashboard/members`.

### Optional: sync Discord photo albums

Export your club `#photos` channel to HTML (DiscordChatExporter), then:

```bash
pnpm photos:sync -- --dry-run
pnpm photos:sync -- path/to/export.html
```

Tune event titles in `scripts/discord-photo-events.json`. Images are re-hosted to RustFS (Discord CDN links expire).

## 6. Deploy

```bash
pnpm docker:build
# or deploy directly from Dockerfile / docker-compose.yml on your host
```

## Do not change (for a simple fork)

- `lib/db/schema.ts` structure
- Auth / RBAC core
- Dashboard route structure

Add custom public pages under `app/(public)/` only when needed.
