# Quickstart Validation Guide: Multi-Club Student Branch Website

## Prerequisites

- Node.js 20+
- pnpm
- PostgreSQL 15+
- Docker (optional, for RustFS)
- Google OAuth credentials (for authentication)

## Setup

```bash
# 1. Install dependencies
pnpm install

# 2. Copy environment variables
cp .env.example .env
# Edit .env with your database URL, OAuth credentials, RustFS config

# 3. Generate and apply database migrations
pnpm db:generate
pnpm db:migrate

# 4. Start development server
pnpm dev
```

## Validation Scenarios

### Scenario 1: Public Site Browsing

**Goal**: Verify public pages render with correct branding.

1. Open `http://localhost:3000`
2. ✅ Homepage shows club name, logo, and tagline from `config/club.config.ts`
3. Navigate to `/events` — should show empty state or events if seeded
4. Navigate to `/blog` — should show empty state or posts if seeded
5. Navigate to `/team` — should show empty state or team members if seeded
6. Navigate to `/gallery` — should show empty state or images if seeded
7. Navigate to `/contact` — form should render with name, email, subject, message fields
8. ✅ All pages display correct club branding from config

### Scenario 2: Authentication

**Goal**: Verify Google OAuth sign-in with domain restriction.

1. Click "Sign In" or navigate to `/login`
2. ✅ Redirected to Google OAuth consent screen
3. Sign in with a `@ncit.edu.np` email
4. ✅ Redirected back, name and avatar visible in header
5. Sign out, try signing in with non-college email
6. ✅ Should be rejected with access denied message

### Scenario 3: Member Profile

**Goal**: Verify authenticated member can manage their profile.

1. Sign in as a member
2. Navigate to `/profile`
3. ✅ View current name, email, bio fields
4. Edit bio and save
5. ✅ Changes persist after page reload

### Scenario 4: Officer Content Management

**Goal**: Verify officer can create and publish content.

1. Sign in as an officer
2. Navigate to `/dashboard/events/new`
3. Fill in event title, description, date, category, cover image
4. ✅ Event created and appears in dashboard list
5. Navigate to `/events` (public)
6. ✅ Event visible on public events page
7. Navigate to `/dashboard/posts/new`
8. Write a blog post with TipTap editor, add tags, publish
9. ✅ Post appears on public blog page with tags

### Scenario 5: Role-Based Access

**Goal**: Verify role enforcement.

1. Sign in as a member
2. ✅ Can view `/dashboard`? — No (redirect to login)
3. ✅ Can access `/profile`? — Yes
4. Sign in as an officer
5. ✅ Can access `/dashboard`? — Yes
6. ✅ Can create events? — Yes
7. ✅ Can change user roles? — No (403 or button hidden)
8. Sign in as an admin
9. ✅ Can access `/dashboard/settings` — Yes
10. ✅ Can change user roles? — Yes

### Scenario 6: Forkability

**Goal**: Verify rebranding works via config-only changes.

1. Edit `config/club.config.ts`:
   - Change `name` to "ACM NCIT Student Chapter"
   - Change `branding.primaryColor` to "#0085CA"
2. Replace `public/logo.svg` with a new logo
3. Reload the site
4. ✅ Club name, colors, and logo updated everywhere
5. Toggle `features.enableGallery` to `false`
6. ✅ Gallery page and navigation link disappear

## Contracts Reference

- [API Contracts](./contracts/api.md)
- [Server Actions](./contracts/server-actions.md)
- [Page Contracts](./contracts/pages.md)
- [Data Model](./data-model.md)

## Expected Outcomes

| Scenario | Expected Result |
|----------|----------------|
| Public browsing | All public pages load with club branding, empty states shown |
| Authentication | Google OAuth works with domain restriction |
| Profile management | Profile editable, changes persist |
| Content management | Events and posts created appear on public site |
| Role enforcement | Members, officers, admins get correct access levels |
| Forkability | Config-only changes rebrand entire site |
