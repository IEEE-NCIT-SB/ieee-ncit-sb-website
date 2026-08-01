# How-to: local setup

Get a working copy of the IEEE NCIT portal on your machine.

## Prerequisites

- Node 22+, pnpm
- Docker (recommended) **or** local PostgreSQL + S3-compatible storage

## Option A — Docker (full stack)

```bash
cp .env.example .env
# Set AUTH_SECRET to a long random string
docker compose up -d --build
```

App: [http://localhost:3000](http://localhost:3000)

## Option B — App on host, DB in Docker

```bash
pnpm install
cp .env.example .env
docker compose up -d postgres rustfs rustfs-init
pnpm db:migrate
pnpm db:seed
pnpm dev
```

## First admin

1. Sign in at `/login` with an allowed college email (see [email sign-in](./email-sign-in.md)).
2. Promote the user in Postgres:

```sql
UPDATE users SET role = 'admin' WHERE email = 'you@ncit.edu.np';
```

Seed creates a placeholder admin (`admin@ncit.edu.np`) — prefer promoting your own account.

## Next

- [Email sign-in](./email-sign-in.md)
- [Environment reference](../reference/environment.md)
- [FORKING.md](../../FORKING.md) for rebranding
