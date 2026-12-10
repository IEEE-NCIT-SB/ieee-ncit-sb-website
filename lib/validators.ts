import { z } from "zod";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { events, posts, teamMembers, contactMessages, users } from "@/lib/db/schema";

export const insertEventSchema = createInsertSchema(events).omit({
  id: true, createdAt: true, updatedAt: true, createdBy: true,
}).extend({
  startDate: z.coerce.date(),
  endDate: z.coerce.date().nullable().optional(),
  gallery: z.array(z.string().min(1)).nullable().optional(),
  // Event facts (W2.1) — all optional so existing rows / partial forms still parse.
  fee: z.string().max(120).nullable().optional(),
  eligibility: z.string().max(500).nullable().optional(),
  registrationDeadline: z.coerce.date().nullable().optional(),
  mode: z.enum(["in_person", "online", "hybrid"]).nullable().optional(),
  skillLevel: z.enum(["beginner", "intermediate", "advanced", "all"]).nullable().optional(),
  registrationStatus: z
    .enum(["open", "closed", "full", "cancelled", "walk_in"])
    .nullable()
    .optional(),
});

export const selectEventSchema = createSelectSchema(events);

export const insertPostSchema = createInsertSchema(posts).omit({
  id: true, createdAt: true, updatedAt: true, authorId: true, publishedAt: true,
});

export const selectPostSchema = createSelectSchema(posts);

export const insertTeamMemberSchema = createInsertSchema(teamMembers).omit({
  id: true, createdAt: true,
}).extend({
  bodyId: z.coerce.number().int().positive(),
});

export const contactFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  subject: z.string().min(5, "Subject must be at least 5 characters"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, "Enter your name (at least 2 characters).").max(80),
  bio: z.string().trim().max(500, "Bio must be 500 characters or fewer.").optional(),
  batch: z.string().trim().max(20, "Batch must be 20 characters or fewer.").optional(),
  branch: z.string().trim().max(50, "Branch must be 50 characters or fewer.").optional(),
  // Empty string clears the avatar (handled in the action); a value must be a URL.
  image: z
    .string()
    .trim()
    .url("Enter a valid image URL, or leave this empty.")
    .optional()
    .or(z.literal("")),
});

export const updateRoleSchema = z.object({
  userId: z.string(),
  role: z.enum(["member", "officer", "admin"]),
});

export const searchSchema = z.object({
  q: z.string().trim().min(1, "Search query is required").max(100),
  type: z.enum(["all", "events", "posts", "members"]).nullish().transform((v) => v || "all"),
  limit: z.coerce.number().min(1).max(50).nullish().transform((v) => v || 10),
  offset: z.coerce.number().min(0).max(5000).nullish().transform((v) => v || 0),
});

export type InsertEvent = z.infer<typeof insertEventSchema>;
export type InsertPost = z.infer<typeof insertPostSchema>;
export type InsertTeamMember = z.infer<typeof insertTeamMemberSchema>;
export type ContactFormData = z.infer<typeof contactFormSchema>;
export type UpdateProfileData = z.infer<typeof updateProfileSchema>;
export type SearchQuery = z.infer<typeof searchSchema>;
