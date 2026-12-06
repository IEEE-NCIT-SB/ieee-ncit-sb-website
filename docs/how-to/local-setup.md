# How-to: local setup

Get a working copy of the IEEE NCIT portal on your machine.

## Prerequisites

- Node.js 22+ and `pnpm` 12.9+ (`corepack enable pnpm`)
- Docker & Docker Compose (recommended) **or** local PostgreSQL 16 + S3-compatible storage

## Option A — Full stack in Docker

```bash
cp .env.example .env
# Populate DB_PASS, AUTH_SECRET, RUSTFS_ACCESS_KEY, RUSTFS_SECRET_KEY,
# and DATABASE_URL in .env:
#   DB_PASS, AUTH_SECRET, RUSTFS_SECRET_KEY -> openssl rand -hex 32
#   RUSTFS_ACCESS_KEY                       -> openssl rand -hex 12 | tr '[:lower:]' '[:upper:]'
docker compose up -d --build
```

App: [http://localhost:3000](http://localhost:3000)

## Option B — App on host, DB & RustFS in Docker (recommended for contributors)

You can run `make setup` to automate `.env` secret generation, container startup, schema push, and seeding, or run the steps manually:

```bash
pnpm install
cp .env.example .env
# Populate DB_PASS, DATABASE_URL, AUTH_SECRET, RUSTFS_ACCESS_KEY, and RUSTFS_SECRET_KEY in .env
docker compose up -d postgres rustfs-next rustfs-next-init
pnpm db:migrate
pnpm db:seed
pnpm dev
```

## First admin account

- **Local development:** `pnpm db:seed` creates a demo admin (`admin@ncit.edu.np` / `admin123`, or `SEED_ADMIN_PASSWORD`) and an officer account (`SEED_OFFICER_PASSWORD`). `pnpm db:seed` exits with an error when `NODE_ENV=production`.
- **Production or custom accounts:** provision accounts directly with the operator CLI:

```bash
USER_EMAIL=you@ncit.edu.np USER_PASSWORD='strong-12+-char-password' USER_ROLE=admin pnpm user:create
```

Sign in at `/login`, or manage roles from `/dashboard/members`.

## Next

- [Account sign-in](./email-sign-in.md)
- [Environment reference](../reference/environment.md)
- [Rebranding guide](./rebranding.md)
- [MinIO to RustFS migration](./storage-migration.md)
- [CONTRIBUTING.md](../../CONTRIBUTING.md)
