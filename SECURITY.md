# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in the IEEE NCIT Student Branch portal, please **do not open a public GitHub issue**.

Instead, report it privately by emailing **ieee@ncit.edu.np** with:

- A clear description of the vulnerability and affected route, file, or component
- Steps to reproduce or a minimal proof of concept
- Potential impact (e.g. authentication bypass, privilege escalation, XSS, PII exposure)

We will acknowledge receipt within 72 hours and coordinate a fix before public disclosure.

## Scope & Security Architecture

Security controls, authentication flows, RBAC enforcement, input sanitization, and media upload protections are documented in [docs/OPENSEC.md](./docs/OPENSEC.md).

## Supported Versions

Security fixes are applied to the `main` branch and deployed continuously via GitHub Actions.
