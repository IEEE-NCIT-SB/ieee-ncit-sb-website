"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { pages } from "@/lib/db/schema";
import { canAccessDashboard } from "@/lib/rbac";
import { slugify } from "@/lib/utils";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";

const pageSchema = z.object({
  title: z.string().min(2).max(200),
  slug: z.string().min(1).max(200).optional(),
  content: z.string().default(""),
  excerpt: z.string().optional().nullable(),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  seoTitle: z.string().max(200).optional().nullable(),
  seoDescription: z.string().optional().nullable(),
});

async function requireOfficer() {
  const session = await auth();
  if (!session?.user || !canAccessDashboard(session.user.role as "member" | "officer" | "admin" | undefined)) {
    throw new Error("Unauthorized");
  }
  return session;
}

export async function savePage(formData: FormData) {
  const session = await requireOfficer();
  const id = formData.get("id") as string | null;

  const raw = {
    title: formData.get("title") as string,
    slug: (formData.get("slug") as string) || undefined,
    content: (formData.get("content") as string) || "",
    excerpt: (formData.get("excerpt") as string) || null,
    status: (formData.get("status") as string) || "draft",
    seoTitle: (formData.get("seoTitle") as string) || null,
    seoDescription: (formData.get("seoDescription") as string) || null,
  };

  const parsed = pageSchema.safeParse(raw);
  if (!parsed.success) throw new Error(`Validation failed: ${parsed.error.message}`);

  const data = {
    ...parsed.data,
    slug: parsed.data.slug?.trim() || slugify(parsed.data.title),
    publishedAt: parsed.data.status === "published" ? new Date() : null,
  };

  if (id && id !== "new") {
    await db.update(pages).set(data).where(eq(pages.id, Number(id)));
  } else {
    await db.insert(pages).values({
      ...data,
      createdBy: session.user.id,
    });
  }

  revalidatePath("/dashboard/pages");
  revalidatePath("/p");
  redirect("/dashboard/pages");
}

export async function getPage(id: number) {
  await requireOfficer();
  return db.select().from(pages).where(eq(pages.id, id)).then((r) => r[0] ?? null);
}

export async function deletePage(id: number) {
  await requireOfficer();
  await db.delete(pages).where(eq(pages.id, id));
  revalidatePath("/dashboard/pages");
}
