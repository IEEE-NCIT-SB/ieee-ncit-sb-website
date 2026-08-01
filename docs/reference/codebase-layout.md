# Reference: codebase layout

High-level map for contributors. Prefer small modules with one job each.

## App Router

| Path | Responsibility |
|------|----------------|
| `app/(public)/` | Marketing + member-facing pages |
| `app/(dashboard)/` | Officer/admin CMS |
| `app/api/` | REST + Auth.js route handlers |
| `middleware.ts` | Protects `/dashboard` with Auth.js |

## Config & brand

| Path | Responsibility |
|------|----------------|
| `config/club.config.ts` | Club name, nav defaults, allowed email domains, feature flags |
| `styles/ieee-theme.css` | Brand CSS variables |
| `public/images/` | Logos, team photos, IEEE assets |
| `data/team-members.json` | Seed/sync roster |

## Auth (`lib/auth/`)

| Module | Responsibility |
|--------|----------------|
| `config.ts` | Auth.js config (Resend provider, callbacks, pages) |
| `magic-link.ts` | Build + send/log verification email |
| `allowed-email.ts` | Domain allowlist |
| `index.ts` | Exports `auth`, `handlers`, `signIn`, `signOut` |

Import with `@/lib/auth`. Prefer not adding new providers without updating [email sign-in](../how-to/email-sign-in.md).

## Domain logic

| Path | Responsibility |
|------|----------------|
| `lib/db/` | Drizzle client + schema |
| `lib/actions/` | Server actions (CMS mutations) |
| `lib/email.ts` | Resend wrapper (contact, registration, etc.) |
| `lib/rustfs.ts` | S3 uploads |
| `components/marketing/` | Homepage sections |
| `components/layouts/` | Header, footer, chrome |
| `components/branding/` | BranchLogo, IEEELogo, IEEEDiamond |

## Scripts

| Script | Purpose |
|--------|---------|
| `scripts/seed.ts` | Demo content + team from JSON |
| `scripts/sync-team.ts` | Replace `team_members` from JSON |
| `scripts/sync-discord-photos.ts` | Import Discord album HTML → events/media |
