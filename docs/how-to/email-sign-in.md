# How-to: account sign-in, password resets & user provisioning

Authentication uses **Auth.js v5** (`Credentials` provider) with email and password (`scrypt` salted hashes stored in `users.password_hash`) and **JWT sessions** so Edge middleware can authorize routes without hitting PostgreSQL on every request.

Public account self-registration and automated outbound emails (such as "forgot password" emails) are disabled. Account creation and password resets are handled cleanly inside the portal and via the operator CLI.

## User flow

1. Open `/login`.
2. Enter the email address and password for the account provisioned to you.
3. Click **Sign in**.
   - `officer` and `admin` accounts are directed to `/dashboard` (or `callbackUrl`).
   - `member` accounts are directed to `/profile` (and redirected away from `/dashboard` to `/profile`).

## Changing & resetting passwords (zero-email workflow)

- **Signed-in users:** Open `/profile` and use the **Change password** section (requires current password; minimum 12 characters).
- **Forgot password / locked out:** Ask an `admin` to click **Reset password** next to your account in `/dashboard/members`. The dashboard generates a one-time temporary password (`IEEE-XXXX-XXXX-XXXX`) with a copy button so the admin can share it directly; the user should then change it on `/profile`.

## Local development

Run `pnpm db:seed` in development to create local demo accounts (`admin@ncit.edu.np` and the seeded chair officer account). Override default passwords with `SEED_ADMIN_PASSWORD` and `SEED_OFFICER_PASSWORD` if desired. The seed script refuses to run when `NODE_ENV=production`.

## Provisioning accounts in production

### Option A — In-app Admin UI (`/dashboard/members`)

Signed-in `admin` users can create new `member`, `officer`, or `admin` accounts directly from the **Provision account** panel in `/dashboard/members` (with either a custom password or an auto-generated one-time temporary password).

### Option B — Operator CLI (`pnpm user:create`)

Use the CLI (`scripts/create-admin.ts`) to bootstrap the first admin account or reset access from a server shell:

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
| `member` | Profile & password change (`/profile`), event registration |
| `officer` | CMS dashboard (`/dashboard` content, attendees, messages, mailing list) |
| `admin` | Dashboard + member provisioning, password resets, role management, and settings |

Deactivated accounts (`is_active = false`) are rejected on sign-in and invalidated on JWT refresh.

## Related code

| File | Role |
|------|------|
| `lib/auth/config.ts` | Full Auth.js config (Credentials provider, rate-limited `authorize`, DB-backed JWT role/active refresh) |
| `lib/auth/edge.ts` | Edge-safe Auth.js config used by `middleware.ts` |
| `lib/auth/password.ts` | `scrypt` password hashing and constant-time verification |
| `lib/auth/temp-password.ts` | Readable one-time temporary password generator (`generateTemporaryPassword`) |
| `scripts/create-admin.ts` | Operator CLI (`pnpm user:create`) for provisioning users |
| `app/(public)/profile/` | Profile editor and self-service password change |
| `app/(dashboard)/dashboard/members/` | Admin member provisioning, role updates, activation, and password resets |
| `app/(public)/login/` | Login UI |
