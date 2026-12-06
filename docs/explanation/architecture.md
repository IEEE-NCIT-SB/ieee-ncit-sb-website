# Explanation: architecture

## What this project is

A **Next.js App Router** site for an IEEE student branch: public marketing pages plus a structured CMS for officers, with an env/config multi-tenant rebrand layer. Content and media live in **PostgreSQL** and **S3-compatible storage** (RustFS in Docker).

## Request path

```text
Browser
  → Next.js (App Router)
      → middleware.ts (Edge JWT check for /dashboard* & /profile)
      → Public pages (RSC + marketing components)
      → /dashboard (officer / admin CMS)
      → /api/* (REST handlers + Auth.js at /api/auth/*)
      → Server actions (lib/actions/*)
  → Postgres (Drizzle ORM)
  → RustFS (S3-compatible media storage + Sharp WebP variants)
```

Outbound email is intentionally disabled: contact messages, event registrations (with on-screen `REG-...` references), and mailing list signups are stored directly in PostgreSQL and managed inside `/dashboard`.

## Auth model

Authentication uses **email and password** (Auth.js v5 `Credentials` provider) with salted `scrypt` password hashes (`lib/auth/password.ts`). Public sign-up is disabled; operators provision accounts via `pnpm user:create`.

- **Sessions:** **JWT** strategy (`edgeAuthConfig` in `lib/auth/edge.ts`) so Edge `middleware.ts` can verify roles without importing Postgres/Node modules.
- **Freshness:** The Node `jwt` callback in `lib/auth/config.ts` refreshes `role` and `isActive` from Postgres and invalidates deactivated accounts.
- **Authorization:** Driven by `users.role` (`member` | `officer` | `admin`) via `lib/rbac.ts`.

## CMS & Multi-Tenant Model

Officers manage structured content rather than a free-form page builder:

- Typed **homepage sections** (`homepage_sections`: hero, scheduled announcements/banners, events preview, posts preview, CTA)
- CRUD for events, posts, custom pages (`/p/[slug]`), team bodies/roles/members, media, menus, and settings
- **Multi-tenant rebranding:** `lib/tenant/resolve.ts` merges `NEXT_PUBLIC_*` overrides over `config/club.config.ts` and injects runtime CSS variables via `<TenantTheme />` only when customized.

## Why modules look this way

- **Club config & tenant resolver** centralize identity and brand tokens so forks rebrand without editing shared components.
- **Split auth (`edge.ts` vs `config.ts`)** keeps Edge middleware free of Node-only DB drivers.
- **Server actions (`lib/actions/*`)** co-locate validation, RBAC, and `revalidatePath` next to domain mutations.

## Related

- [Codebase layout](../reference/codebase-layout.md)
- [Account sign-in](./email-sign-in.md)
- [Rebranding](./rebranding.md)
- PlantUML sketches under [`diagrams/`](../diagrams/) (historical sketches — treat the guides above as source of truth)
