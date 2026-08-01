# Reference: environment variables

Copy [`.env.example`](../../.env.example) to `.env`. Compose injects DB/S3 hostnames for the `app` service.

## Required

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | Postgres connection string (host tooling / local app) |
| `AUTH_SECRET` | Auth.js session/encryption secret (≥32 chars) |
| `AUTH_TRUST_HOST` | Usually `true` behind Docker/proxy |
| `NEXT_PUBLIC_APP_URL` | Public site URL (magic-link origin) |

## Email (magic link)

| Variable | Purpose |
|----------|---------|
| `RESEND_API_KEY` | Resend API key; if empty, links log to console |
| `EMAIL_FROM` | From header, e.g. `IEEE NCIT <noreply@ncit.edu.np>` |
| `ADMIN_EMAIL` | Contact-form notifications |

## Media (RustFS / MinIO)

| Variable | Purpose |
|----------|---------|
| `RUSTFS_ENDPOINT` | S3 API endpoint |
| `RUSTFS_PUBLIC_URL` | Browser-reachable base for objects |
| `RUSTFS_ACCESS_KEY` / `RUSTFS_SECRET_KEY` | Credentials |
| `RUSTFS_BUCKET` / `RUSTFS_REGION` | Bucket + region |

## Compose helpers

| Variable | Default | Purpose |
|----------|---------|---------|
| `DB_USER` / `DB_PASS` / `DB_NAME` | `ieee_ncit` / … | Postgres init |
| `APP_PORT` | `3000` | Host port mapping |

Google OAuth variables (`AUTH_GOOGLE_*`) are **not used** and should not be set.
