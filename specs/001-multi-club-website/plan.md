# Implementation Plan: Multi-Club Student Branch Website

**Branch**: `001-multi-club-website` | **Date**: 2026-07-22 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-multi-club-website/spec.md`

## Summary

Build a forkable, self-hosted student club website with a public-facing site (events, blog, team, gallery, contact), authenticated member portal, officer dashboard for content management, and admin panel — all driven by a config-based rebranding system so any student club can fork and deploy with minimal changes.

## Technical Context

**Language/Version**: TypeScript 5.6+

**Primary Dependencies**: Next.js 15 (App Router), Drizzle ORM, Auth.js v5, Zod, Astryx UI (React + StyleX), TipTap, Resend, PostHog, Sharp

**Storage**: PostgreSQL 15+ (primary), RustFS S3-compatible (media)

**Testing**: Vitest (unit), Playwright (E2E)

**Target Platform**: Linux VPS via Docker, modern browsers (Chrome, Firefox, Safari, Edge)

**Project Type**: Full-stack web application (Next.js monolith)

**Performance Goals**: Page load <2s on 3G, database query p95 <200ms

**Constraints**: Must run on single VPS, no external SaaS except OAuth, forkable via config-only changes

**Scale/Scope**: ~200 members, ~15 officers, 2-3 admins, ~100 concurrent visitors

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

No constitution file present — gate passes by default.

## Project Structure

### Documentation (this feature)

```text
specs/001-multi-club-website/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
ieee-ncit/
├── app/
│   ├── (public)/                  # Public route group
│   │   ├── page.tsx               # Homepage
│   │   ├── events/
│   │   ├── blog/
│   │   ├── team/
│   │   ├── gallery/
│   │   └── contact/
│   ├── (dashboard)/               # Protected route group
│   │   ├── dashboard/
│   │   │   ├── events/
│   │   │   ├── posts/
│   │   │   ├── members/
│   │   │   ├── settings/
│   │   │   └── layout.tsx
│   │   └── layout.tsx
│   ├── api/                       # Route Handlers
│   │   ├── auth/[...nextauth]/
│   │   ├── events/
│   │   ├── posts/
│   │   ├── members/
│   │   ├── upload/
│   │   └── contact/
│   └── layout.tsx
├── components/
│   ├── ui/                        # Astryx wrapper components
│   ├── forms/
│   ├── layouts/
│   └── branding/
├── lib/
│   ├── db/
│   │   ├── schema.ts
│   │   ├── client.ts
│   │   └── migrations/
│   ├── auth.ts
│   ├── rbac.ts
│   ├── rustfs.ts
│   └── validators.ts
├── config/
│   ├── club.config.ts
│   ├── theme.tokens.ts
│   └── navigation.config.ts
├── hooks/
├── types/
├── public/
├── styles/
├── drizzle.config.ts
├── next.config.js
├── tsconfig.json
└── package.json
```

**Structure Decision**: Next.js App Router monolith with public and dashboard route groups, a `lib/` layer for shared business logic, `config/` for club-specific overrides, and `components/` for reusable UI.

## Complexity Tracking

No constitution violations — gate passes without need for complexity justification.
