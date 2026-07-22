# API Contracts: Multi-Club Student Branch Website

Base URL: `https://[domain]`  
Format: JSON  
Auth: Session-based (HTTP-only cookies via Auth.js)

## Authentication

All protected endpoints require a valid session. Unauthenticated requests return `401 Unauthorized`. Insufficient role returns `403 Forbidden`.

## Endpoints

### Events

#### GET /api/events
List events with optional filters.
- **Query params**: `status`, `category`, `limit` (max 50), `offset`
- **Response**: `{ events: Event[], total: number }`
- **Auth**: Public

#### GET /api/events/[slug]
Get single event by slug.
- **Response**: `Event`
- **Auth**: Public

#### POST /api/events
Create a new event.
- **Body**: `InsertEvent` (validated via Zod)
- **Response**: `Event` (201)
- **Auth**: Officer+

#### PATCH /api/events/[slug]
Update an event.
- **Body**: Partial `InsertEvent`
- **Response**: `Event`
- **Auth**: Officer+

#### DELETE /api/events/[slug]
Delete an event.
- **Response**: `204 No Content`
- **Auth**: Officer+

### Posts

#### GET /api/posts
List blog posts.
- **Query params**: `status`, `authorId`, `limit` (max 50), `offset`
- **Response**: `{ posts: Post[], total: number }`
- **Auth**: Public (published only), Officer+ (all statuses)

#### GET /api/posts/[slug]
Get single post by slug.
- **Response**: `Post` (includes tags)
- **Auth**: Public

#### POST /api/posts
Create a new post.
- **Body**: `InsertPost`
- **Response**: `Post` (201)
- **Auth**: Officer+

#### PATCH /api/posts/[slug]
Update a post.
- **Body**: Partial `InsertPost`
- **Response**: `Post`
- **Auth**: Officer+

#### DELETE /api/posts/[slug]
Delete a post.
- **Response**: `204 No Content`
- **Auth**: Officer+

### Members

#### GET /api/members
List registered members.
- **Query params**: `search`, `batch`, `branch`, `role`, `limit`, `offset`
- **Response**: `{ members: Member[], total: number }`
- **Auth**: Member+

#### PATCH /api/members/[id]
Update member role.
- **Body**: `{ role: "member" | "officer" | "admin" }`
- **Response**: `Member`
- **Auth**: Admin

### Upload

#### POST /api/upload
Upload an image file.
- **Body**: FormData with `file` field
- **Response**: `{ url: string, thumbnail: string, sizes: Record<string, string> }` (201)
- **Auth**: Officer+
- **Constraints**: JPEG, PNG, WebP, AVIF only; max file size determined by server

### Contact

#### POST /api/contact
Submit a contact form message.
- **Body**: `{ name, email, subject, message }`
- **Response**: `{ success: true }` (201)
- **Auth**: Public
- **Rate limit**: 5 submissions per IP per hour

### Search

#### GET /api/search
Full-text search across events and posts.
- **Query params**: `q` (query string), `type` (all|events|posts|members), `limit`, `offset`
- **Response**: `{ results: SearchResult[], total: number }`
- **Auth**: Public (events, posts), Member+ (members)

## Route Protection Matrix

| Route | Visitor | Member | Officer | Admin |
|-------|---------|--------|---------|-------|
| GET /api/events | ✓ | ✓ | ✓ | ✓ |
| POST /api/events | ✗ | ✗ | ✓ | ✓ |
| PATCH/DELETE /api/events | ✗ | ✗ | ✓ | ✓ |
| GET /api/posts | ✓ | ✓ | ✓ | ✓ |
| POST /api/posts | ✗ | ✗ | ✓ | ✓ |
| PATCH/DELETE /api/posts | ✗ | ✗ | ✓ | ✓ |
| GET /api/members | ✗ | ✓ | ✓ | ✓ |
| PATCH /api/members (role) | ✗ | ✗ | ✗ | ✓ |
| POST /api/upload | ✗ | ✗ | ✓ | ✓ |
| POST /api/contact | ✓ | ✓ | ✓ | ✓ |

## Error Responses

```json
{ "error": "Human-readable error message" }
{ "error": "Validation failed", "details": { "fieldErrors": {...} } }
```

Standard HTTP status codes: 200, 201, 204, 400, 401, 403, 404, 429, 500.
