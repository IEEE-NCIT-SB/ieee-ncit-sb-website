# How-to: account sign-in

The current login uses an existing email-and-password account. Public registration is disabled; only trusted operators can provision accounts.

## User flow

1. Open `/login`.
2. Enter the email address and password for the account provisioned to you.
3. Click **Sign in**.

## Local development

Run the demo seed in development to create local test accounts. Override the default passwords before seeding if needed. The seed script refuses to run when `NODE_ENV=production`.

## Production accounts

Use the dashboard member management flow or a controlled operator procedure to provision production accounts and set unique passwords. Do not run the demo seed against production.

## Roles after sign-in

| Role | Access |
|------|--------|
| `member` | Profile, event registration |
| `officer` | CMS dashboard (content) |
| `admin` | Dashboard + members + settings |

Promote users in the dashboard (**Members**) or via SQL.

## Related code

| File | Role |
|------|------|
| `lib/auth/config.ts` | Auth.js providers + callbacks |
| `lib/auth/password.ts` | scrypt password hashing and verification |
| `app/(public)/login/` | Login UI |
