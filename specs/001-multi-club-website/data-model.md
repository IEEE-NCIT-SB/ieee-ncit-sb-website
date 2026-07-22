# Data Model: Multi-Club Student Branch Website

## Entity Overview

### User
**Table**: `users` | **File**: `lib/db/schema.ts:15`

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | text (UUID) | PK, auto-generated | |
| email | varchar(320) | NOT NULL, UNIQUE | Google OAuth email |
| name | text | NOT NULL | Display name |
| emailVerified | timestamp | nullable | Auth.js required |
| image | text | nullable | Avatar URL |
| role | enum(user_role) | NOT NULL, default 'member' | member, officer, admin |
| bio | text | nullable | Free text |
| batch | varchar(20) | nullable | e.g., "2024" |
| branch | varchar(50) | nullable | e.g., "Computer Science" |
| isActive | boolean | NOT NULL, default true | Soft disable |
| createdAt | timestamp | NOT NULL, default now | |
| updatedAt | timestamp | NOT NULL, auto-update | |

**State Transitions**:
- `isActive: true` ↔ `isActive: false` (admin action)
- `role: member` → `role: officer` (admin/officer action)
- `role: officer` → `role: admin` (admin only)
- `role: admin` → `role: member` (admin only)

**Validation Rules**:
- Email must be unique
- Email domain must match `clubConfig.auth.allowedDomains` on sign-in
- Name minimum 2 characters
- Bio maximum 500 characters

---

### Account
**Table**: `accounts` | **File**: `lib/db/schema.ts:33`

Auth.js managed table linking users to OAuth provider accounts.

| Field | Type | Constraints |
|-------|------|-------------|
| id | text (UUID) | PK, auto-generated |
| userId | text (UUID) | FK → users.id, CASCADE on delete |
| type | varchar(255) | NOT NULL |
| provider | varchar(255) | NOT NULL |
| providerAccountId | varchar(255) | NOT NULL |
| refresh_token | text | nullable |
| access_token | text | nullable |
| expires_at | integer | nullable |
| token_type | varchar(255) | nullable |
| scope | varchar(255) | nullable |
| id_token | text | nullable |
| session_state | varchar(255) | nullable |

---

### Session
**Table**: `sessions` | **File**: `lib/db/schema.ts:48`

Auth.js managed session store (database strategy).

| Field | Type | Constraints |
|-------|------|-------------|
| sessionToken | text | PK |
| userId | text (UUID) | FK → users.id, CASCADE on delete |
| expires | timestamp | NOT NULL |

---

### VerificationToken
**Table**: `verification_tokens` | **File**: `lib/db/schema.ts:54`

Auth.js managed email verification tokens.

| Field | Type | Constraints |
|-------|------|-------------|
| identifier | varchar(255) | NOT NULL |
| token | varchar(255) | NOT NULL, UNIQUE |
| expires | timestamp | NOT NULL |

---

### Event
**Table**: `events` | **File**: `lib/db/schema.ts:60`

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | serial | PK | |
| title | varchar(200) | NOT NULL | |
| slug | varchar(200) | NOT NULL, UNIQUE | URL-safe, auto-generated from title |
| description | text | NOT NULL | Full event description |
| shortDescription | text | nullable | Card preview |
| category | enum(event_category) | NOT NULL, default 'other' | workshop, seminar, competition, social, other |
| status | enum(content_status) | NOT NULL, default 'draft' | draft, published, archived |
| startDate | timestamp | NOT NULL | |
| endDate | timestamp | nullable | |
| venue | text | nullable | Physical location |
| isOnline | boolean | NOT NULL, default false | |
| meetingLink | text | nullable | URL for online events |
| coverImage | text | nullable | RustFS URL |
| gallery | jsonb (string[]) | nullable | Array of RustFS URLs |
| maxAttendees | integer | nullable | |
| registrationOpen | boolean | NOT NULL, default false | |
| createdBy | text (UUID) | FK → users.id | |
| createdAt | timestamp | NOT NULL, default now | |
| updatedAt | timestamp | NOT NULL, auto-update | |

**State Transitions**:
- `status: draft` → `status: published` (officer publishes)
- `status: published` → `status: archived` (officer archives)
- `status: archived` → `status: draft` (officer reopens)

**Validation Rules**:
- Title max 200 chars
- Slug auto-generated, max 200 chars, must be unique
- startDate must be provided
- If isOnline is true, meetingLink should be a valid URL

---

### Post
**Table**: `posts` | **File**: `lib/db/schema.ts:87`

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | serial | PK | |
| title | varchar(200) | NOT NULL | |
| slug | varchar(200) | NOT NULL, UNIQUE | URL-safe |
| content | text | NOT NULL | Rich text (HTML from TipTap) |
| excerpt | text | nullable | Auto-generated from content |
| coverImage | text | nullable | RustFS URL |
| status | enum(content_status) | NOT NULL, default 'draft' | draft, published, archived |
| publishedAt | timestamp | nullable | Set when published |
| authorId | text (UUID) | FK → users.id | |
| createdAt | timestamp | NOT NULL, default now | |
| updatedAt | timestamp | NOT NULL, auto-update | |

**State Transitions**:
- `status: draft` → `status: published` (officer publishes, sets publishedAt)
- `status: published` → `status: draft` (officer unpublishes)
- `status: draft|published` → `status: archived` (officer archives)

**Validation Rules**:
- Title max 200 chars
- Content minimum length 1
- Slug auto-generated, max 200 chars, unique
- publishedAt set automatically when status changes to published

---

### Tag
**Table**: `tags` | **File**: `lib/db/schema.ts:105`

| Field | Type | Constraints |
|-------|------|-------------|
| id | serial | PK |
| name | varchar(50) | NOT NULL, UNIQUE |
| slug | varchar(50) | NOT NULL, UNIQUE |

---

### PostTag (Junction)
**Table**: `post_tags` | **File**: `lib/db/schema.ts:111`

| Field | Type | Constraints |
|-------|------|-------------|
| postId | integer | FK → posts.id, CASCADE on delete |
| tagId | integer | FK → tags.id, CASCADE on delete |

**UNIQUE**: (postId, tagId)

---

### Team Member
**Table**: `team_members` | **File**: `lib/db/schema.ts:118`

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | serial | PK | |
| userId | text (UUID) | FK → users.id, SET NULL on delete | Nullable for external guests |
| name | varchar(100) | NOT NULL | |
| role | varchar(100) | NOT NULL | e.g., "Chair", "Secretary" |
| bio | text | nullable | |
| photo | text | nullable | RustFS URL |
| email | varchar(320) | nullable | |
| linkedin | text | nullable | URL |
| github | text | nullable | URL |
| twitter | text | nullable | URL |
| displayOrder | integer | NOT NULL, default 0 | Sort order |
| isActive | boolean | NOT NULL, default true | |
| academicYear | varchar(20) | NOT NULL | e.g., "2025-2026" |
| createdAt | timestamp | NOT NULL, default now | |

**State Transitions**:
- `isActive: true` ↔ `isActive: false` (officer toggles)

---

### Event Attendee
**Table**: `event_attendees` | **File**: `lib/db/schema.ts:135`

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | serial | PK | |
| eventId | integer | FK → events.id, CASCADE on delete | |
| userId | text (UUID) | FK → users.id, CASCADE on delete | Nullable for guest registrations |
| guestName | varchar(100) | nullable | For non-member reg |
| guestEmail | varchar(320) | nullable | For non-member reg |
| registeredAt | timestamp | NOT NULL, default now | |
| attended | boolean | NOT NULL, default false | Check-in tracking |

**UNIQUE**: (eventId, userId) — prevents duplicate member registration

**Validation Rules**:
- Either userId OR (guestName + guestEmail) must be provided
- Email must be valid if provided

---

### Site Setting
**Table**: `site_settings` | **File**: `lib/db/schema.ts:147`

| Field | Type | Constraints |
|-------|------|-------------|
| id | serial | PK |
| key | varchar(100) | NOT NULL, UNIQUE |
| value | text | nullable |
| updatedAt | timestamp | NOT NULL, auto-update |

---

### Contact Message
**Table**: `contact_messages` | **File**: `lib/db/schema.ts:154`

| Field | Type | Constraints |
|-------|------|-------------|
| id | serial | PK |
| name | varchar(100) | NOT NULL |
| email | varchar(320) | NOT NULL |
| subject | varchar(200) | NOT NULL |
| message | text | NOT NULL |
| read | boolean | NOT NULL, default false |
| createdAt | timestamp | NOT NULL, default now |

**Validation Rules**:
- Name min 2 chars
- Email valid format
- Subject min 5 chars
- Message min 10 chars

## Entity Relationships

```
User ──< Post (authorId)
User ──< Event (createdBy)
User ──< EventAttendee (userId)
User ──< Account (userId)
User ──< Session (userId)
User ──< TeamMember (userId) [nullable]

Post ──< PostTag >── Tag
Event ──< EventAttendee
```
