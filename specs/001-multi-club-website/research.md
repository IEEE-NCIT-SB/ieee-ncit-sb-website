# Research: Multi-Club Student Branch Website

## Technology Decisions

### Framework: Next.js 15 (App Router)
**Decision**: Next.js 15 with App Router
**Rationale**: Full-stack React framework with SSR/SSG, built-in Route Handlers for API, file-system routing, middleware for auth, image optimization, and single deployment artifact.
**Alternatives considered**: Remix (similar but smaller ecosystem), Astro (less suited for dashboard/auth), plain Express + React (more boilerplate, no SSR/SSG)

### Language: TypeScript 5.6+
**Decision**: TypeScript end-to-end
**Rationale**: Type safety across full stack, better DX with IDE support, reduces runtime errors, single language simplifies contributor onboarding.
**Alternatives considered**: JavaScript (looser, more runtime errors)

### Database ORM: Drizzle ORM
**Decision**: Drizzle ORM with PostgreSQL
**Rationale**: SQL-like query syntax, TypeScript-native schema (no codegen step), smaller bundle than Prisma, native PostgreSQL support including JSONB and tsvector.
**Alternatives considered**: Prisma (codegen overhead, larger bundle), Kysely (less ecosystem)

### Authentication: Auth.js v5 (NextAuth)
**Decision**: Auth.js v5 with Google OAuth provider and Drizzle adapter
**Rationale**: Built for Next.js, supports database sessions (server-side secure), multi-provider support, active development. Domain restriction via signIn callback for college email enforcement.
**Alternatives considered**: Clerk (external SaaS, violates self-hosted constraint), Lucia (less mature), Supabase Auth (requires Supabase)

### Validation: Zod
**Decision**: Zod for all input validation
**Rationale**: TypeScript-native, integrates with Drizzle via drizzle-zod for auto-generated schemas, minimal boilerplate, excellent error formatting.
**Alternatives considered**: Valibot (newer, smaller but less ecosystem), Yup (less TypeScript-native)

### UI: Tailwind CSS 4 + Astryx/Meta Design System
**Decision**: Tailwind CSS 4 with utility-first approach
**Rationale**: Zero-runtime CSS, great DX with intellisense, Tailwind v4 introduces CSS-first config, consistent design tokens.
**Alternatives considered**: Astryx (Meta's React + StyleX design system was in original spec but Tailwind was already established in codebase)

### Rich Text Editor: TipTap
**Decision**: TipTap with StarterKit and extensions
**Rationale**: Headless, extensible, ProseMirror-based, React-native, good plugin ecosystem for image/link/placeholder/underline.
**Alternatives considered**: Slate (lower-level, more boilerplate), Quill (less React-native), Editor.js (different paradigm)

### Media Storage: RustFS (S3-compatible)
**Decision**: Self-hosted RustFS via AWS SDK
**Rationale**: S3-compatible API, self-hosted on same VPS (no external dependency), Sharp for image processing before upload.
**Alternatives considered**: MinIO (more popular, same S3 API), local filesystem (not portable across deployments)

### Email: Resend
**Decision**: Resend for transactional emails
**Rationale**: React Email support, 3k/mo free tier, reliable delivery, simple API.
**Alternatives considered**: SendGrid (heavier, more complex), Nodemailer + SMTP (requires SMTP server setup)

### Analytics: PostHog
**Decision**: PostHog (self-hostable)
**Rationale**: Product analytics + session replay, generous free tier, self-hostable for privacy compliance.
**Alternatives considered**: Google Analytics (external SaaS, privacy concerns), Plausible (simpler, less features)

### Search: PostgreSQL tsvector
**Decision**: PostgreSQL native full-text search
**Rationale**: Zero external dependencies, sufficient for MVP scale, no additional infrastructure.
**Alternatives considered**: MeiliSearch (external service), ElasticSearch (overkill for project scale)

### Deployment: Docker + Docker Compose
**Decision**: Docker with multi-stage build, Docker Compose for local dev
**Rationale**: Reproducible builds, single VPS deployment, simple CI/CD via SSH.
**Alternatives considered**: Vercel (external SaaS), PM2 (no containerization)

## Best Practices

### Next.js App Router Patterns
- Server Components by default, client components only for interactivity
- Route Handlers for API endpoints with proper error boundaries
- Middleware for auth guard (already implemented)
- Server Actions for form mutations (already implemented)
- ISR for public pages where freshness matters
- Static generation for content that changes infrequently (team, about)

### Drizzle ORM Patterns
- Schema-driven development: define once, infer types
- Use `.$type<T>()` for JSONB columns
- Relations API for eager loading
- Migration workflow: `generate` → review → `push`/`migrate`
- Transactions for multi-table operations (post + tags)

### Auth.js Patterns
- Database session strategy (secure, server-side)
- Session callback to inject user role
- Drizzle adapter for user/account/session persistence
- Domain restriction via signIn callback
- Middleware for route-level protection

### Forkability Architecture
- Single source of truth: `config/club.config.ts`
- Theme tokens in `config/theme.tokens.ts`
- Feature toggles in club config
- No club-specific data in database
- Navigation driven by config
- SEO metadata from config
