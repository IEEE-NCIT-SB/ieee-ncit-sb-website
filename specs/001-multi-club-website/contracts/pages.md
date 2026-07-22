# Page Contracts: Multi-Club Student Branch Website

## Public Pages (Unauthenticated)

| Route | Page | Purpose |
|-------|------|---------|
| `/` | Homepage | Hero, upcoming events (3), recent posts (3), quick links |
| `/events` | Events List | Paginated event grid with category/status filters |
| `/events/[slug]` | Event Detail | Full event info, registration, gallery |
| `/blog` | Blog List | Paginated post grid with tag filter |
| `/blog/[slug]` | Blog Post | Rich text article, author info, related posts |
| `/team` | Team Page | Current exec committee + past committees by year |
| `/gallery` | Gallery | Image grid filterable by event, lightbox viewer |
| `/contact` | Contact Form | Name, email, subject, message form |
| `/search` | Search Results | Full-text search across events, posts, members |

## Dashboard Pages (Authenticated, Officer+)

| Route | Page | Purpose | Role |
|-------|------|---------|------|
| `/dashboard` | Dashboard Home | Overview, recent activity, quick stats | Officer+ |
| `/dashboard/events` | Events Manager | List, create, edit, delete events | Officer+ |
| `/dashboard/events/new` | Create Event | Event creation form | Officer+ |
| `/dashboard/events/[id]` | Edit Event | Event edit form | Officer+ |
| `/dashboard/posts` | Posts Manager | List, create, edit, delete posts | Officer+ |
| `/dashboard/posts/new` | Create Post | Blog post creation with TipTap editor | Officer+ |
| `/dashboard/posts/[id]` | Edit Post | Blog post edit form | Officer+ |
| `/dashboard/members` | Member Management | View members, manage roles, export CSV | Officer+ (Admin for role changes) |
| `/dashboard/settings` | Site Settings | Site name, logo, social links, SEO | Admin |
| `/dashboard/gallery` | Gallery Manager | Upload/manage gallery images | Officer+ |

## Auth Pages

| Route | Page | Purpose |
|-------|------|---------|
| `/login` | Login Page | Google OAuth sign-in button |
| `/profile` | Profile Page | View/edit own profile (Member+) |
