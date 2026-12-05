# How-to: local setup

Get a working copy of the IEEE NCIT portal on your machine.

## Prerequisites

- Node 22+, pnpm
- Docker (recommended) **or** local PostgreSQL + S3-compatible storage

## Option A — Docker (full stack)

```bash
cp .env.example .env
# Generate DB_PASS, AUTH_SECRET, and RUSTFS_SECRET_KEY with: openssl rand -hex 32
# Generate RUSTFS_ACCESS_KEY with: openssl rand -hex 12 | tr '[:lower:]' '[:upper:]'
docker compose up -d --build
```

App: [http://localhost:3000](http://localhost:3000)

## Option B — App on host, DB in Docker

```bash
pnpm install
cp .env.example .env
docker compose up -d postgres rustfs-next rustfs-next-init
pnpm db:migrate
pnpm db:seed
pnpm dev
```

## First admin

1. Sign in at `/login` with an account provisioned by an administrator (see [account sign-in](./email-sign-in.md)).
2. Promote the user in Postgres:

```sql
UPDATE users SET role = 'admin' WHERE email = 'you@ncit.edu.np';
```

The demo seed creates a placeholder admin (`admin@ncit.edu.np`) for local development only. Production accounts must be provisioned individually; the demo seed exits in production.

## Next

- [Account sign-in](./email-sign-in.md)
- [Environment reference](../reference/environment.md)
- [MinIO to RustFS migration](./storage-migration.md)
- [FORKING.md](../../FORKING.md) for rebranding
