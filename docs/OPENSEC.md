# IEEE NCIT Student Branch Portal
## OpenSec Security Policy & Compliance Documentation

This document describes the security controls, authentication protocols, threat modeling parameters, and compliance standards enforced in the IEEE NCIT Student Branch Portal.

---

## 1. Authentication & Session Security

The application utilizes **Auth.js (NextAuth v5)** for robust, modern session-based authentication.

* **Email magic link**: Authentication uses Auth.js with a one-time link emailed to allowlisted college domains (Resend in production; console logging locally). No passwords are stored.
* **Token Encryption**: Sessions are managed using secure database tokens matching the `sessions` schema.
* **Cookie Isolation**:
  * All session cookies use the `HttpOnly` flag to prevent Cross-Site Scripting (XSS) client-side reads.
  * The `Secure` flag is enforced in production to ensure tokens are only transmitted over TLS (`HTTPS`).
  * `SameSite=Lax` is enforced to defend against Cross-Site Request Forgery (CSRF) exploits.

---

## 2. Authorization & Role-Based Access Control (RBAC)

Access to the administrator and editor paths is gated at the edge using Next.js **Middleware**:

* **Middleware Enforcement**: The file `middleware.ts` intercepts all incoming requests to matching dashboard paths (`/dashboard/:path*`).
* **Role Verification**: Roles are retrieved from the decrypted session and validated against the allowed access mapping (`admin` and `officer` users).
* **Fail-Safe Redirection**: Unauthorized or unauthenticated requests are automatically blocked and redirected to the login gateway.

---

## 3. Database Security & Injection Mitigation

* **Parametrized Queries**: We use **Drizzle ORM** for database interaction. Drizzle compiles all queries into standard parameterized PostgreSQL statements (`select ... where id = $1`), neutralizing SQL injection vulnerabilities.
* **Data Isolation**: Database connection configurations are handled strictly through the `DATABASE_URL` environment variable inside the `.env` file, ensuring no secrets are hardcoded in the codebase.
* **PostgreSQL Container Hardening**: The Postgres database service runs inside an isolated Docker virtual bridge network, exposing only the default port `5432` to the host environment with password authentication.

---

## 4. Media & Object Storage Security (RustFS)

* **Presigned Access**: Media files (event banners, photo gallery uploads) are kept secure. Instead of public write access, the Next.js server acts as an authorized gateway, generating short-lived **S3 Presigned URLs** via the AWS SDK for media operations.
* **File Validation**: Upload APIs validate MIME types (e.g. enforcing image formats) and restrict file size limits before writing to the storage bucket.
* **MIME Sniffing Prevention**: Serves static media with correct `Content-Type` headers to prevent cross-origin content-sniffing scripts from running in browsers.

---

## 5. OWASP Top 10 & API Protections

* **Cross-Site Scripting (XSS)**: Next.js automatically escapes content output inside JSX brackets (`{post.title}`). Where HTML output is necessary (like displaying rich text editor posts), content is sanitized to prevent script injection.
* **Rate Limiting**: Public submission gateways (such as the `/api/contact` contact form and `/blog/newsletter-form`) utilize rate-limiting checks to prevent spam and denial-of-service (DoS) attempts.
* **Transactional Email Security**: Resend SMTP transactional emails are sent from the verified domain `@ncit.edu.np` conforming to strict SPF, DKIM, and DMARC email authentication records.
