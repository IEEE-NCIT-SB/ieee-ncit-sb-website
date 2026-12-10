"use server";

import { auth } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { rateLimit } from "@/lib/rate-limit";
import { updateProfileSchema } from "@/lib/validators";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";

export type PasswordChangeState = {
  success: boolean;
  message: string;
};

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password."),
    newPassword: z
      .string()
      .min(12, "New password must be at least 12 characters.")
      .max(128, "New password is too long."),
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New password and confirmation do not match.",
    path: ["confirmPassword"],
  });

export type ProfileField = "name" | "bio" | "batch" | "branch" | "image";

export type ProfileUpdateState = {
  success: boolean;
  message: string;
  fieldErrors: Partial<Record<ProfileField, string>>;
};

const initialProfileState: ProfileUpdateState = { success: false, message: "", fieldErrors: {} };

/**
 * Saves the signed-in user's own profile. Form-friendly: returns field
 * errors for inline display instead of throwing (a throw surfaces as a
 * generic error page with no recovery path).
 *
 * Clearing a field (empty bio/batch/branch/avatar) stores null — empty
 * means "remove", not "keep the old value".
 */
export async function updateOwnProfile(
  _prev: ProfileUpdateState,
  formData: FormData,
): Promise<ProfileUpdateState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { ...initialProfileState, message: "Sign in again before saving your profile." };
  }

  const parsed = updateProfileSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    bio: String(formData.get("bio") ?? ""),
    batch: String(formData.get("batch") ?? ""),
    branch: String(formData.get("branch") ?? ""),
    image: String(formData.get("image") ?? ""),
  });
  if (!parsed.success) {
    const fieldErrors: ProfileUpdateState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (typeof field === "string" && !(field in fieldErrors)) {
        fieldErrors[field as ProfileField] = issue.message;
      }
    }
    return {
      success: false,
      message: "Check the highlighted fields and try again.",
      fieldErrors,
    };
  }

  const { name, bio, batch, branch, image } = parsed.data;
  await db
    .update(users)
    .set({
      name,
      bio: bio || null,
      batch: batch || null,
      branch: branch || null,
      image: image || null,
      updatedAt: new Date(),
    })
    .where(eq(users.id, session.user.id));

  revalidatePath("/profile");
  return { success: true, message: "Your profile has been saved.", fieldErrors: {} };
}

/** Back-compat wrapper for the previous fire-and-forget signature. */
export async function updateProfile(formData: FormData) {
  const state = await updateOwnProfile(initialProfileState, formData);
  if (!state.success) throw new Error(state.message);
}

export async function getCurrentProfile() {
  const session = await auth();
  if (!session?.user?.id) return null;
  return db.select().from(users).where(eq(users.id, session.user.id)).then((r) => r[0] ?? null);
}

export async function changeOwnPassword(
  _prev: PasswordChangeState,
  formData: FormData,
): Promise<PasswordChangeState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, message: "Sign in again before changing your password." };
  }

  const limited = rateLimit(`change-pw:${session.user.id}`, 5, 15 * 60_000);
  if (!limited.ok) {
    return { success: false, message: "Too many password change attempts. Try again later." };
  }

  const parsed = changePasswordSchema.safeParse({
    currentPassword: String(formData.get("currentPassword") ?? ""),
    newPassword: String(formData.get("newPassword") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  });
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Check the password fields.";
    return { success: false, message: firstIssue };
  }

  const user = await db.query.users.findFirst({
    where: eq(users.id, session.user.id),
    columns: { id: true, passwordHash: true, isActive: true },
  });

  if (!user || !user.isActive || !user.passwordHash) {
    return { success: false, message: "Password updates are unavailable for this account." };
  }

  if (!verifyPassword(parsed.data.currentPassword, user.passwordHash)) {
    return { success: false, message: "Your current password is incorrect." };
  }

  await db
    .update(users)
    .set({ passwordHash: hashPassword(parsed.data.newPassword), updatedAt: new Date() })
    .where(eq(users.id, user.id));

  return { success: true, message: "Your password has been updated." };
}
