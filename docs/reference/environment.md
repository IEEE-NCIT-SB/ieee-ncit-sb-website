# Reference: environment variables

Copy [`.env.example`](../../.env.example) to `.env`. Docker Compose injects internal DB/S3 hostnames (`postgres`, `rustfs-next`) for the `app` and `migrate` services automatically.

## Required

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | PostgreSQL connection string (host tooling / local app) |
| `AUTH_SECRET` | Auth.js session/encryption secret (≥32 chars) |
| `AUTH_TRUST_HOST` | Set `true` behind Docker / reverse proxy |
| `NEXT_PUBLIC_APP_URL` | Public site origin (used for metadata, OpenGraph, sitemap, robots) |
| `DB_PASS` | PostgreSQL password; Compose requires a non-empty value |
| `RUSTFS_ACCESS_KEY` / `RUSTFS_SECRET_KEY` | Object storage credentials; Compose requires non-empty values |
| `RUSTFS_PUBLIC_URL` | Browser-accessible HTTPS base URL for the public media bucket |
| `STORAGE_MIGRATION_MODE` | `empty` for a fresh install or `copy` for a one-time MinIO/legacy cutover |

## Email (Resend)

| Variable | Purpose |
|----------|---------|
| `RESEND_API_KEY` | Resend API key for contact and registration confirmation emails |
| `EMAIL_FROM` | From header, e.g. `IEEE NCIT <noreply@ncit.edu.np>` |
| `ADMIN_EMAIL` | Recipient for contact-form notifications |

## Media (RustFS / S3)

| Variable | Purpose |
|----------|---------|
| `RUSTFS_ENDPOINT` | S3 API endpoint (`http://localhost:19000` on host, `http://rustfs-next:9000` in Compose) |
| `RUSTFS_PUBLIC_URL` | Public browser-reachable base URL for media objects |
| `RUSTFS_ACCESS_KEY` / `RUSTFS_SECRET_KEY` | S3 credentials |
| `RUSTFS_BUCKET` / `RUSTFS_REGION` | Bucket name (default `ieee-ncit-media`) + region (default `us-east-1`) |

## Multi-tenant branding & identity (optional)

All `NEXT_PUBLIC_SITE_*`, `NEXT_PUBLIC_PARENT_ORG_*`, `NEXT_PUBLIC_COLLEGE_*`, `NEXT_PUBLIC_BRANCH_*`, `NEXT_PUBLIC_CONTACT_*`, and `NEXT_PUBLIC_BRAND_*` variables are optional and default to `config/club.config.ts`. See [How-to: rebranding](../how-to/rebranding.md) and [`.env.example`](../../.env.example) for the complete list.

> **Docker build note:** Next.js inlines `NEXT_PUBLIC_*` variables read in client components (such as custom brand overrides or `NEXT_PUBLIC_ANALYTICS_*`) at `next build` time. If you customize `NEXT_PUBLIC_BRAND_*` or analytics in Docker, rebuild the image with those build arguments or configure defaults in `config/club.config.ts`.

## Analytics (optional, fail-closed)

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_ANALYTICS_PROVIDER` | `plausible`, `umami`, `posthog`, or `custom` (unset ⇒ no-op) |
| `NEXT_PUBLIC_ANALYTICS_HOST` | Self-hosted analytics base URL (required for `umami` and `custom`) |
| `NEXT_PUBLIC_ANALYTICS_DOMAIN` | Site domain (required for `plausible`) |
| `NEXT_PUBLIC_ANALYTICS_SITE_ID` | Website ID (required for `umami`) |
| `NEXT_PUBLIC_ANALYTICS_API_KEY` | Project API key (required for `posthog`, optional for `custom`) |

## Compose helpers

| Variable | Default | Purpose |
|----------|---------|---------|
| `DB_USER` / `DB_PASS` / `DB_NAME` | `ieee_ncit` / … | Postgres initialization |
| `APP_PORT` | `3000` | Loopback host port for the app |

The Compose stack binds the app, database, and object-storage ports to loopback (`127.0.0.1`). Put a TLS reverse proxy in front of the app and media endpoint for Internet-facing deployments.

Google OAuth variables (`AUTH_GOOGLE_*`) are **not used** in runtime configuration.
