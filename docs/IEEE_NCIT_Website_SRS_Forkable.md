# Software Requirements Specification (SRS)
## IEEE NCIT Student Branch Website

**Version:** 2.0 — Multi-Club Forkable Edition  
**Date:** 2026-07-21  
**Author:** NCIT Student Branch Tech Team  
**Status:** Draft — Ready for Review

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Overall Description](#2-overall-description)
3. [System Features](#3-system-features)
4. [External Interface Requirements](#4-external-interface-requirements)
5. [Non-Functional Requirements](#5-non-functional-requirements)
6. [Technology Stack & Architecture](#6-technology-stack--architecture)
7. [Database Schema Design](#7-database-schema-design)
8. [Forkability & Multi-Club Architecture](#8-forkability--multi-club-architecture)
9. [Open Decisions & Next Steps](#9-open-decisions--next-steps)

---

## 1. Introduction

### 1.1 Purpose
This document specifies the complete software requirements for the **IEEE NCIT Student Branch Website** — a unified web platform serving both public visitors (prospective members, event attendees, external organizations) and internal club officers (content management, member tracking, event administration).

### 1.2 Scope
The system is a **single Next.js monolith** deployed on a college-provided VPS. It is designed from the ground up to be **forked and rebranded** by other student clubs (IEEE CS, WIE, other college societies) with minimal configuration changes — primarily frontend theming and content.

### 1.3 Intended Audience
- Current and future student contributors (primary maintainers)
- Club officers (content managers)
- Faculty advisors (oversight)
- External visitors (end users)
- **Future club maintainers** who will fork this repo for their own club

### 1.4 Definitions & Acronyms
| Term | Definition |
|------|------------|
| **RBAC** | Role-Based Access Control |
| **CMS** | Content Management System |
| **Astryx** | Meta's open-source React + StyleX design system |
| **RustFS** | Self-hosted S3-compatible object storage |
| **ISR** | Incremental Static Regeneration (Next.js feature) |
| **Club Config** | A single configuration file that defines a club's identity |
| **Theme Token** | A CSS variable or StyleX token that controls visual appearance |

---

## 2. Overall Description

### 2.1 Product Perspective
A single, self-hosted web application replacing the current static site. It must be:
- **Reusable**: Forkable by other student clubs with minimal configuration.
- **Maintainable**: Written in a single language (TypeScript) with clear conventions.
- **Self-hosted**: Runs entirely on college infrastructure (VPS + Postgres + RustFS).
- **Rebrandable**: A new club should be able to change colors, logo, name, and content without touching core logic.

### 2.2 User Classes & Characteristics
| Role | Description | Count |
|------|-------------|-------|
| **Visitor** | Unauthenticated public user browsing events, blogs, team info | Unlimited |
| **Member** | Authenticated club member with profile access | ~100-200 |
| **Officer** | Can create/edit events, manage content, moderate | ~10-15 |
| **Admin** | Full system access, user management, settings | 2-3 |

### 2.3 Operating Environment
- **Server**: College-provided VPS (Linux, Node.js runtime)
- **Database**: PostgreSQL 15+ (self-hosted or managed)
- **Object Storage**: RustFS (S3-compatible, self-hosted on same VPS)
- **Client**: Modern browsers (Chrome, Firefox, Safari, Edge)

### 2.4 Constraints
- Must be deployable without external SaaS dependencies (except OAuth providers for auth).
- Must work on a single VPS with limited resources.
- Must be forkable by students with basic React/TypeScript knowledge.
- **Must not require code changes for basic rebranding** (colors, logo, name, social links).

---

## 3. System Features

### 3.1 Public Website (Unauthenticated)

#### 3.1.1 Homepage
- Hero section with club branding (driven by Club Config)
- Upcoming events preview (max 3)
- Recent blog posts preview (max 3)
- Quick stats (member count, events held, etc.)
- Call-to-action: Join / Contact us

#### 3.1.2 Events Page
- **Event Listing**: Paginated list of all events with filters (upcoming/past, category)
- **Event Detail**: Full description, date/time, location, gallery, registration link
- **Event Categories**: Workshop, Seminar, Competition, Social, Other

#### 3.1.3 Blog / News
- **Article Listing**: Paginated, filterable by tag/author
- **Article Detail**: Rich text content, author bio, publish date, related posts
- **Tags**: Dynamic tag system for categorization

#### 3.1.4 Team / About
- **Current Executive Committee**: Photo, name, role, bio, social links
- **Past Committees**: Archive by academic year
- **About Section**: Club history, mission, parent organization info (IEEE, ACM, etc.)

#### 3.1.5 Gallery
- Image grid with lightbox view
- Filterable by event
- Lazy loading for performance

#### 3.1.6 Contact
- Contact form (name, email, subject, message)
- Rate-limited to prevent spam
- Sends notification to officer email

### 3.2 Member Portal (Authenticated)

#### 3.2.1 Authentication
- **OAuth**: Google login (leverages college Google accounts)
- **Session-based**: Secure HTTP-only cookies via Auth.js
- **Profile**: View/edit own profile (name, bio, avatar, social links)

#### 3.2.2 Member Directory
- Searchable list of all members
- Filter by batch/branch/role
- Public profiles (optional privacy toggle)

### 3.3 Officer Dashboard (Role: Officer+)

#### 3.3.1 Content Management
- **Create/Edit Events**: Title, description, date, location, category, cover image, gallery
- **Create/Edit Blog Posts**: Rich text editor, cover image, tags, publish/draft status
- **Manage Gallery**: Upload/delete images, associate with events
- **Team Management**: Add/edit executive members, assign roles, upload photos

#### 3.3.2 Member Management
- View all registered members
- Assign/change member roles (promote to officer)
- Export member list (CSV)

#### 3.3.3 Analytics (Basic)
- Event registration counts
- Blog post view counts
- Member growth over time

### 3.4 Admin Panel (Role: Admin)

#### 3.4.1 System Settings
- Site configuration (name, logo, social links, contact email)
- Theme/branding customization
- SEO defaults (meta tags, favicon)

#### 3.4.2 User Administration
- Full user list with role management
- Disable/enable accounts
- View login history

#### 3.4.3 Content Moderation
- Review pending blog posts (if workflow enabled)
- Bulk operations on content

---

## 4. External Interface Requirements

### 4.1 User Interfaces
- **Design System**: Astryx (Meta's React + StyleX design system)
  - Custom themed to club brand colors via Theme Tokens
  - Responsive across mobile, tablet, desktop
- **Admin Dashboard**: Built with Astryx components (tables, forms, modals, navigation)
- **Public Site**: Clean, modern, accessible (WCAG 2.1 AA)

### 4.2 Hardware Interfaces
- None (standard web application)

### 4.3 Software Interfaces
| Interface | Protocol | Purpose |
|-----------|----------|---------|
| PostgreSQL | TCP/5432 | Primary data store |
| RustFS | HTTP/S3 API | Image/media storage |
| Google OAuth | HTTPS/OAuth 2.0 | Authentication |
| SMTP (optional) | TCP/587 | Email notifications |

### 4.4 Communications Interfaces
- RESTful API via Next.js Route Handlers
- JSON request/response format
- Standard HTTP status codes

---

## 5. Non-Functional Requirements

### 5.1 Performance
- Page load time < 2s on 3G
- Image optimization via Next.js `next/image`
- Static generation for public pages where possible
- Database query response < 200ms (p95)

### 5.2 Security
- All authenticated routes protected via middleware
- CSRF protection on forms
- Rate limiting on public APIs (contact form, login)
- Input validation via Zod on all API endpoints
- SQL injection prevention via Drizzle ORM parameterized queries
- XSS prevention via React's built-in escaping
- Secure session cookies (HttpOnly, Secure, SameSite)

### 5.3 Reliability
- 99.5% uptime target (college VPS dependent)
- Database backups daily
- RustFS media backups weekly

### 5.4 Maintainability
- Single language: TypeScript end-to-end
- Clear folder structure (see Section 6)
- Documented API endpoints
- Type-safe database layer (Drizzle + Zod)
- **Separation of core logic from club-specific content**

### 5.5 Scalability
- Horizontal scaling not required (single VPS)
- Vertical scaling via VPS resource upgrades
- Static page generation reduces server load

### 5.6 Accessibility
- WCAG 2.1 AA compliance
- Keyboard navigation support
- Screen reader compatible
- Alt text for all images

---

## 6. Technology Stack & Architecture

### 6.1 System Architecture Diagram

```mermaid
graph TD
    %% Clients
    UserClients["Visitor / Member / Admin Browsers"] -- "HTTP / WebSocket (Port: 3000)" --> NextServer
    
    %% Next.js Standalone Container
    subgraph NextContainer ["Next.js Standalone Server Container"]
        NextServer["Next.js Node.js Server"]
        Middleware["Auth.js Middleware (RBAC)"]
        Drizzle["Drizzle ORM Query Builder"]
        NextServer --> Middleware
        Middleware --> Drizzle
    end

    %% Self-Hosted Docker Services
    subgraph DockerCompose ["Docker Compose Services"]
        PostgresDB[("PostgreSQL Database (Port: 5432)")]
        RustFS[("RustFS Object Storage (Port: 9000/9001)")]
    end

    %% External APIs
    subgraph ExternalAPIs ["External Integrations"]
        GoogleAuth["Google OAuth Provider"]
        ResendSMTP["Resend SMTP Email Service"]
        PostHog["PostHog Product Analytics"]
    end

    %% Connections
    Drizzle -- "SQL Queries" --> PostgresDB
    NextServer -- "S3 API (Upload / Presign)" --> RustFS
    NextServer -- "OAuth Exchange" --> GoogleAuth
    NextServer -- "Send transactional mail" --> ResendSMTP
    UserClients -- "Track telemetry" --> PostHog
```

### 6.2 Use Case Diagram

```mermaid
leftToRightDirection
graph TD
    %% Actors
    subgraph Roles ["User Class Roles"]
        Visitor["Visitor (Anonymous)"]
        Member["Member (Authenticated)"]
        Officer["Officer (Editor)"]
        Admin["Admin (Full Access)"]
    end

    %% Use Cases
    subgraph PublicActions ["Public Use Cases"]
        UC_Browse["Browse Events & blogs"]
        UC_ViewGallery["View Photo Gallery"]
        UC_RegisterEvent["Register for Events"]
        UC_Contact["Submit Contact Queries"]
    end

    subgraph MemberActions ["Member Use Cases"]
        UC_Profile["Manage Profile Credentials"]
        UC_Membership["Apply/Renew Memberships"]
    end

    subgraph OfficerActions ["Officer Use Cases"]
        UC_CreatePost["Write & Edit Blog Posts"]
        UC_ManageEvent["Create & Moderate Events"]
        UC_Upload["Upload Media Assets"]
    end

    subgraph AdminActions ["Admin Use Cases"]
        UC_Users["Manage User Accounts & Roles"]
        UC_Settings["Configure System Theme & Configs"]
        UC_Audit["Audit Log Telemetry"]
    end

    %% Mappings
    Visitor --> UC_Browse
    Visitor --> UC_ViewGallery
    Visitor --> UC_RegisterEvent
    Visitor --> UC_Contact

    Member --> UC_Browse
    Member --> UC_Profile
    Member --> UC_Membership

    Officer --> UC_Browse
    Officer --> UC_Profile
    Officer --> UC_CreatePost
    Officer --> UC_ManageEvent
    Officer --> UC_Upload

    Admin --> UC_Browse
    Admin --> UC_Profile
    Admin --> UC_CreatePost
    Admin --> UC_ManageEvent
    Admin --> UC_Upload
    Admin --> UC_Users
    Admin --> UC_Settings
    Admin --> UC_Audit
```

### 6.3 Core Stack
| Layer | Technology | Rationale |
|-------|------------|-----------|
| **Framework** | Next.js 15 (App Router) | Full-stack React, SSR/SSG, Route Handlers, single deploy |
| **Language** | TypeScript | Type safety, single language for full stack |
| **Database** | PostgreSQL 15+ | Robust, JSONB support, native tsvector search |
| **ORM** | Drizzle ORM | SQL-like queries, TypeScript-native schema, no codegen step, smaller bundle |
| **Auth** | Auth.js (NextAuth v5) | Session-based auth, OAuth providers, Prisma adapter pattern |
| **Validation** | Zod | Type-safe schema validation, integrates with Drizzle via `drizzle-zod` |
| **Forms** | React Hook Form + Zod | Performant form handling with validation |
| **UI Library** | Astryx (Meta Design System) | Production-ready React components, themeable, agent-ready |
| **Styling** | StyleX (via Astryx) | CSS-in-JS with compile-time extraction, type-safe styles |
| **Storage** | RustFS (S3-compatible) | Self-hosted object storage for images/media |
| **Image Processing** | Sharp | Server-side resize/optimize before upload to RustFS |
| **Rich Text Editor** | TipTap | Headless, extensible, React-native, ProseMirror-based |
| **Email** | Resend | React Email support, 3k/mo free tier, reliable delivery |
| **Search** | PostgreSQL tsvector | Native full-text search, zero external deps |
| **Analytics** | PostHog | Self-hostable, product analytics + session replay, generous free tier |
| **Deployment** | Docker + GitHub Actions → VPS | Containerized, reproducible builds, CI/CD to college VPS |

### 6.2 Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        Client Browser                        │
│  (React Components, Astryx UI, Client-side navigation)      │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTPS
┌──────────────────────▼──────────────────────────────────────┐
│                    Next.js App (VPS)                         │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐   │
│  │ App Router  │  │ Route        │  │ Middleware       │   │
│  │ (RSC/SSC)   │  │ Handlers     │  │ (Auth/RBAC)      │   │
│  └─────────────┘  └──────────────┘  └──────────────────┘   │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐   │
│  │ Drizzle ORM │  │ Auth.js      │  │ Zod Validators   │   │
│  │ (Type-safe) │  │ (Sessions)   │  │ (Input safety)   │   │
│  └─────────────┘  └──────────────┘  └──────────────────┘   │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐   │
│  │ Club Config │  │ Theme        │  │ Shared           │   │
│  │ (JSON/TS)   │  │ Tokens       │  │ Components       │   │
│  └─────────────┘  └──────────────┘  └──────────────────┘   │
└──────────┬─────────────────────┬────────────────────────────┘
           │                     │
    ┌──────▼──────┐     ┌───────▼────────┐
    │ PostgreSQL  │     │ RustFS (S3)    │
    │ (Data)      │     │ (Images/Media) │
    └─────────────┘     └────────────────┘
```

### 6.3 Project Structure

```
student-club-website/              ← Rename to your club (e.g., ieee-ncit, acm-ncit)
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
│   │   │   └── layout.tsx         # Dashboard shell with nav
│   │   └── layout.tsx             # Auth guard middleware
│   ├── api/                       # Route Handlers
│   │   ├── auth/[...nextauth]/    # Auth.js endpoints
│   │   ├── events/
│   │   ├── posts/
│   │   ├── members/
│   │   ├── upload/                # Image upload to RustFS
│   │   └── contact/
│   └── layout.tsx                 # Root layout (Astryx provider + Theme)
├── components/
│   ├── ui/                        # Astryx wrapper components
│   ├── forms/                     # Form components (RHF + Zod)
│   ├── layouts/                   # Layout shells (Header, Footer, Sidebar)
│   └── branding/                  # Club-specific brand components
├── lib/
│   ├── db/                        # Drizzle client & schema
│   │   ├── schema.ts              # Database schema definition
│   │   ├── client.ts              # Drizzle client instance
│   │   └── migrations/            # SQL migration files
│   ├── auth.ts                    # Auth.js configuration
│   ├── rbac.ts                    # Role checking utilities
│   ├── rustfs.ts                  # S3 client for RustFS
│   └── validators.ts              # Zod schemas (from drizzle-zod)
├── config/                        # ← NEW: Club-specific configuration
│   ├── club.config.ts             # Single source of truth for club identity
│   ├── theme.tokens.ts            # Color, font, spacing tokens
│   └── navigation.config.ts       # Nav links, footer links, social links
├── hooks/                         # Custom React hooks
├── types/                         # Shared TypeScript types
├── public/                        # Static assets
│   └── logo.svg                   # Club logo (replaceable)
├── styles/                        # Global styles (StyleX)
├── drizzle.config.ts
├── next.config.js
├── tsconfig.json
└── package.json
```

### 6.4 Authentication & Authorization Flow

**Auth.js Configuration:**
- **Provider**: Google OAuth 2.0 (primary), Credentials (fallback)
- **Adapter**: Custom Drizzle adapter (stores users, sessions, accounts in Postgres)
- **Session Strategy**: Database sessions (secure, server-side)
- **Callbacks**:
  - `signIn`: Restrict to college domain if configured
  - `session`: Inject `user.role` into session
  - `jwt`: Not used (database strategy)

**RBAC Implementation:**
```typescript
// roles: 'member' | 'officer' | 'admin'

// 1. Database: role column on users table
// 2. Session: exposed via Auth.js session callback
// 3. Middleware: route-level protection in middleware.ts
// 4. API: action-level checks in each Route Handler
// 5. UI: conditional rendering based on session.role
```

**Route Protection Matrix:**
| Route | Visitor | Member | Officer | Admin |
|-------|---------|--------|---------|-------|
| `/` (Home) | ✅ | ✅ | ✅ | ✅ |
| `/events/*` | ✅ | ✅ | ✅ | ✅ |
| `/blog/*` | ✅ | ✅ | ✅ | ✅ |
| `/dashboard` | ❌ | ❌ | ✅ | ✅ |
| `/dashboard/members` | ❌ | ❌ | ✅ | ✅ |
| `/dashboard/settings` | ❌ | ❌ | ❌ | ✅ |
| `/api/events` (GET) | ✅ | ✅ | ✅ | ✅ |
| `/api/events` (POST) | ❌ | ❌ | ✅ | ✅ |
| `/api/members` (GET) | ❌ | ✅ | ✅ | ✅ |
| `/api/members/roles` (PATCH) | ❌ | ❌ | ❌ | ✅ |

---

## 7. Database Schema Design

### 7.1 Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    users {
        uuid id PK
        varchar email UK
        varchar name
        varchar role "admin | officer | member | user"
        varchar image
        boolean is_active
        timestamp created_at
    }

    accounts {
        uuid id PK
        uuid user_id FK
        varchar type
        varchar provider
        varchar provider_account_id
        text refresh_token
        text access_token
    }

    sessions {
        uuid id PK
        uuid user_id FK
        timestamp expires
        varchar session_token UK
    }

    team_members {
        integer id PK
        uuid user_id FK "nullable"
        varchar name
        varchar role
        text bio
        varchar photo
        varchar email
        varchar linkedin
        varchar github
        varchar twitter
        integer display_order
        boolean is_active
        varchar academic_year
        timestamp created_at
    }

    events {
        integer id PK
        varchar title
        varchar slug UK
        text description
        text short_description
        varchar cover_image
        varchar category "workshop | seminar | competition | social | other"
        varchar status "draft | published | archived"
        timestamp start_date
        timestamp end_date
        varchar venue
        boolean is_online
        varchar meeting_link
        boolean registration_open
        text gallery "JSON string array"
        uuid created_by FK
        timestamp created_at
    }

    posts {
        integer id PK
        varchar title
        varchar slug UK
        text content
        text excerpt
        varchar cover_image
        varchar status "draft | published"
        timestamp published_at
        uuid author_id FK
        timestamp created_at
    }

    tags {
        integer id PK
        varchar name
        varchar slug UK
    }

    post_tags {
        integer post_id FK
        integer tag_id FK
    }

    %% Relations
    users ||--o{ accounts : "has oauth link"
    users ||--o{ sessions : "possesses active"
    users ||--o{ team_members : "represents organization profile"
    users ||--o{ events : "organizes"
    users ||--o{ posts : "authors"
    posts ||--o{ post_tags : "contains"
    tags ||--o{ post_tags : "categorizes"
```

### 7.2 Schema Overview (Drizzle ORM)

All tables defined in `lib/db/schema.ts` using Drizzle's TypeScript-native API.

```typescript
// lib/db/schema.ts

import { 
  pgTable, serial, text, varchar, timestamp, boolean, 
  integer, pgEnum, index, uniqueIndex, jsonb 
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ─── Enums ───────────────────────────────────────────────
export const roleEnum = pgEnum("user_role", ["member", "officer", "admin"]);
export const eventCategoryEnum = pgEnum("event_category", [
  "workshop", "seminar", "competition", "social", "other"
]);
export const contentStatusEnum = pgEnum("content_status", [
  "draft", "published", "archived"
]);

// ─── Users (Auth.js managed + custom fields) ─────────────
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  name: text("name").notNull(),
  image: text("image"),                    // Avatar URL from OAuth or upload
  role: roleEnum("role").notNull().default("member"),
  bio: text("bio"),
  batch: varchar("batch", { length: 20 }),   // e.g., "2024", "2025"
  branch: varchar("branch", { length: 50 }), // e.g., "Computer Science"
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [
  uniqueIndex("users_email_idx").on(t.email),
  index("users_role_idx").on(t.role),
]);

// ─── Auth.js Required Tables ─────────────────────────────
export const accounts = pgTable("accounts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 255 }).notNull(),
  provider: varchar("provider", { length: 255 }).notNull(),
  providerAccountId: varchar("provider_account_id", { length: 255 }).notNull(),
  refresh_token: text("refresh_token"),
  access_token: text("access_token"),
  expires_at: integer("expires_at"),
  token_type: varchar("token_type", { length: 255 }),
  scope: varchar("scope", { length: 255 }),
  id_token: text("id_token"),
  session_state: varchar("session_state", { length: 255 }),
});

export const sessions = pgTable("sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  sessionToken: varchar("session_token", { length: 255 }).notNull().unique(),
  expires: timestamp("expires", { withTimezone: true }).notNull(),
});

export const verificationTokens = pgTable("verification_tokens", {
  identifier: varchar("identifier", { length: 255 }).notNull(),
  token: varchar("token", { length: 255 }).notNull().unique(),
  expires: timestamp("expires", { withTimezone: true }).notNull(),
});

// ─── Events ──────────────────────────────────────────────
export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  slug: varchar("slug", { length: 200 }).notNull().unique(),
  description: text("description").notNull(),
  shortDescription: text("short_description"), // For cards/previews
  category: eventCategoryEnum("category").notNull().default("other"),
  status: contentStatusEnum("status").notNull().default("draft"),

  // Timing
  startDate: timestamp("start_date", { withTimezone: true }).notNull(),
  endDate: timestamp("end_date", { withTimezone: true }),

  // Location
  venue: text("venue"),
  isOnline: boolean("is_online").notNull().default(false),
  meetingLink: text("meeting_link"),

  // Media
  coverImage: text("cover_image"),           // RustFS URL
  gallery: jsonb("gallery").$type<string[]>(), // Array of RustFS URLs

  // Metadata
  maxAttendees: integer("max_attendees"),
  registrationOpen: boolean("registration_open").notNull().default(false),

  // Authoring
  createdBy: integer("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [
  uniqueIndex("events_slug_idx").on(t.slug),
  index("events_category_idx").on(t.category),
  index("events_status_idx").on(t.status),
  index("events_date_idx").on(t.startDate),
]);

// ─── Blog Posts ──────────────────────────────────────────
export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  slug: varchar("slug", { length: 200 }).notNull().unique(),
  content: text("content").notNull(),          // Rich text (Markdown/HTML)
  excerpt: text("excerpt"),                    // Auto-generated or manual
  coverImage: text("cover_image"),             // RustFS URL

  status: contentStatusEnum("status").notNull().default("draft"),
  publishedAt: timestamp("published_at", { withTimezone: true }),

  // Authoring
  authorId: integer("author_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [
  uniqueIndex("posts_slug_idx").on(t.slug),
  index("posts_status_idx").on(t.status),
  index("posts_author_idx").on(t.authorId),
]);

// ─── Tags (for Posts) ────────────────────────────────────
export const tags = pgTable("tags", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 50 }).notNull().unique(),
  slug: varchar("slug", { length: 50 }).notNull().unique(),
});

export const postTags = pgTable("post_tags", {
  postId: integer("post_id").notNull().references(() => posts.id, { onDelete: "cascade" }),
  tagId: integer("tag_id").notNull().references(() => tags.id, { onDelete: "cascade" }),
}, (t) => [
  uniqueIndex("post_tags_unique_idx").on(t.postId, t.tagId),
]);

// ─── Team / Executive Committee ──────────────────────────
export const teamMembers = pgTable("team_members", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
  name: varchar("name", { length: 100 }).notNull(),
  role: varchar("role", { length: 100 }).notNull(), // e.g., "Chair", "Vice Chair", "Secretary"
  bio: text("bio"),
  photo: text("photo"),                        // RustFS URL
  email: varchar("email", { length: 320 }),
  linkedin: text("linkedin"),
  github: text("github"),
  twitter: text("twitter"),
  displayOrder: integer("display_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  academicYear: varchar("academic_year", { length: 20 }).notNull(), // e.g., "2025-2026"
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ─── Event Attendees (Registration) ──────────────────────
export const eventAttendees = pgTable("event_attendees", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id").notNull().references(() => events.id, { onDelete: "cascade" }),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }),
  // For non-member registrations
  guestName: varchar("guest_name", { length: 100 }),
  guestEmail: varchar("guest_email", { length: 320 }),

  registeredAt: timestamp("registered_at", { withTimezone: true }).notNull().defaultNow(),
  attended: boolean("attended").notNull().default(false),
}, (t) => [
  uniqueIndex("event_attendees_unique_idx").on(t.eventId, t.userId),
]);

// ─── Site Settings ───────────────────────────────────────
export const siteSettings = pgTable("site_settings", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: text("value"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

// ─── Relations ───────────────────────────────────────────
export const usersRelations = relations(users, ({ many }) => ({
  posts: many(posts),
  eventsCreated: many(events),
  eventAttendees: many(eventAttendees),
  accounts: many(accounts),
  sessions: many(sessions),
}));

export const postsRelations = relations(posts, ({ one, many }) => ({
  author: one(users, { fields: [posts.authorId], references: [users.id] }),
  tags: many(postTags),
}));

export const tagsRelations = relations(tags, ({ many }) => ({
  posts: many(postTags),
}));

export const postTagsRelations = relations(postTags, ({ one }) => ({
  post: one(posts, { fields: [postTags.postId], references: [posts.id] }),
  tag: one(tags, { fields: [postTags.tagId], references: [tags.id] }),
}));

export const eventsRelations = relations(events, ({ one, many }) => ({
  creator: one(users, { fields: [events.createdBy], references: [users.id] }),
  attendees: many(eventAttendees),
}));

export const eventAttendeesRelations = relations(eventAttendees, ({ one }) => ({
  event: one(events, { fields: [eventAttendees.eventId], references: [events.id] }),
  user: one(users, { fields: [eventAttendees.userId], references: [users.id] }),
}));

// ─── Type Exports ────────────────────────────────────────
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Event = typeof events.$inferSelect;
export type NewEvent = typeof events.$inferInsert;
export type Post = typeof posts.$inferSelect;
export type NewPost = typeof posts.$inferInsert;
export type TeamMember = typeof teamMembers.$inferSelect;
export type SiteSetting = typeof siteSettings.$inferSelect;
```

### 7.2 Key Design Decisions

1. **JSONB for Gallery**: Event galleries use `jsonb` array of URLs rather than a separate table — simpler for this scale, easily queryable.
2. **Slug-based URLs**: All public content (events, posts) uses URL-safe slugs for SEO and readability.
3. **Soft References**: Team members can exist without a user account (external guests, alumni), hence `userId` is nullable.
4. **Guest Registration**: Event attendees support both authenticated users and guest registrations (name + email).
5. **Site Settings**: Key-value store for dynamic configuration without code changes.

---

## 8. Forkability & Multi-Club Architecture

### 8.1 Design Philosophy

The codebase is structured so that a new club can fork the repo, change a few configuration files, replace the logo, and deploy — **without touching any core logic, database schema, or API code**.

> **Golden Rule**: If a change is club-specific, it lives in `config/`. If it's universal, it lives in `lib/`, `components/`, or `app/`.

### 8.2 Configuration-Driven Architecture

#### 8.2.1 Club Config (`config/club.config.ts`)

Single source of truth for club identity. Every component that displays the club name, logo, or parent organization reads from here.

```typescript
// config/club.config.ts

export const clubConfig = {
  // ─── Identity ──────────────────────────────────────────
  name: "IEEE NCIT Student Branch",
  shortName: "IEEE NCIT",
  slug: "ieee-ncit",                    // Used in URLs, meta tags

  // ─── Parent Organization ───────────────────────────────
  parentOrg: {
    name: "IEEE",
    fullName: "Institute of Electrical and Electronics Engineers",
    url: "https://ieee.org",
    logo: "/parent-logo.svg",
  },

  // ─── College ───────────────────────────────────────────
  college: {
    name: "NCIT",
    fullName: "Nepal College of Information Technology",
    url: "https://ncit.edu.np",
    location: "Balkumari, Lalitpur",
  },

  // ─── Branding ──────────────────────────────────────────
  branding: {
    primaryColor: "#00629B",           // IEEE blue
    secondaryColor: "#009CA6",
    accentColor: "#FFB81C",
    logo: "/logo.svg",
    favicon: "/favicon.ico",
  },

  // ─── Contact ───────────────────────────────────────────
  contact: {
    email: "ieee@ncit.edu.np",
    phone: "+977-1-XXXXXXX",
    address: "Balkumari, Lalitpur, Nepal",
  },

  // ─── Social Links ──────────────────────────────────────
  social: {
    facebook: "https://facebook.com/ieeencit",
    instagram: "https://instagram.com/ieeencit",
    linkedin: "https://linkedin.com/company/ieeencit",
    twitter: "https://twitter.com/ieeencit",
    github: "https://github.com/ieeencit",
    discord: "https://discord.gg/ieeencit",
  },

  // ─── Features ──────────────────────────────────────────
  features: {
    enableBlog: true,
    enableGallery: true,
    enableMemberDirectory: true,
    enableEventRegistration: true,
    enableContactForm: true,
    enableNewsletter: false,           // Can toggle off
  },

  // ─── SEO ───────────────────────────────────────────────
  seo: {
    title: "IEEE NCIT Student Branch",
    description: "Official website of IEEE NCIT Student Branch...",
    keywords: ["IEEE", "NCIT", "student branch", "Nepal"],
    ogImage: "/og-image.jpg",
  },

  // ─── Auth ──────────────────────────────────────────────
  auth: {
    allowedDomains: ["ncit.edu.np"],   // Restrict Google login to college domain
    enableGuestRegistration: true,     // Allow non-members to register for events
  },

  // ─── Navigation ────────────────────────────────────────
  navigation: {
    header: [
      { label: "Home", href: "/" },
      { label: "Events", href: "/events" },
      { label: "Blog", href: "/blog" },
      { label: "Team", href: "/team" },
      { label: "Gallery", href: "/gallery" },
      { label: "Contact", href: "/contact" },
    ],
    footer: {
      quickLinks: [
        { label: "About Us", href: "/about" },
        { label: "Join IEEE", href: "https://ieee.org/join" },
      ],
      resources: [
        { label: "IEEE Xplore", href: "https://ieeexplore.ieee.org" },
        { label: "IEEE Spectrum", href: "https://spectrum.ieee.org" },
      ],
    },
  },
} as const;

export type ClubConfig = typeof clubConfig;
```

#### 8.2.2 Theme Tokens (`config/theme.tokens.ts`)

StyleX theme tokens that drive the entire visual appearance. A new club changes these values, and every component updates automatically.

```typescript
// config/theme.tokens.ts

import * as stylex from "@stylexjs/stylex";

export const colors = stylex.defineVars({
  // Primary palette
  primary50: "#E6F2F8",
  primary100: "#B3D9EC",
  primary200: "#80C0E0",
  primary300: "#4DA7D4",
  primary400: "#1A8EC8",
  primary500: "#00629B",    // Main brand color
  primary600: "#00527F",
  primary700: "#004263",
  primary800: "#003247",
  primary900: "#00222B",

  // Secondary palette
  secondary50: "#E6F7F8",
  secondary100: "#B3EBEE",
  secondary200: "#80DFE4",
  secondary300: "#4DD3DA",
  secondary400: "#1AC7D0",
  secondary500: "#009CA6",
  secondary600: "#00828A",
  secondary700: "#00686E",
  secondary800: "#004E52",
  secondary900: "#003436",

  // Accent
  accent500: "#FFB81C",

  // Neutrals
  gray50: "#F9FAFB",
  gray100: "#F3F4F6",
  gray200: "#E5E7EB",
  gray300: "#D1D5DB",
  gray400: "#9CA3AF",
  gray500: "#6B7280",
  gray600: "#4B5563",
  gray700: "#374151",
  gray800: "#1F2937",
  gray900: "#111827",

  // Semantic
  success: "#10B981",
  warning: "#F59E0B",
  error: "#EF4444",
  info: "#3B82F6",

  // Text
  textPrimary: "#111827",
  textSecondary: "#6B7280",
  textInverse: "#FFFFFF",

  // Background
  bgPrimary: "#FFFFFF",
  bgSecondary: "#F9FAFB",
  bgInverse: "#111827",
});

export const spacing = stylex.defineVars({
  xs: "4px",
  sm: "8px",
  md: "16px",
  lg: "24px",
  xl: "32px",
  "2xl": "48px",
  "3xl": "64px",
  "4xl": "96px",
});

export const typography = stylex.defineVars({
  fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
  fontFamilyHeading: "'Inter', system-ui, -apple-system, sans-serif",

  textXs: "12px",
  textSm: "14px",
  textBase: "16px",
  textLg: "18px",
  textXl: "20px",
  text2xl: "24px",
  text3xl: "30px",
  text4xl: "36px",
  text5xl: "48px",
  text6xl: "60px",

  fontWeightNormal: "400",
  fontWeightMedium: "500",
  fontWeightSemibold: "600",
  fontWeightBold: "700",

  lineHeightTight: "1.25",
  lineHeightNormal: "1.5",
  lineHeightRelaxed: "1.75",
});

export const radii = stylex.defineVars({
  none: "0px",
  sm: "4px",
  md: "8px",
  lg: "12px",
  xl: "16px",
  full: "9999px",
});

export const shadows = stylex.defineVars({
  sm: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
  md: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
  lg: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
  xl: "0 20px 25px -5px rgb(0 0 0 / 0.1)",
});
```

### 8.3 Forking Guide (For Future Clubs)

#### Step 1: Fork the Repo
```bash
git clone https://github.com/ieeencit/student-club-website.git
mv student-club-website acm-ncit
cd acm-ncit
```

#### Step 2: Update Club Config
Edit `config/club.config.ts`:
```typescript
name: "ACM NCIT Student Chapter",
shortName: "ACM NCIT",
slug: "acm-ncit",
parentOrg: { name: "ACM", fullName: "Association for Computing Machinery", url: "https://acm.org" },
branding: { primaryColor: "#0085CA", secondaryColor: "#74A9E3", accentColor: "#F5A623" },
// ... update all club-specific fields
```

#### Step 3: Update Theme Tokens
Edit `config/theme.tokens.ts`:
```typescript
// Change primary colors to ACM blue
primary500: "#0085CA",
primary600: "#006BA3",
// ... adjust other tokens
```

#### Step 4: Replace Assets
```bash
# Replace logo and favicon
rm public/logo.svg public/favicon.ico
cp ~/acm-logo.svg public/logo.svg
cp ~/acm-favicon.ico public/favicon.ico
```

#### Step 5: Update Environment
```bash
# .env
NEXT_PUBLIC_APP_URL="https://acm.ncit.edu.np"
AUTH_GOOGLE_ID="your-acm-google-client-id"
RUSTFS_BUCKET="acm-ncit-media"
```

#### Step 6: Customize (Optional)
- Add/remove navigation items in `club.config.ts`
- Toggle features (disable gallery if not needed)
- Add custom pages in `app/(public)/`
- Override components in `components/branding/`

#### Step 7: Deploy
```bash
npm install
npm run db:generate
npm run db:migrate
npm run build
npm start
```

> **No database schema changes. No API code changes. No component logic changes.**

### 8.4 Component Architecture for Rebrandability

All UI components should accept theme tokens via StyleX. No hardcoded colors.

```typescript
// components/ui/Button.tsx — Example of theme-driven component

import * as stylex from "@stylexjs/stylex";
import { colors, spacing, radii } from "@/config/theme.tokens";

const styles = stylex.create({
  base: {
    padding: `${spacing.md} ${spacing.lg}`,
    borderRadius: radii.md,
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  primary: {
    backgroundColor: colors.primary500,
    color: colors.textInverse,
    ":hover": {
      backgroundColor: colors.primary600,
    },
  },
  secondary: {
    backgroundColor: colors.secondary500,
    color: colors.textInverse,
    ":hover": {
      backgroundColor: colors.secondary600,
    },
  },
  outline: {
    backgroundColor: "transparent",
    border: `2px solid ${colors.primary500}`,
    color: colors.primary500,
    ":hover": {
      backgroundColor: colors.primary500,
      color: colors.textInverse,
    },
  },
});

// Usage: <Button variant="primary">Join Now</Button>
// Automatically uses the club's primary color from theme.tokens.ts
```

### 8.5 Database Neutrality

The database schema is **club-agnostic**. No club name, color, or branding is stored in the database. All club identity comes from `config/club.config.ts`.

| What | Where | Fork Impact |
|------|-------|-------------|
| Club name, logo, colors | `config/` | Edit files |
| Navigation, social links | `config/` | Edit files |
| Feature toggles | `config/` | Edit files |
| Events, posts, members | Database | No change needed |
| API endpoints | `app/api/` | No change needed |
| Auth logic | `lib/auth.ts` | No change needed |
| RBAC | `lib/rbac.ts` | No change needed |
| Core components | `components/ui/` | No change needed |
| Layout components | `components/layouts/` | No change needed |

### 8.6 Multi-Club Deployment Options

| Option | Use Case | Setup |
|--------|----------|-------|
| **Fork + Separate Deploy** | Each club has full control | Standard fork, separate VPS/DB |
| **Fork + Shared Infrastructure** | Same college, shared VPS | Same VPS, different DBs, different ports |
| **Template Repo** | New clubs start from template | Set as GitHub template, use "Use this template" button |

---

## 9. Open Decisions & Next Steps

### 9.1 Technology Decisions (Finalized)
| # | Decision | Selection | Rationale |
|---|----------|-----------|-----------|
| 1 | **Rich Text Editor** | **TipTap** | Extensible, React-native, headless, good ecosystem |
| 2 | **Email Service** | **Resend** | Free tier (3k emails/mo), React Email support, reliable delivery |
| 3 | **Image Processing** | **Sharp + RustFS** | Sharp for server-side resize/optimize before upload to RustFS |
| 4 | **Search** | **PostgreSQL tsvector** | Native full-text search, no external deps, good for MVP scale |
| 5 | **Analytics** | **PostHog** | Self-hostable, product analytics + session replay, generous free tier |
| 6 | **Deployment** | **Docker + GitHub Actions** | Containerized, reproducible, CI/CD to VPS via SSH |

### 9.2 Implementation Phases

**Phase 1: Foundation (Week 1-2)**
- [ ] Initialize Next.js project with TypeScript
- [ ] Setup Drizzle ORM + PostgreSQL + migrations
- [ ] Configure Auth.js with Google OAuth
- [ ] Implement RBAC middleware
- [ ] Setup RustFS connection
- [ ] Create `config/` directory with `club.config.ts` and `theme.tokens.ts`
- [ ] Deploy basic scaffold to VPS

**Phase 2: Public Site (Week 3-4)**
- [ ] Homepage with Astryx components + theme tokens
- [ ] Events listing + detail pages
- [ ] Blog listing + detail pages
- [ ] Team/About page
- [ ] Gallery page
- [ ] Contact form with rate limiting
- [ ] All pages reading from `club.config.ts`

**Phase 3: Dashboard (Week 5-6)**
- [ ] Officer dashboard layout
- [ ] Event CRUD with image upload
- [ ] Blog post CRUD with rich text
- [ ] Member list view
- [ ] Team management

**Phase 4: Polish & Forkability (Week 7-8)**
- [ ] Admin settings panel
- [ ] SEO optimization (metadata API using `club.config.ts`)
- [ ] Accessibility audit
- [ ] Performance optimization
- [ ] Write FORKING.md guide
- [ ] Test fork with dummy club (e.g., "Test Club")
- [ ] Create GitHub template repository

### 9.3 Success Criteria
- [ ] Public site loads in < 2s on 3G
- [ ] All CRUD operations functional in dashboard
- [ ] Role-based access correctly enforced
- [ ] **A new club can fork, rebrand, and deploy in < 30 minutes**
- [ ] 99.5% uptime over 30 days

---

## Appendix A: Dependencies

```json
{
  "dependencies": {
    "next": "^15.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "drizzle-orm": "^0.45.0",
    "drizzle-zod": "^0.6.0",
    "pg": "^8.13.0",
    "next-auth": "^5.0.0-beta",
    "@auth/drizzle-adapter": "^1.0.0",
    "zod": "^3.23.0",
    "react-hook-form": "^7.53.0",
    "@hookform/resolvers": "^3.9.0",
    "@aws-sdk/client-s3": "^3.600.0",
    "sharp": "^0.33.0",
    "@astryx/react": "^0.1.0",
    "@stylexjs/stylex": "^0.9.0",
    "@tiptap/react": "^2.11.0",
    "@tiptap/starter-kit": "^2.11.0",
    "@tiptap/extension-image": "^2.11.0",
    "@tiptap/extension-link": "^2.11.0",
    "@tiptap/extension-placeholder": "^2.11.0",
    "@tiptap/extension-underline": "^2.11.0",
    "resend": "^4.0.0",
    "posthog-js": "^1.180.0",
    "@posthog/nextjs": "^1.0.0"
  },
  "devDependencies": {
    "typescript": "^5.6.0",
    "@types/node": "^22.0.0",
    "@types/react": "^19.0.0",
    "@types/pg": "^8.11.0",
    "drizzle-kit": "^0.30.0",
    "tsx": "^4.19.0",
    "eslint": "^9.0.0",
    "prettier": "^3.3.0",
    "@stylexjs/postcss-plugin": "^0.9.0",
    "postcss": "^8.4.47",
    "autoprefixer": "^10.4.20"
  }
}
```

## Appendix B: Environment Variables

```bash
# Database
DATABASE_URL="postgresql://user:pass@localhost:5432/ieee_ncit"

# Auth.js
AUTH_SECRET="random-32-char-string"
AUTH_GOOGLE_ID="your-google-client-id"
AUTH_GOOGLE_SECRET="your-google-client-secret"

# RustFS (S3-compatible)
RUSTFS_ENDPOINT="http://localhost:9000"
RUSTFS_ACCESS_KEY="your-access-key"
RUSTFS_SECRET_KEY="your-secret-key"
RUSTFS_BUCKET="ieee-ncit-media"
RUSTFS_REGION="us-east-1"

# Email (Resend)
RESEND_API_KEY="re_xxxxxxxxx"
EMAIL_FROM="IEEE NCIT <ieee@ncit.edu.np>"

# PostHog Analytics
NEXT_PUBLIC_POSTHOG_KEY="phc_xxxxxxxxx"
NEXT_PUBLIC_POSTHOG_HOST="https://app.posthog.com"  # or self-hosted URL

# App
NEXT_PUBLIC_APP_URL="https://ieee.ncit.edu.np"
ADMIN_EMAIL="admin@ncit.edu.np"
```

---

*End of Document*
