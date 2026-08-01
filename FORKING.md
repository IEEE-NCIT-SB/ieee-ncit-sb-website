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
- `branding` colors / logo paths
- `features` toggles (blog, gallery, registration, …)
- `auth.allowedDomains`
- default `navigation` (overridden by CMS menus once seeded)

## 3. Theme

- IEEE defaults live in [`styles/ieee-theme.css`](./styles/ieee-theme.css) and [`app/globals.css`](./app/globals.css)
- Swap primary tokens for your brand palette
- Keep Astryx imports; override CSS variables only

## 4. Environment

Copy `.env.example` → `.env` and set:

- `DATABASE_URL`
- `AUTH_SECRET`
- `RUSTFS_*` (or compatible S3)
- `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_EMAIL` (optional locally — links log to console)
- `NEXT_PUBLIC_APP_URL`

See [docs/reference/environment.md](./docs/reference/environment.md).

## 5. Database & seed

```bash
pnpm db:migrate
pnpm db:seed
```

Sign in with an allowlisted college email (magic link), then promote your user to `admin` in the DB or via the Members dashboard.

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
# or use existing GitHub Actions → GHCR → VPS docker compose
```

## Do not change (for a simple fork)

- `lib/db/schema.ts` structure
- Auth / RBAC core
- Dashboard route structure

Add custom public pages under `app/(public)/` only when needed.
