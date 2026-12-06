# IEEE NCIT Student Branch Website

Official public portal and structured officer CMS for the **IEEE NCIT Student Branch** (Nepal College of Information Technology), built as a forkable template for IEEE student branches and campus technical societies.

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling & Design System:** Tailwind CSS v4 + IEEE Brand Experience tokens (`styles/tokens/`) + Astryx theme bridge
- **Database:** PostgreSQL 16 + Drizzle ORM
- **Authentication & RBAC:** Auth.js v5 (Credentials with `scrypt` password hashing, Edge JWT middleware, `member` / `officer` / `admin` roles)
- **Media Storage:** RustFS (S3-compatible object storage with Sharp WebP resizing)
- **Rich Text & Sanitization:** TipTap / Markdown (GFM) sanitized via `sanitize-html` (outbound email disabled; inbox, attendees, and mailing list managed in `/dashboard`)
- **Testing & CI:** Vitest, Playwright, Docker / Docker Compose, GitHub Actions CI checks

## Features

### Public Site
- **CMS-driven homepage** (hero, scheduled announcements/banners, upcoming events, latest articles, join CTA)
- **Events & registration** (`/events`, `/events/[slug]`, `/events/[slug]/register`) with transactional capacity locking, durable `REG-...` check-in references, and member/guest registration
- **Articles & blog** (`/blog`, `/blog/[slug]`) supporting TipTap HTML and Markdown
- **Team & leadership** (`/team`) organized by academic-year bodies and role hierarchy
- **Mailing list signup** in the site footer saved directly to PostgreSQL
- **Gallery, search, membership, achievements, contact, and custom pages** (`/p/[slug]`)
- **Member profile & self-service password change** (`/profile`)
- **Multi-tenant rebrand layer** via `config/club.config.ts` and `NEXT_PUBLIC_*` environment variables
- **Dynamic SEO** (`sitemap.xml`, `robots.txt`, OpenGraph metadata, and JSON-LD structured data)

### Officer & Admin CMS (`/dashboard`)
- CRUD management for **events (with attendee check-in & CSV export), posts, pages, team members/bodies/roles, media library, navigation menus, homepage sections, contact messages, mailing list (with CSV export), members, and settings**
- **Zero-email user management (admin):** provision accounts and issue one-time temporary password resets directly in `/dashboard/members`
- Dedicated admin shell isolated from public marketing chrome

## Quick Start

### Prerequisites

- Node.js 22+ and `pnpm` 12.9+ (`corepack enable pnpm`)
- Docker & Docker Compose (for PostgreSQL and RustFS)

### Option 1 — Automated setup (`make setup`)

```bash
make setup
pnpm dev
```

`make setup` installs dependencies, copies `.env.example` to `.env` with generated local secrets, starts Postgres and RustFS, pushes the Drizzle schema, and seeds local development data.

### Option 2 — Manual local setup

```bash
pnpm install
cp .env.example .env
# Populate required secrets in .env:
#   DB_PASS, AUTH_SECRET, RUSTFS_SECRET_KEY -> openssl rand -hex 32
#   RUSTFS_ACCESS_KEY                       -> openssl rand -hex 12 | tr '[:lower:]' '[:upper:]'
docker compose up -d postgres rustfs-next rustfs-next-init
pnpm db:migrate        # Push Drizzle schema to PostgreSQL
pnpm db:seed           # Seed local demo data (disabled when NODE_ENV=production)
pnpm dev               # Start Next.js with Turbopack at http://localhost:3000
```

> **Production onboarding:** `pnpm db:seed` is intentionally disabled when `NODE_ENV=production`. Provision operator accounts with `pnpm user:create` (see [docs/how-to/email-sign-in.md](./docs/how-to/email-sign-in.md)).

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start development server (Turbopack) |
| `pnpm build` / `pnpm start` | Build and start production server |
| `pnpm lint` | Run ESLint |
| `pnpm typecheck` | Run TypeScript type checks (`tsc --noEmit`) |
| `pnpm site:validate` | Validate `site/site.json` and `site/content/*.json` schemas |
| `pnpm test` | Run Vitest unit tests |
| `pnpm test:e2e` | Run Playwright end-to-end tests |
| `pnpm db:generate` | Generate Drizzle SQL migrations |
| `pnpm db:migrate` | Push Drizzle schema to PostgreSQL |
| `pnpm db:studio` | Open Drizzle Studio |
| `pnpm db:seed` | Seed local development data (non-production only) |
| `pnpm user:create` | Create or update an admin/officer/member account |
| `pnpm team:sync` | Sync team roster from `data/team-members.json` |
| `pnpm photos:sync -- --dry-run` | Preview Discord photo album import |
| `pnpm docker:build` | Build standalone production Docker image |

## Documentation

Browse the full documentation index in [`docs/README.md`](./docs/README.md):

- [Local Setup Guide](./docs/how-to/local-setup.md)
- [Account Sign-In & User Provisioning](./docs/how-to/email-sign-in.md)
- [Environment Reference](./docs/reference/environment.md)
- [Architecture Overview](./docs/explanation/architecture.md)
- [Codebase Layout](./docs/reference/codebase-layout.md)
- [Rebranding & Forking Guide](./FORKING.md) · [How-to: Rebranding](./docs/how-to/rebranding.md)
- [Design System](./DESIGN-SYSTEM.md) · [IEEE Brand Guidelines](./AGENTS.md)
- [Security Policy](./SECURITY.md) · [OpenSec Documentation](./docs/OPENSEC.md)

## Forking for IEEE CS, IEEE WIE & Other Chapters

This repository uses a **2-zone architecture**:
- **Fork Overlay (`site/` + `public/site/`):** chapter identity (`site/site.json`), Zod-validated page content & homepage section order (`site/content/*.json`), custom CSS (`site/theme.css`), and optional React component overrides (`site/overrides/index.tsx`). Starter presets are provided under `docs/presets/ieee-cs/` and `docs/presets/ieee-wie/`.
- **Upstream Core (`app/`, `components/`, `lib/`, `styles/tokens/`):** shared CMS, auth, SEO, and UI engine. Fork maintainers can pull upstream updates cleanly (`git fetch upstream && git merge upstream/main`) and contribute core improvements back via a feature branch off `upstream/main` + Pull Request.

See [FORKING.md](./FORKING.md) for the full step-by-step guide.

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md), [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md), and [AGENTS.md](./AGENTS.md) before opening a pull request.

## License

Source code is licensed under the [MIT License](./LICENSE). IEEE trademarks, brand assets, and IEEE NCIT Student Branch editorial content remain the property of IEEE and the IEEE NCIT Student Branch.
