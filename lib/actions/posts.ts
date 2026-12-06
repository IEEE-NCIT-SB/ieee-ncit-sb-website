"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { posts, tags, postTags } from "@/lib/db/schema";
import { insertPostSchema } from "@/lib/validators";
import { canAccessDashboard, type Role } from "@/lib/rbac";
import { uploadImage } from "@/lib/rustfs";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 200);
}

async function upsertTags(tagNames: string[]): Promise<number[]> {
  const tagIds: number[] = [];
  for (const name of tagNames) {
    const trimmed = name.trim();
    if (!trimmed) continue;
    const slug = slugify(trimmed);
    const existing = await db.query.tags.findFirst({ where: (t, { eq }) => eq(t.slug, slug) });
    if (existing) {
      tagIds.push(existing.id);
    } else {
      const [inserted] = await db.insert(tags).values({ name: trimmed, slug }).returning();
      tagIds.push(inserted.id);
    }
  }
  return tagIds;
}

export async function savePost(formData: FormData) {
  const session = await auth();
  if (!session?.user || !canAccessDashboard(session.user.role as Role | undefined)) {
    throw new Error("Unauthorized");
  }

  const id = formData.get("id") as string | null;
  const existing =
    id && id !== "new"
      ? await db.query.posts.findFirst({
          where: eq(posts.id, Number(id)),
          columns: { id: true, coverImage: true, publishedAt: true, slug: true },
        })
      : null;

  if (id && id !== "new" && !existing) {
    throw new Error("Post not found");
  }

  const rawData: Record<string, unknown> = {};
  const hasTagsField = formData.has("tags");
  let tagsInput = "";

  for (const [key, value] of formData.entries()) {
    if (key === "coverImage" && value instanceof File && value.size === 0) continue;
    if (key === "id") continue;
    if (key === "tags") {
      tagsInput = value as string;
      continue;
    }
    if (value instanceof File) continue;
    rawData[key] = value;
  }

  if (!rawData.slug || (typeof rawData.slug === "string" && rawData.slug.trim() === "")) {
    rawData.slug = slugify(rawData.title as string);
  }

  let coverImageUrl: string | null = null;
  const coverImageFile = formData.get("coverImage");
  if (coverImageFile instanceof File && coverImageFile.size > 0) {
    const uploadResult = await uploadImage(coverImageFile, "posts");
    coverImageUrl = uploadResult.url;
  }

  const parsed = insertPostSchema.safeParse({
    ...rawData,
    coverImage:
      coverImageUrl ??
      (typeof rawData.coverImage === "string" && rawData.coverImage.trim()
        ? rawData.coverImage.trim()
        : existing?.coverImage ?? null),
  });

  if (!parsed.success) {
    throw new Error(`Validation failed: ${parsed.error.message}`);
  }

  const userId = session.user.id;
  const nextPublishedAt =
    parsed.data.status === "published"
      ? existing?.publishedAt ?? new Date()
      : parsed.data.status === "draft"
        ? null
        : existing?.publishedAt ?? null;

  if (existing) {
    await db
      .update(posts)
      .set({
        ...parsed.data,
        publishedAt: nextPublishedAt,
        updatedAt: new Date(),
      } as typeof posts.$inferInsert)
      .where(eq(posts.id, existing.id));

    if (hasTagsField) {
      const tagNames = tagsInput.split(",").map((t) => t.trim()).filter(Boolean);
      const tagIds = await upsertTags(tagNames);
      await db.delete(postTags).where(eq(postTags.postId, existing.id));
      if (tagIds.length > 0) {
        await db.insert(postTags).values(tagIds.map((tagId) => ({ postId: existing.id, tagId })));
      }
    }

    if (existing.slug !== parsed.data.slug) {
      revalidatePath(`/blog/${existing.slug}`);
    }
  } else {
    const [inserted] = await db
      .insert(posts)
      .values({
        ...parsed.data,
        authorId: userId,
        publishedAt: nextPublishedAt,
      } as typeof posts.$inferInsert)
      .returning();

    if (hasTagsField && tagsInput.trim()) {
      const tagNames = tagsInput.split(",").map((t) => t.trim()).filter(Boolean);
      const tagIds = await upsertTags(tagNames);
      if (tagIds.length > 0) {
        await db.insert(postTags).values(tagIds.map((tagId) => ({ postId: inserted.id, tagId })));
      }
    }
  }

  revalidatePath("/");
  revalidatePath("/dashboard/posts");
  revalidatePath("/blog");
  revalidatePath(`/blog/${parsed.data.slug}`);
}

export async function getPost(id: number) {
  const session = await auth();
  if (!session?.user || !canAccessDashboard(session.user.role as Role | undefined)) {
    throw new Error("Unauthorized");
  }

  const post = await db.query.posts.findFirst({
    where: eq(posts.id, id),
    with: {
      author: { columns: { id: true, name: true, email: true } },
      tags: { with: { tag: { columns: { id: true, name: true, slug: true } } } },
    },
  });

  if (!post) return null;

  return {
    ...post,
    tags: post.tags.map((pt) => pt.tag),
  };
}

export async function deletePost(id: number) {
  const session = await auth();
  if (!session?.user || !canAccessDashboard(session.user.role as Role | undefined)) {
    throw new Error("Unauthorized");
  }

  const existing = await db.query.posts.findFirst({
    where: eq(posts.id, id),
    columns: { slug: true },
  });

  await db.delete(posts).where(eq(posts.id, id));

  revalidatePath("/");
  revalidatePath("/dashboard/posts");
  revalidatePath("/blog");
  if (existing?.slug) {
    revalidatePath(`/blog/${existing.slug}`);
  }
}
