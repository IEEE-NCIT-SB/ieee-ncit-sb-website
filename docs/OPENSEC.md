# IEEE NCIT Student Branch Portal
## OpenSec Security Policy & Compliance Documentation

This document describes the security controls, authentication protocols, input validation, and storage protections enforced in the IEEE NCIT Student Branch Portal.

---

## 1. Authentication & Session Security

The application utilizes **Auth.js (NextAuth v5)** for authentication and session management.

* **Email and password**: Authentication uses Auth.js `Credentials` with salted `scrypt` password hashes (`lib/auth/password.ts`) and constant-time comparison (`timingSafeEqual`). Public sign-up is disabled; operators provision accounts via `pnpm user:create`.
* **Sign-in throttling**: `authorize()` enforces per-email rate limiting (`10` attempts per `15` minutes) to mitigate credential stuffing and brute-force attacks.
* **JWT Session Tokens**: Sessions use encrypted, signed Auth.js JWT cookies so Edge middleware can enforce route protection without database round trips. On Node requests, the `jwt` callback refreshes role and `isActive` state from PostgreSQL and invalidates deactivated accounts.
* **Cookie Isolation**:
  * Session cookies use `HttpOnly` to prevent client-side JavaScript reads.
  * `Secure` is enforced in production over `HTTPS`.
  * `SameSite=Lax` helps protect against Cross-Site Request Forgery (CSRF).

---

## 2. Authorization & Role-Based Access Control (RBAC)

* **Middleware Enforcement**: `middleware.ts` intercepts requests to `/dashboard/*` and `/profile`. Unauthenticated visitors are redirected to `/login` with `callbackUrl`. Authenticated `member` accounts hitting `/dashboard/*` are redirected to `/profile`.
* **Server-side RBAC**: Every Server Action (`lib/actions/*`) and protected REST handler (`app/api/*`) independently verifies the session and required role (`canAccessDashboard` for `officer`/`admin`; `canManageRoles` for `admin`), preventing privilege escalation even if routes are called directly.
* **Admin Safeguards**: Role updates and account deactivations block self-demotion, self-deactivation, and removing the last active `admin`.

---

## 3. Database Security & Injection Mitigation

* **Parameterized Queries**: All database access uses **Drizzle ORM** parameterized statements, protecting against SQL injection.
* **Secrets Management**: Database and storage credentials are supplied via environment variables (`.env`, never committed).
* **Container Network Isolation**: Docker Compose binds PostgreSQL (`5432`) and RustFS (`19000`, `19001`) strictly to `127.0.0.1` on an internal bridge network.

---

## 4. Media & Object Storage Security (RustFS)

* **Media Access**: The media bucket permits anonymous `s3:GetObject` reads for public images; uploads and deletions run exclusively through authenticated server endpoints (`officer`/`admin` only).
* **Upload Validation**: Uploads are capped at **10 MB** (`MAX_IMAGE_UPLOAD_BYTES`), restricted to allowed image MIME types (`jpeg`, `png`, `webp`, `avif`, plus HEIC conversion), and verified by `sharp` image metadata decoding before storage writes.
* **Safe Deletion**: `deleteImage()` strictly validates variant key prefixes before issuing bucket prefix cleanup so unrelated objects cannot be deleted.

---

## 5. XSS, Headers, Rate Limiting & Email Safety

* **XSS Prevention**: React escapes JSX interpolations automatically. CMS HTML and Markdown are sanitized with `sanitize-html` (`lib/sanitize.ts`) via `<SafeContent />` before rendering. JSON-LD scripts escape `<` characters (`\u003c`). Menu and announcement links reject unsafe schemes such as `javascript:`.
* **HTTP Security Headers**: `next.config.ts` sets `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and restrictive `Permissions-Policy` headers on all routes.
* **Rate Limiting**: Public submissions (`/api/contact`, `submitContactForm`, `subscribeToMailingList`), event registrations (`registerForEvent`), password changes (`changeOwnPassword`), and credential sign-in (`authorize`) enforce self-pruning rate limits (`lib/rate-limit.ts`).
* **Zero-Email Password & Export Safety**: Outbound email is disabled. Admin-issued temporary passwords use `crypto.randomBytes` (`lib/auth/temp-password.ts`), `escapeHtml` remains in `lib/email.ts`, and admin CSV exports (members, event attendees, and mailing list subscribers) neutralize spreadsheet formula prefixes (`=`, `+`, `-`, `@`).
