# Contributing to IEEE NCIT Student Branch Website

Thank you for helping improve the IEEE NCIT Student Branch portal and forkable student-branch template!

## Prerequisites

- **Node.js** 22+
- **pnpm** 12.9+ (`corepack enable pnpm`)
- **Docker & Docker Compose** (for local PostgreSQL 16 and RustFS object storage)

## Local Setup

1. Fork and clone the repository:

   ```bash
   git clone https://github.com/IEEE-NCIT-SB/ieee-ncit-sb-website.git
   cd ieee-ncit-sb-website
   ```

2. Run the automated setup or step through manually:

   ```bash
   make setup
   pnpm dev
   ```

   Or manually:

   ```bash
   pnpm install
   cp .env.example .env
   # Populate DB_PASS, AUTH_SECRET, RUSTFS_ACCESS_KEY, RUSTFS_SECRET_KEY in .env
   docker compose up -d postgres rustfs-next rustfs-next-init
   pnpm db:migrate
   pnpm db:seed
   pnpm dev
   ```

   Open [http://localhost:3000](http://localhost:3000). See [docs/how-to/local-setup.md](./docs/how-to/local-setup.md) for details and demo credentials.

## Guidelines & Architecture

Before modifying UI, content, or schema, please review:

- **[AGENTS.md](./AGENTS.md)** — IEEE Brand Experience color palette, typography, button rules, accessibility floor (WCAG AA contrast), and Comfortable/Large token scale.
- **[DESIGN-SYSTEM.md](./DESIGN-SYSTEM.md)** — Design tokens (`styles/tokens/`), UI primitives (`components/ui/`), and dashboard recipes (`lib/design/ui.ts`).
- **[docs/explanation/architecture.md](./docs/explanation/architecture.md)** — App Router structure, Auth.js JWT/Credentials model, and CMS architecture.
- **[docs/reference/codebase-layout.md](./docs/reference/codebase-layout.md)** — Directory and module map.

### Coding Standards

- Follow the IEEE design tokens in `styles/tokens/` rather than hardcoding brand hex values or ad-hoc font sizes.
- Render all CMS rich text / Markdown with `<SafeContent />` / `contentToSafeHtml()` — never pass unsanitized HTML to `dangerouslySetInnerHTML`.
- Validate all inputs with Zod (`lib/validators.ts`) and enforce role checks (`lib/rbac.ts`) on every Server Action and API route handler.
- Keep commits focused and descriptive (Conventional Commits style such as `feat(events): ...`, `fix(auth): ...`, `docs: ...`).

## Before Opening a Pull Request

Run the full verification suite locally:

```bash
pnpm site:validate
pnpm typecheck
pnpm lint
pnpm test
AUTH_SECRET=local-build-check DATABASE_URL=postgresql://build:build@127.0.0.1:5432/build pnpm build
```

If you changed `lib/db/schema.ts`, also verify `pnpm db:generate` or `pnpm db:migrate` against a local database and note any schema/env changes in your PR description.

## Pull Request Process

1. Create a feature branch from `main` (e.g. `feat/event-checkin-export` or `fix/mobile-nav-focus`).
2. Add or update unit tests in `lib/__tests__/` (or Playwright specs in `e2e/`) when changing logic or user flows.
3. Fill out the [Pull Request Template](./.github/PULL_REQUEST_TEMPLATE.md).
4. Keep UI changes screenshot-verified on both desktop and mobile viewports.

## Contributing from a Chapter Fork (IEEE CS, IEEE WIE, etc.)

If you maintain a downstream chapter fork and want to ship a **core functional improvement or bugfix** so all chapters benefit:

1. Keep your chapter's branding, JSON content, CSS, and overrides isolated inside `site/` and `public/site/` on your fork's `main` branch.
2. Branch directly off `upstream/main` for the shared core change (so your chapter's `site/` edits are not included in the PR):
   ```bash
   git fetch upstream
   git checkout -b feat/your-improvement upstream/main
   ```
3. Make the change, run `pnpm site:validate && pnpm typecheck && pnpm lint && pnpm test`, push the branch to your fork (`git push -u origin feat/your-improvement`), and open a Pull Request against `IEEE-NCIT-SB/ieee-ncit-sb-website:main`.
4. Once merged upstream, pull it into your chapter fork with `git fetch upstream && git merge upstream/main`. See [FORKING.md](./FORKING.md) for the full fork workflow.

## Need Help?

- Open a GitHub Issue using the Bug Report or Feature Request template.
- Reach the branch maintainers at `ieee@ncit.edu.np`.
