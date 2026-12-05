# Reference: environment variables

Copy [`.env.example`](../../.env.example) to `.env`. Compose injects DB/S3 hostnames for the `app` service.

## Required

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | Postgres connection string (host tooling / local app) |
| `AUTH_SECRET` | Auth.js session/encryption secret (≥32 chars) |
| `AUTH_TRUST_HOST` | Usually `true` behind Docker/proxy |
| `NEXT_PUBLIC_APP_URL` | Public site URL |
| `DB_PASS` | PostgreSQL password; Compose requires a non-empty value |
| `RUSTFS_ACCESS_KEY` / `RUSTFS_SECRET_KEY` | Object storage credentials; Compose requires non-empty values |
| `RUSTFS_PUBLIC_URL` | Browser-accessible HTTPS URL for the public media bucket |
| `STORAGE_MIGRATION_MODE` | `copy` for a MinIO cutover or `empty` for a fresh install; required by Compose |

## Email

| Variable | Purpose |
|----------|---------|
| `RESEND_API_KEY` | Resend API key for transactional notifications |
| `EMAIL_FROM` | From header, e.g. `IEEE NCIT <noreply@ncit.edu.np>` |
| `ADMIN_EMAIL` | Contact-form notifications |

## Media (RustFS)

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
| `APP_PORT` | `3000` | Loopback host port for the app |

The Compose stack binds the app, database, and object-storage ports to loopback. Put a TLS reverse proxy in front of the app and media endpoint for an Internet-facing deployment. Set `NEXT_PUBLIC_APP_URL` and `RUSTFS_PUBLIC_URL` to those public HTTPS origins. The RustFS S3 API is published on host port `19000`, and the console on `19001`. RustFS single-node single-disk mode has no redundancy; use scheduled backups or an external/multi-node object store for important media.

Google OAuth variables (`AUTH_GOOGLE_*`) are **not used** and should not be set.
