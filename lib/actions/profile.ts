"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { updateProfileSchema } from "@/lib/validators";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

export async function updateProfile(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const raw = {
    name: (formData.get("name") as string) || undefined,
    bio: (formData.get("bio") as string) || undefined,
    batch: (formData.get("batch") as string) || undefined,
    branch: (formData.get("branch") as string) || undefined,
    image: (formData.get("image") as string) || undefined,
  };

  const parsed = updateProfileSchema.safeParse(raw);
  if (!parsed.success) throw new Error(`Validation failed: ${parsed.error.message}`);

  await db
    .update(users)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(users.id, session.user.id));

  revalidatePath("/profile");
}

export async function getCurrentProfile() {
  const session = await auth();
  if (!session?.user?.id) return null;
  return db.select().from(users).where(eq(users.id, session.user.id)).then((r) => r[0] ?? null);
}
