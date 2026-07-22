# Server Action Contracts: Multi-Club Student Branch Website

Server Actions provide form-based mutations with server-side validation and redirect/revalidation.

## Actions

### Events (`lib/actions/events.ts`)

#### `saveEvent(formData: FormData): Promise<void>`
- **Purpose**: Create or update an event
- **Auth**: Officer+
- **Form fields**: id (optional for edit), title, description, shortDescription, slug (auto), category, status, startDate, endDate, venue, isOnline, meetingLink, coverImage (File), maxAttendees, registrationOpen
- **Behavior**: If `id` is "new" or absent, creates; otherwise updates
- **Side effects**: Uploads cover image to RustFS if provided; revalidates `/dashboard/events`; redirects to `/dashboard/events`

#### `getEvent(id: number): Promise<Event | undefined>`
- **Purpose**: Fetch single event with creator info for editing
- **Auth**: Officer+
- **Returns**: Event with nested creator (id, name, email)

#### `deleteEvent(id: number): Promise<void>`
- **Purpose**: Delete an event by ID
- **Auth**: Officer+

### Posts (`lib/actions/posts.ts`)

#### `savePost(formData: FormData): Promise<void>`
- **Auth**: Officer+
- **Form fields**: id (optional), title, description, content, excerpt, coverImage (File), slug (auto), status, tags (comma-separated string)
- **Behavior**: Upserts tags; creates/updates post-tag relations
- **Side effects**: Uploads cover image; revalidates `/dashboard/posts`; redirects

#### `getPost(id: number): Promise<Post | null>`
- **Auth**: Officer+
- **Returns**: Post with author and tags

#### `deletePost(id: number): Promise<void>`
- **Auth**: Officer+

### Members (`lib/actions/members.ts`)

#### `updateMemberRole(formData: FormData): Promise<void>`
- **Auth**: Admin
- **Form fields**: userId, role
- **Behavior**: Updates user's role; revalidates `/dashboard/members`

### Settings (`lib/actions/settings.ts`)

#### `updateSiteSetting(key: string, value: string): Promise<void>`
- **Auth**: Admin
- **Behavior**: Upserts site setting; revalidates dashboard settings

## Common Patterns

- All actions use `"use server"` directive
- Authentication checked at start of each action
- Input validation via Zod schemas
- `revalidatePath()` called after mutations
- `redirect()` called after successful mutations
- Errors thrown for unauthorized access or invalid data
