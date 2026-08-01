# IEEE NCIT Student Branch Website

Official website and structured CMS for the IEEE NCIT Student Branch.

## Stack

- **Next.js 15** (App Router) + TypeScript
- **Astryx** design system + IEEE brand tokens (`#00629B`, `#00B5E2`, `#002855`)
- **Framer Motion** / Skiper-style marketing accents
- **PostgreSQL** + Drizzle ORM
- **Auth.js** (Google OAuth, college domain allowlist)
- **RustFS** (S3-compatible media)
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
cp .env.example .env   # fill DATABASE_URL, Auth, RustFS, Resend
pnpm db:migrate        # drizzle-kit push
pnpm db:seed
pnpm dev
```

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

## Forking

See [FORKING.md](./FORKING.md) — rebrand via `config/club.config.ts` and theme tokens without changing core logic.

## License

Student branch project — content owned by IEEE NCIT SB. Code may be reused by other campus clubs with attribution.
