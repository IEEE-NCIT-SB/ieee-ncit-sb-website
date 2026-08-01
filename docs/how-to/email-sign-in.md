# How-to: email sign-in

Members and officers sign in with a **magic link** emailed to an allowlisted college domain. There is no Google OAuth and no password.

## User flow

1. Open `/login`.
2. Enter an `@ncit.edu.np` address (domains come from `config/club.config.ts` → `auth.allowedDomains`).
3. Click **Email me a sign-in link**.
4. Open the link from email (or from the server console in local/dev without Resend).

## Local development without Resend

Leave `RESEND_API_KEY` empty. The app logs:

```text
[auth] Magic link for you@ncit.edu.np
https://localhost:3000/api/auth/callback/resend?…
```

Copy that URL into the browser to finish sign-in.

## Production email

1. Create a [Resend](https://resend.com) API key and verified sender.
2. Set `RESEND_API_KEY` and `EMAIL_FROM` in the environment.
3. Confirm `NEXT_PUBLIC_APP_URL` / Auth.js trust host match the public URL so links in the email are correct.

## Change allowed domains

Edit `config/club.config.ts`:

```ts
auth: {
  allowedDomains: ["ncit.edu.np"],
},
```

Redeploy / restart the app. No schema migration required.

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
| `lib/auth/magic-link.ts` | Email HTML + send/log |
| `lib/auth/allowed-email.ts` | Domain allowlist helper |
| `app/(public)/login/` | Login UI |
