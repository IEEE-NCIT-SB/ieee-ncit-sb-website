# Tasks: Multi-Club Student Branch Website

**Input**: Design documents from `/specs/001-multi-club-website/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

## Phase 1: Missing Pages

**Purpose**: Complete the remaining user-facing pages referenced in the codebase but not yet implemented.

- [ ] T001 [P] Create login page at `app/login/page.tsx` with Google OAuth sign-in button and error state
- [ ] T002 [P] Create profile page at `app/profile/page.tsx` with server action for editing name, bio, avatar, batch, branch
- [ ] T003 [P] Create event registration page at `app/(public)/events/[slug]/register/page.tsx` with guest + member registration flow
- [ ] T004 [P] Create gallery dashboard at `app/(dashboard)/dashboard/gallery/page.tsx` for uploading, viewing, and deleting gallery images
- [ ] T005 [US5] Add feature toggle gating to public layouts for blog, gallery, member directory, event registration, and contact form based on `clubConfig.features`

**Checkpoint**: All referenced pages exist and 404s are resolved.

---

## Phase 2: Edge Cases & Polish

**Purpose**: Handle missing states, rate limiting, error boundaries, and edge cases from the spec.

- [ ] T006 [P] Add error boundaries and loading skeletons to all public pages in `app/(public)`
- [ ] T007 [P] Add rate limiting middleware for contact form POST and auth endpoints in `app/api/contact/route.ts` and `app/api/auth`
- [ ] T008 [P] Handle RustFS upload failures gracefully with user-friendly error messages and image fallback placeholders
- [ ] T009 Implement session role refresh on demotion (ensure middleware rechecks role on each request via session callback)

**Checkpoint**: All edge cases from spec.md are handled.

---

## Phase 3: Tests

**Purpose**: Establish test infrastructure and critical path coverage.

- [ ] T010 [P] Setup Vitest configuration at `vitest.config.ts` with first unit test for RBAC helpers in `lib/__tests__/rbac.test.ts`
- [ ] T011 [P] Setup Playwright at `e2e/` with smoke tests for homepage, events, blog, and team pages
- [ ] T012 Write E2E test for officer content management flow (create event → publish → verify on public site)

**Checkpoint**: Core user flows have automated coverage.

---

## Dependencies & Execution Order

- **Phase 1** tasks T001–T005 are independent and can run in parallel
- **Phase 2** tasks T006–T008 can run in parallel; T009 depends on auth infrastructure (completable standalone)
- **Phase 3** depends on all Phase 1 + Phase 2 being complete
- Suggested order: Phase 1 → Phase 2 → Phase 3

### Parallel Opportunities

```
# All missing pages in parallel:
Task: T001 Login page at app/login/page.tsx
Task: T002 Profile page at app/profile/page.tsx
Task: T003 Event registration at app/(public)/events/[slug]/register/page.tsx
Task: T004 Gallery dashboard at app/(dashboard)/dashboard/gallery/page.tsx

# Edge cases in parallel:
Task: T006 Error boundaries in app/(public)/
Task: T007 Rate limiting in app/api/contact/route.ts
Task: T008 RustFS fallback handling
```

## Implementation Strategy

1. **Phase 1** — deliver all missing pages (resolves existing broken links)
2. **Phase 2** — harden against failures and edge cases
3. **Phase 3** — add test coverage (lowest priority, deferrable)

Total: **12 tasks** (5 parallel in Phase 1, 3 parallel in Phase 2, 3 sequential in Phase 3).
