# Explanation: architecture

## What this project is

A **Next.js App Router** site for an IEEE student branch: public marketing pages plus a structured CMS for officers. Content and media live in **PostgreSQL** and **S3-compatible storage** (RustFS/MinIO in Docker).

## Request path

```text
Browser
  → Next.js (App Router)
      → Public pages (RSC + marketing components)
      → /dashboard (auth required; officer/admin)
      → /api/auth/* (Auth.js)
      → Server actions (lib/actions/*)
  → Postgres (Drizzle)
  → RustFS (media)
  → Resend (email, optional in local)
```

## Auth model

Authentication uses **email and password** (Auth.js Credentials provider) with scrypt password hashes. Public account registration is disabled.

- Identity = college email on the allowlist.
- Sessions are **database** sessions (Drizzle adapter).
- Authorization is the `users.role` column: `member` | `officer` | `admin`.

There is no password store and no Google (or other) OAuth provider in the app config.

## CMS model

Officers do not get a free-form page builder. Instead:

- Typed **homepage sections** (`homepage_sections`)
- CRUD for events, posts, pages, team, menus, media, settings
- Public site reads the same tables with `force-dynamic` where freshness matters

## Why modules look this way

- **Club config** is one file so forks change branding without hunting magic strings.
- **Auth** is split (`allowed-email`, `magic-link`, `config`) so email copy and domain rules can change without touching Auth.js wiring.
- **Server actions** keep mutations next to domain concerns instead of fat API routes for every CMS form.

## Related

- [Codebase layout](../reference/codebase-layout.md)
- [Account sign-in](../how-to/email-sign-in.md)
- PlantUML sketches under [`diagrams/`](../diagrams/) (may still mention older OAuth flows — treat the guides above as source of truth)
