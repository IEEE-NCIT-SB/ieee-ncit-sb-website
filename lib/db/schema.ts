import {
  pgTable, serial, text, varchar, timestamp, boolean,
  integer, pgEnum, index, uniqueIndex, jsonb, primaryKey,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const roleEnum = pgEnum("user_role", ["member", "officer", "admin"]);
export const eventCategoryEnum = pgEnum("event_category", [
  "workshop", "seminar", "competition", "social", "other",
]);
export const contentStatusEnum = pgEnum("content_status", [
  "draft", "published", "archived",
]);
export const menuLocationEnum = pgEnum("menu_location", [
  "primary", "footer",
]);
export const homepageSectionTypeEnum = pgEnum("homepage_section_type", [
  "hero", "stats", "events_preview", "posts_preview", "cta", "announcements",
]);
/** Event delivery mode — authoritative once backfilled; `isOnline` kept for back-compat. */
export const eventModeEnum = pgEnum("event_mode", ["in_person", "online", "hybrid"]);
/** Target skill level for an event. */
export const skillLevelEnum = pgEnum("event_skill_level", [
  "beginner", "intermediate", "advanced", "all",
]);
/** Registration state — drives the public registration labels (design §3.4). */
export const registrationStatusEnum = pgEnum("event_registration_status", [
  "open", "closed", "full", "cancelled", "walk_in",
]);

export const users = pgTable("users", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  email: varchar("email", { length: 320 }).notNull().unique(),
  name: text("name").notNull().default(""),
  emailVerified: timestamp("email_verified", { mode: "date" }),
  image: text("image"),
  /** scrypt hash for Credentials login; null = password sign-in disabled for this user */
  passwordHash: text("password_hash"),
  role: roleEnum("role").notNull().default("member"),
  bio: text("bio"),
  batch: varchar("batch", { length: 20 }),
  branch: varchar("branch", { length: 50 }),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [
  uniqueIndex("users_email_idx").on(t.email),
  index("users_role_idx").on(t.role),
]);

export const accounts = pgTable("accounts", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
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
  sessionToken: text("session_token").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { withTimezone: true }).notNull(),
});

export const verificationTokens = pgTable(
  "verification_tokens",
  {
    identifier: varchar("identifier", { length: 255 }).notNull(),
    token: varchar("token", { length: 255 }).notNull(),
    expires: timestamp("expires", { withTimezone: true }).notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.identifier, t.token] }),
  ],
);

export const media = pgTable("media", {
  id: serial("id").primaryKey(),
  url: text("url").notNull(),
  key: text("key").notNull(),
  thumbnail: text("thumbnail"),
  alt: text("alt"),
  mime: varchar("mime", { length: 100 }).notNull(),
  size: integer("size").notNull().default(0),
  width: integer("width"),
  height: integer("height"),
  folder: varchar("folder", { length: 100 }).notNull().default("general"),
  uploadedBy: text("uploaded_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("media_folder_idx").on(t.folder),
  index("media_uploaded_by_idx").on(t.uploadedBy),
]);

export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  slug: varchar("slug", { length: 200 }).notNull().unique(),
  description: text("description").notNull(),
  shortDescription: text("short_description"),
  category: eventCategoryEnum("category").notNull().default("other"),
  status: contentStatusEnum("status").notNull().default("draft"),
  startDate: timestamp("start_date", { withTimezone: true }).notNull(),
  endDate: timestamp("end_date", { withTimezone: true }),
  venue: text("venue"),
  isOnline: boolean("is_online").notNull().default(false),
  meetingLink: text("meeting_link"),
  coverImage: text("cover_image"),
  gallery: jsonb("gallery").$type<string[]>(),
  maxAttendees: integer("max_attendees"),
  registrationOpen: boolean("registration_open").notNull().default(false),
  /** New event facts (W2.1) — all nullable so existing rows stay untouched until backfilled. */
  fee: text("fee"),
  eligibility: text("eligibility"),
  registrationDeadline: timestamp("registration_deadline", { withTimezone: true }),
  mode: eventModeEnum("mode"),
  skillLevel: skillLevelEnum("skill_level"),
  registrationStatus: registrationStatusEnum("registration_status"),
  createdBy: text("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [
  uniqueIndex("events_slug_idx").on(t.slug),
  index("events_category_idx").on(t.category),
  index("events_status_idx").on(t.status),
  index("events_date_idx").on(t.startDate),
  index("events_mode_idx").on(t.mode),
  index("events_registration_status_idx").on(t.registrationStatus),
]);

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  slug: varchar("slug", { length: 200 }).notNull().unique(),
  content: text("content").notNull(),
  excerpt: text("excerpt"),
  coverImage: text("cover_image"),
  status: contentStatusEnum("status").notNull().default("draft"),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  authorId: text("author_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [
  uniqueIndex("posts_slug_idx").on(t.slug),
  index("posts_status_idx").on(t.status),
  index("posts_author_idx").on(t.authorId),
]);

export const pages = pgTable("pages", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  slug: varchar("slug", { length: 200 }).notNull().unique(),
  content: text("content").notNull().default(""),
  excerpt: text("excerpt"),
  status: contentStatusEnum("status").notNull().default("draft"),
  seoTitle: varchar("seo_title", { length: 200 }),
  seoDescription: text("seo_description"),
  createdBy: text("created_by").notNull().references(() => users.id),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [
  uniqueIndex("pages_slug_idx").on(t.slug),
  index("pages_status_idx").on(t.status),
]);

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

/** Academic-year bodies (e.g. 2025-2026). New elections add a body; old teams stay. */
export const teamBodies = pgTable("team_bodies", {
  id: serial("id").primaryKey(),
  /** Display label, usually “YYYY-YYYY” */
  label: varchar("label", { length: 40 }).notNull(),
  slug: varchar("slug", { length: 60 }).notNull(),
  /** Only one should be current — shown as the live executive committee */
  isCurrent: boolean("is_current").notNull().default(false),
  /** Higher = newer term (for sorting past teams) */
  displayOrder: integer("display_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  uniqueIndex("team_bodies_label_idx").on(t.label),
  uniqueIndex("team_bodies_slug_idx").on(t.slug),
  index("team_bodies_current_idx").on(t.isCurrent),
]);

export const teamMembers = pgTable("team_members", {
  id: serial("id").primaryKey(),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  /** Which election-year body this person belongs to */
  bodyId: integer("body_id").references(() => teamBodies.id, { onDelete: "restrict" }),
  name: varchar("name", { length: 100 }).notNull(),
  /** Matches `team_roles.title` — order comes from the role catalog */
  role: varchar("role", { length: 100 }).notNull(),
  bio: text("bio"),
  photo: text("photo"),
  email: varchar("email", { length: 320 }),
  linkedin: text("linkedin"),
  github: text("github"),
  twitter: text("twitter"),
  /** Synced from team_roles.displayOrder on save — prefer ordering via roles */
  displayOrder: integer("display_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  /** Denormalized from team_bodies.label for display / legacy queries */
  academicYear: varchar("academic_year", { length: 20 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("team_members_body_idx").on(t.bodyId),
]);

/** Global team role titles + sort order (Chair, Vice Chair, …). */
export const teamRoles = pgTable("team_roles", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 100 }).notNull(),
  slug: varchar("slug", { length: 120 }).notNull(),
  displayOrder: integer("display_order").notNull().default(0),
  /** Spotlight as faculty advisor on the public team page */
  isAdvisor: boolean("is_advisor").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  uniqueIndex("team_roles_title_idx").on(t.title),
  uniqueIndex("team_roles_slug_idx").on(t.slug),
  index("team_roles_order_idx").on(t.displayOrder),
]);

export const eventAttendees = pgTable("event_attendees", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id").notNull().references(() => events.id, { onDelete: "cascade" }),
  userId: text("user_id").references(() => users.id, { onDelete: "cascade" }),
  guestName: varchar("guest_name", { length: 100 }),
  guestEmail: varchar("guest_email", { length: 320 }),
  reference: varchar("reference", { length: 40 }),
  registeredAt: timestamp("registered_at", { withTimezone: true }).notNull().defaultNow(),
  attended: boolean("attended").notNull().default(false),
}, (t) => [
  uniqueIndex("event_attendees_unique_idx").on(t.eventId, t.userId),
  index("event_attendees_event_idx").on(t.eventId),
]);

export const menus = pgTable("menus", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  location: menuLocationEnum("location").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  uniqueIndex("menus_location_idx").on(t.location),
]);

export const menuItems = pgTable("menu_items", {
  id: serial("id").primaryKey(),
  menuId: integer("menu_id").notNull().references(() => menus.id, { onDelete: "cascade" }),
  parentId: integer("parent_id"),
  label: varchar("label", { length: 100 }).notNull(),
  href: varchar("href", { length: 500 }).notNull(),
  displayOrder: integer("display_order").notNull().default(0),
  isExternal: boolean("is_external").notNull().default(false),
}, (t) => [
  index("menu_items_menu_idx").on(t.menuId),
]);

export const homepageSections = pgTable("homepage_sections", {
  id: serial("id").primaryKey(),
  type: homepageSectionTypeEnum("type").notNull(),
  title: varchar("title", { length: 200 }),
  content: jsonb("content").$type<Record<string, unknown>>().notNull().default({}),
  enabled: boolean("enabled").notNull().default(true),
  displayOrder: integer("display_order").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => [
  index("homepage_sections_order_idx").on(t.displayOrder),
]);

export const siteSettings = pgTable("site_settings", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: text("value"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  subject: varchar("subject", { length: 200 }).notNull(),
  message: text("message").notNull(),
  read: boolean("read").notNull().default(false),
  archived: boolean("archived").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const mailingListSubscribers = pgTable("mailing_list_subscribers", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  name: varchar("name", { length: 100 }),
  source: varchar("source", { length: 50 }).notNull().default("website"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  uniqueIndex("mailing_list_email_idx").on(t.email),
]);

export const usersRelations = relations(users, ({ many }) => ({
  posts: many(posts),
  eventsCreated: many(events),
  eventAttendees: many(eventAttendees),
  accounts: many(accounts),
  sessions: many(sessions),
  media: many(media),
  pages: many(pages),
}));

export const mediaRelations = relations(media, ({ one }) => ({
  uploader: one(users, { fields: [media.uploadedBy], references: [users.id] }),
}));

export const postsRelations = relations(posts, ({ one, many }) => ({
  author: one(users, { fields: [posts.authorId], references: [users.id] }),
  tags: many(postTags),
}));

export const pagesRelations = relations(pages, ({ one }) => ({
  creator: one(users, { fields: [pages.createdBy], references: [users.id] }),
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

export const menusRelations = relations(menus, ({ many }) => ({
  items: many(menuItems),
}));

export const menuItemsRelations = relations(menuItems, ({ one }) => ({
  menu: one(menus, { fields: [menuItems.menuId], references: [menus.id] }),
}));

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Event = typeof events.$inferSelect;
export type NewEvent = typeof events.$inferInsert;
export type Post = typeof posts.$inferSelect;
export type NewPost = typeof posts.$inferInsert;
export type Page = typeof pages.$inferSelect;
export type NewPage = typeof pages.$inferInsert;
export type Media = typeof media.$inferSelect;
export type NewMedia = typeof media.$inferInsert;
export type TeamMember = typeof teamMembers.$inferSelect;
export type NewTeamMember = typeof teamMembers.$inferInsert;
export type Menu = typeof menus.$inferSelect;
export type MenuItem = typeof menuItems.$inferSelect;
export type HomepageSection = typeof homepageSections.$inferSelect;
export type SiteSetting = typeof siteSettings.$inferSelect;
export type ContactMessage = typeof contactMessages.$inferSelect;
export type NewContactMessage = typeof contactMessages.$inferInsert;
export type MailingListSubscriber = typeof mailingListSubscribers.$inferSelect;
export type NewMailingListSubscriber = typeof mailingListSubscribers.$inferInsert;
