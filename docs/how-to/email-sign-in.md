# How-to: account sign-in & user provisioning

Authentication uses **Auth.js v5** (`Credentials` provider) with email and password (`scrypt` salted hashes stored in `users.password_hash`) and **JWT sessions** so Edge middleware can authorize routes without hitting PostgreSQL on every request.

Public account self-registration is disabled; operators provision accounts directly.

## User flow

1. Open `/login`.
2. Enter the email address and password for the account provisioned to you.
3. Click **Sign in**.
   - `officer` and `admin` accounts are directed to `/dashboard` (or `callbackUrl`).
   - `member` accounts are directed to `/profile` (and redirected away from `/dashboard` to `/profile`).

## Local development

Run `pnpm db:seed` in development to create local demo accounts (`admin@ncit.edu.np` and the seeded chair officer account). Override default passwords with `SEED_ADMIN_PASSWORD` and `SEED_OFFICER_PASSWORD` if desired. The seed script refuses to run when `NODE_ENV=production`.

## Provisioning accounts in production

Use the operator CLI (`pnpm user:create`, implemented in `scripts/create-admin.ts`):

```bash
USER_EMAIL=officer@ncit.edu.np \
USER_PASSWORD='use-at-least-12-characters' \
USER_NAME='Branch Officer' \
USER_ROLE=officer \
pnpm user:create
```

Supported flags/env vars:
- `USER_EMAIL` / `--email` — account email (normalized to lowercase)
- `USER_PASSWORD` / `--password` — minimum 12 characters
- `USER_NAME` / `--name` — optional display name
- `USER_ROLE` / `--role` — `admin`, `officer`, or `member` (defaults to `admin`)

Re-running `pnpm user:create` for an existing email updates the user's role, password hash, and active status.

## Roles after sign-in

| Role | Access |
|------|--------|
| `member` | Profile (`/profile`), event registration |
| `officer` | CMS dashboard (`/dashboard` content management) |
| `admin` | Dashboard + member role management + site settings |

Admins can update member roles in `/dashboard/members`. Deactivated accounts (`is_active = false`) are rejected on sign-in and invalidated on JWT refresh.

## Related code

| File | Role |
|------|------|
| `lib/auth/config.ts` | Full Auth.js config (Credentials provider, rate-limited `authorize`, DB-backed JWT role/active refresh) |
| `lib/auth/edge.ts` | Edge-safe Auth.js config used by `middleware.ts` |
| `lib/auth/password.ts` | `scrypt` password hashing and constant-time verification |
| `scripts/create-admin.ts` | Operator CLI (`pnpm user:create`) for provisioning users |
| `app/(public)/login/` | Login UI |
