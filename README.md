# IEEE NCIT Student Branch Website

Official website and structured CMS for the IEEE NCIT Student Branch.

## Agent / contributor guidelines

See **[AGENTS.md](./AGENTS.md)** for IEEE Brand Experience digital rules (color palette, typography, buttons, accessibility) mapped to this repo’s tokens. Official color palette: [IEEE branding & visual elements](https://brand-experience.ieee.org/guidelines/digital/style-guide/branding-visual-elements/#colorpalette).

## Stack

- **Next.js 15** (App Router) + TypeScript
- **Astryx** design system + IEEE brand tokens (`#00629B`, `#00B5E2`, `#002855`)
- **Framer Motion** / Skiper-style marketing accents
- **PostgreSQL** + Drizzle ORM
- **Auth.js** (email and password with scrypt hashes; operator-provisioned accounts)
- **RustFS** (S3-compatible media storage)
- **Resend** (email)
- Docker + GitHub Actions deploy

## Features

### Public site
- IEEE-branded homepage (CMS-driven sections)
- Events, blog, team, gallery, contact, membership
- CMS pages at `/p/[slug]`
- Event registration (member + guest)
- Member profile

### Officer CMS (`/dashboard`)
- Pages, posts, events, team
- Media library
- Menus (primary / footer)
- Homepage sections (typed JSON, not a page builder)
- Contact inbox
- Members & roles (admin)
- Site settings (admin)

## Quick start

```bash
pnpm install
cp .env.example .env
# Generate DB_PASS, AUTH_SECRET, and RUSTFS_SECRET_KEY with: openssl rand -hex 32
# Generate RUSTFS_ACCESS_KEY with: openssl rand -hex 12 | tr '[:lower:]' '[:upper:]'
pnpm db:migrate        # drizzle-kit push
pnpm db:seed           # local development data only; disabled in production
pnpm dev
```

Sign in at `/login` with an existing account. Authentication currently uses email and password; production accounts should be provisioned individually.

## Documentation

See [`docs/README.md`](./docs/README.md) for setup, auth, architecture, and env reference.

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Dev server (Turbopack) |
| `pnpm build` / `pnpm start` | Production |
| `pnpm typecheck` | TypeScript |
| `pnpm test` | Vitest unit tests |
| `pnpm test:e2e` | Playwright smoke tests |
| `pnpm db:migrate` | Push schema |
| `pnpm db:seed` | Seed demo content |
| `pnpm team:sync` | Replace team roster from `data/team-members.json` |
| `pnpm photos:sync -- --dry-run` | Preview Discord photo → events sync |
| `pnpm photos:sync` | Download DiscordChatExporter photos into RustFS + CMS events |

### Sync Discord photos

1. Export the `#photos` channel with [DiscordChatExporter](https://github.com/Tyrrrz/DiscordChatExporter) (HTML).
2. Place the file in the repo root (or pass its path).
3. While CDN links are still valid:

```bash
pnpm photos:sync -- --dry-run
pnpm photos:sync -- "[DiscordKit] photos_IEEE NCIT_….html"
```

Optional titles/slugs: edit [`scripts/discord-photo-events.json`](./scripts/discord-photo-events.json). Re-runs upsert by slug.

**Note:** HEIC attachments are skipped unless libvips/libheif is available for Sharp — convert those offline to JPEG/PNG first.

## Forking

See [FORKING.md](./FORKING.md) — rebrand via `config/club.config.ts` and theme tokens without changing core logic.

## License

Student branch project — content owned by IEEE NCIT SB. Code may be reused by other campus clubs with attribution.
