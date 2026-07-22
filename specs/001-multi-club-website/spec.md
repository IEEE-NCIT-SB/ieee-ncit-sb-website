# Feature Specification: Multi-Club Student Branch Website

**Feature Branch**: `001-multi-club-website`

**Created**: 2026-07-22

**Status**: Draft

**Input**: User description: "Create specification based on IEEE_NCIT_Website_SRS_Forkable.md"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Public Visitor Browsing Club Content (Priority: P1)

A visitor lands on the homepage, sees club branding, upcoming events, recent blog posts, and team info. They browse events, filter by category, view event details, and register for an event. They explore the blog, read articles, and view the team page to learn about the executive committee. They also browse the gallery and submit a contact form.

**Why this priority**: The public-facing site is the primary touchpoint for prospective members, event attendees, and external visitors. Without this, the site has no value.

**Independent Test**: Can be fully tested by visiting the homepage URL, navigating to events, blog, team, gallery, and contact pages. All content must render from seed data with correct branding from club config.

**Acceptance Scenarios**:

1. **Given** the site is deployed with seed data, **When** a visitor navigates to the homepage, **Then** they see the club name, logo, upcoming events preview (max 3), recent blog posts (max 3), and a call-to-action button.
2. **Given** the visitor navigates to the events page, **When** they browse the event list, **Then** they can filter by upcoming/past and category, and click into an event detail page showing description, date, location, and registration option.
3. **Given** a visitor is on an event detail page, **When** they click "Register", **Then** they can register with their name and email (guest) or log in via Google to register as a member.
4. **Given** a visitor is on the blog page, **When** they browse articles, **Then** they can filter by tag, click into an article, and see rich text content, author, and publish date.
5. **Given** a visitor is on the team page, **When** they view the executive committee, **Then** they see photos, names, roles, and bios for current members, with an archive of past committees.
6. **Given** a visitor navigates to the gallery, **When** they browse images, **Then** they can filter by event and view images in a lightbox.
7. **Given** a visitor submits the contact form, **When** they enter name, email, subject, and message, **Then** the form is submitted successfully and a notification is sent to the club email.

---

### User Story 2 - Club Member Managing Their Profile (Priority: P1)

A club member logs in via their college Google account, accesses their profile, views/edits their personal information, and optionally toggles their profile visibility in the member directory.

**Why this priority**: Member authentication and profile management are prerequisites for role-based content management features.

**Independent Test**: Can be tested by logging in with a college Google account, accessing the profile page, editing bio/name, and verifying changes persist on reload.

**Acceptance Scenarios**:

1. **Given** a visitor is not logged in, **When** they click "Login" and authenticate via their college Google account, **Then** they are redirected back and see their name/avatar in the header indicating they are logged in.
2. **Given** a member is logged in, **When** they navigate to their profile, **Then** they can view and edit their name, bio, avatar, and social links.
3. **Given** a member has edited their profile, **When** they save changes, **Then** the updated information is persisted and displayed immediately.
4. **Given** a member accesses the member directory, **When** they search or filter by batch/branch/role, **Then** they see a list of other members with public profiles.

---

### User Story 3 - Officer Managing Events and Content (Priority: P2)

An authenticated officer accesses the dashboard, creates a new event with details and a cover image, publishes a blog post with rich text content and tags, and manages the team page by adding/updating executive members.

**Why this priority**: The dashboard enables club officers to keep the public site current without developer intervention. This is essential for ongoing club operations.

**Independent Test**: Can be tested by logging in as an officer, creating a new event, publishing a blog post, and verifying they appear on the public site.

**Acceptance Scenarios**:

1. **Given** an officer is logged in and on the dashboard, **When** they navigate to Events and click "Create Event", **Then** they can fill in title, description, date, location, category, cover image, and gallery, and save as draft or publish.
2. **Given** an officer has created a blog post with rich text content, **When** they publish it with tags, **Then** it appears on the public blog page with the correct author, tags, and excerpt.
3. **Given** an officer navigates to Team Management, **When** they add a new executive member with photo, role, bio, and social links, **Then** the member appears on the public team page in the correct display order.
4. **Given** an officer views the Member Management page, **When** they search and view registered members, **Then** they can export the member list as CSV.

---

### User Story 4 - Admin Configuring Site Settings (Priority: P3)

An admin accesses the settings panel, updates club branding (name, logo, colors), manages user roles, and moderates content.

**Why this priority**: Admin tools are needed less frequently but are critical for ongoing site maintenance and security.

**Independent Test**: Can be tested by logging in as an admin, changing a site setting, and verifying the change reflects on the public site.

**Acceptance Scenarios**:

1. **Given** an admin is logged in, **When** they navigate to System Settings, **Then** they can update site name, logo, social links, contact email, and SEO defaults, and changes appear immediately on the public site.
2. **Given** an admin views the user administration page, **When** they change a user's role from member to officer, **Then** the user gains officer-level access on their next session.
3. **Given** an admin reviews pending blog posts, **When** they approve or reject a post, **Then** the post's status updates accordingly.

---

### User Story 5 - New Club Forking and Rebranding (Priority: P3)

A developer from another student club forks the repository, updates the club config file with their club's name, colors, logo, and social links, replaces a few asset files, and deploys — without changing any core logic or database schema.

**Why this priority**: Forkability is a core architectural goal that differentiates this project from a single-use site. It must work correctly but is a lower priority than core functionality.

**Independent Test**: Can be tested by creating a fork, changing the club config and theme tokens, redeploying, and verifying the site displays the new branding with all features working.

**Acceptance Scenarios**:

1. **Given** a developer has forked the repository, **When** they edit `config/club.config.ts` to change the club name, colors, and social links, **Then** the public site displays the new branding on all pages without any code changes.
2. **Given** a forking developer replaces the logo and favicon in `public/`, **When** the site reloads, **Then** the new logo and favicon are used site-wide.
3. **Given** a forking developer toggles a feature flag (e.g., disable gallery), **When** the site reloads, **Then** the gallery page and navigation link are removed.
4. **Given** a developer from a new club follows the forking guide, **When** they complete the setup steps, **Then** they can deploy a fully functional, rebranded site in under 30 minutes.

---

### Edge Cases

- What happens when a club has no upcoming events? (Empty state with a message like "No upcoming events — check back soon!")
- How does the system handle an event that's fully booked? (Show "Registration full" and optionally a waitlist option.)
- What happens when a non-college email tries to register? (Rejected with a message explaining the domain restriction.)
- How does the system handle an officer account that was demoted while logged in? (Session role updated on next request via session refresh.)
- What happens when RustFS (media storage) is unavailable? (Images fall back to placeholder, uploads show an error message.)
- How does a forking club handle database setup if they don't have PostgreSQL? (Provide Docker Compose for local development.)

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST display club branding (name, logo, colors, tagline) on all public pages, driven entirely by the club config file.
- **FR-002**: Visitors MUST be able to browse a paginated list of events with filters for upcoming/past and category.
- **FR-003**: Visitors MUST be able to view event detail pages showing full description, date/time, location, cover image, and gallery.
- **FR-004**: Visitors MUST be able to register for events either as authenticated members or as guests (name + email).
- **FR-005**: Visitors MUST be able to browse a paginated list of blog posts with tag/author filtering.
- **FR-006**: Visitors MUST be able to view article detail pages with rich text content, author bio, publish date, and related posts.
- **FR-007**: Visitors MUST be able to view current and past executive committee members with photos, roles, and bios.
- **FR-008**: Visitors MUST be able to browse a gallery of images filterable by event, with lightbox viewing.
- **FR-009**: Visitors MUST be able to submit a contact form (name, email, subject, message) with rate limiting to prevent spam.
- **FR-010**: Members MUST be able to authenticate via Google OAuth, restricted to the college email domain.
- **FR-011**: Members MUST be able to view and edit their own profile (name, bio, avatar, social links, batch, branch).
- **FR-012**: Members MUST be able to browse a searchable member directory filterable by batch, branch, and role.
- **FR-013**: Officers MUST be able to create, edit, and delete events with title, description, date, location, category, cover image, and gallery.
- **FR-014**: Officers MUST be able to create, edit, and delete blog posts with a rich text editor, cover image, tags, and publish/draft status.
- **FR-015**: Officers MUST be able to manage gallery images (upload, delete, associate with events).
- **FR-016**: Officers MUST be able to manage team members (add, edit, reorder, archive executive members).
- **FR-017**: Officers MUST be able to view all registered members and promote members to officer role.
- **FR-018**: Officers MUST be able to export the member list as CSV.
- **FR-019**: Officers MUST be able to view basic analytics (event registration counts, blog post views, member growth over time).
- **FR-020**: Admins MUST be able to update site configuration (name, logo, social links, contact email, SEO defaults).
- **FR-021**: Admins MUST be able to manage user accounts (view all, change roles, disable/enable).
- **FR-022**: Admins MUST be able to moderate pending content (approve/reject blog posts if review workflow is enabled).
- **FR-023**: The system MUST enforce role-based access control: visitors, members, officers, and admins have distinct permissions across routes and API endpoints.
- **FR-024**: A new club MUST be able to fork the repository and rebrand by editing only files in the `config/` directory and replacing assets in `public/` — without modifying core logic, database schema, or API code.
- **FR-025**: Feature toggles defined in club config MUST enable or disable entire sections of the public site (blog, gallery, member directory, event registration, contact form).
- **FR-026**: All UI components MUST derive visual styling (colors, spacing, typography, radii, shadows) from theme tokens — no hardcoded brand colors in component code.
- **FR-027**: The system MUST use database sessions for authentication with secure HTTP-only cookies.
- **FR-028**: All public-facing API endpoints MUST have rate limiting to prevent abuse.
- **FR-029**: All API inputs MUST be validated with a schema validation library.
- **FR-030**: The system MUST support image upload to S3-compatible object storage with server-side optimization before upload.

### Key Entities

- **User**: A person with an account on the system. Has a role (member, officer, admin), profile information (name, email, bio, batch, branch, avatar), Google-authenticated sessions, and may be an event attendee, author, or team member.
- **Event**: A club activity (workshop, seminar, competition, social, or other) with a title, description, date/time, location (physical or online), cover image, gallery, registration settings, and attendee list.
- **Post**: A blog or news article with rich text content, cover image, tags, author, and publish/draft/archived status. May have associated tags for categorization.
- **Tag**: A label used to categorize blog posts. Has a name and URL-friendly slug. Posts can have multiple tags.
- **Team Member**: An executive committee member with name, role (e.g., Chair, Secretary), photo, bio, social links, display order, and academic year association. May or may not be a registered user.
- **Event Attendee**: A registration record linking a user (or guest) to an event. Tracks registration time and attendance status.
- **Site Setting**: A key-value store for dynamic site configuration that can be changed without code deployment. Stores non-branding settings.
- **Club Config**: A configuration file (not database entity) that defines the club's identity, branding, navigation, social links, feature toggles, and auth settings. This is the single source of truth for club-specific information.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A public visitor can browse events, read a blog post, view the team, and submit a contact form — all page loads complete in under 2 seconds on a simulated 3G connection.
- **SC-002**: An authenticated officer can create and publish a new event (including an image upload) in under 3 minutes.
- **SC-003**: Role-based access is correctly enforced across all routes and API endpoints with zero false positives when tested with automated role-matrix tests.
- **SC-004**: A developer from a different student club can fork the repository, rebrand (change name, colors, logo, navigation), and deploy a fully functional site in under 30 minutes without writing any code.
- **SC-005**: The system handles up to 100 concurrent visitors on the public site without performance degradation (page load under 3s).
- **SC-006**: All public pages correctly render empty states when no content exists (e.g., "No upcoming events" message).
- **SC-007**: Contact form spam is effectively prevented with rate limiting — no more than 5 submissions per IP per hour.
- **SC-008**: 95% of authenticated member actions (profile edit, event registration) complete successfully on the first attempt without errors.

## Assumptions

- The club already has a Google OAuth application set up with the college domain configured.
- The college provides a VPS with Linux, sufficient CPU/RAM, and root access for Docker deployment.
- A PostgreSQL 15+ instance is available (self-hosted on the same VPS or managed).
- RustFS (S3-compatible storage) will be self-hosted on the same VPS with sufficient disk space for media uploads.
- Officers and admins have basic technical literacy to use a web dashboard (familiarity with forms, text editors, uploads).
- The college domain for email restriction is `ncit.edu.np` — configurable per club.
- The system uses a single language (TypeScript) end-to-end for maintainability.
- Forking clubs will have basic knowledge of Git, Node.js, and environment variables.
- Club config and theme tokens are the sole source of club identity — no branding is stored in the database.
- Image optimization (resize/compress) happens server-side before upload to reduce storage costs.
- The site will not need horizontal scaling — vertical scaling on the VPS is sufficient.
