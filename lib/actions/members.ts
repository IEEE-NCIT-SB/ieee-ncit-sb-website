"use server";

import { auth } from "@/lib/auth";
import { hashPassword } from "@/lib/auth/password";
import { generateTemporaryPassword } from "@/lib/auth/temp-password";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { canManageRoles, type Role } from "@/lib/rbac";
import { updateRoleSchema } from "@/lib/validators";
import { revalidatePath } from "next/cache";
import { and, eq, ne, sql } from "drizzle-orm";
import { z } from "zod";

export type CreateMemberState = {
  success: boolean;
  message: string;
  createdEmail?: string;
  temporaryPassword?: string;
};

const createMemberSchema = z.object({
  name: z.string().trim().min(2, "Enter a full name (at least 2 characters).").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid email address.").max(320),
  role: z.enum(["member", "officer", "admin"]),
  password: z.string().optional(),
});

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || !canManageRoles(session.user.role as Role | undefined)) {
    throw new Error("Unauthorized: only admins can manage member accounts");
  }
  return session;
}

async function hasAnotherActiveAdmin(excludeUserId: string): Promise<boolean> {
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(users)
    .where(and(eq(users.role, "admin"), eq(users.isActive, true), ne(users.id, excludeUserId)));
  return Number(count) >= 1;
}

export async function createMemberAccount(
  _prev: CreateMemberState,
  formData: FormData,
): Promise<CreateMemberState> {
  try {
    await requireAdmin();
  } catch {
    return { success: false, message: "Only admins can create accounts." };
  }

  const rawPassword = String(formData.get("password") ?? "").trim();
  const parsed = createMemberSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    role: String(formData.get("role") ?? "member"),
    password: rawPassword || undefined,
  });

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Check the member details and try again.",
    };
  }

  if (rawPassword && rawPassword.length < 12) {
    return {
      success: false,
      message: "Custom passwords must be at least 12 characters (or leave blank to generate a temporary password).",
    };
  }

  const existing = await db.query.users.findFirst({
    where: eq(users.email, parsed.data.email),
    columns: { id: true },
  });
  if (existing) {
    return { success: false, message: "An account with that email already exists." };
  }

  const temporaryPassword = rawPassword || generateTemporaryPassword();

  await db.insert(users).values({
    name: parsed.data.name,
    email: parsed.data.email,
    role: parsed.data.role,
    passwordHash: hashPassword(temporaryPassword),
    isActive: true,
  });

  revalidatePath("/dashboard/members");
  return {
    success: true,
    message: `Account created for ${parsed.data.email}. Share the one-time password securely; no email was sent.`,
    createdEmail: parsed.data.email,
    temporaryPassword,
  };
}

export async function resetMemberPassword(userId: string): Promise<{
  email: string;
  name: string;
  temporaryPassword: string;
}> {
  const session = await requireAdmin();

  if (userId === session.user.id) {
    throw new Error("Change your own password from your Profile page.");
  }

  const target = await db.query.users.findFirst({
    where: eq(users.id, userId),
    columns: { id: true, email: true, name: true },
  });
  if (!target) throw new Error("User not found");

  const temporaryPassword = generateTemporaryPassword();

  await db
    .update(users)
    .set({ passwordHash: hashPassword(temporaryPassword), updatedAt: new Date() })
    .where(eq(users.id, target.id));

  revalidatePath("/dashboard/members");
  return {
    email: target.email,
    name: target.name || target.email,
    temporaryPassword,
  };
}

export async function updateMemberRole(formData: FormData) {
  const session = await requireAdmin();

  const raw = {
    userId: formData.get("userId") as string,
    role: formData.get("role") as "member" | "officer" | "admin",
  };

  const parsed = updateRoleSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error("Invalid role data");
  }

  const target = await db.query.users.findFirst({
    where: (u, { eq: e }) => e(u.id, parsed.data.userId),
    columns: { id: true, role: true },
  });
  if (!target) throw new Error("User not found");

  // Do not let an admin lock themselves out of the CMS
  if (parsed.data.userId === session.user.id && parsed.data.role !== "admin") {
    throw new Error("You cannot remove your own admin role.");
  }

  // Keep at least one admin in the system
  if (target.role === "admin" && parsed.data.role !== "admin") {
    if (!(await hasAnotherActiveAdmin(target.id))) {
      throw new Error("Cannot demote the last admin.");
    }
  }

  await db
    .update(users)
    .set({ role: parsed.data.role, updatedAt: new Date() })
    .where(eq(users.id, parsed.data.userId));

  revalidatePath("/dashboard/members");
}

export async function setMemberActive(userId: string, isActive: boolean) {
  const session = await requireAdmin();

  if (userId === session.user.id && !isActive) {
    throw new Error("You cannot deactivate your own account.");
  }

  const target = await db.query.users.findFirst({
    where: eq(users.id, userId),
    columns: { id: true, role: true, isActive: true },
  });
  if (!target) throw new Error("User not found");

  if (!isActive && target.role === "admin" && target.isActive) {
    if (!(await hasAnotherActiveAdmin(target.id))) {
      throw new Error("Cannot deactivate the last active admin.");
    }
  }

  await db.update(users).set({ isActive, updatedAt: new Date() }).where(eq(users.id, userId));
  revalidatePath("/dashboard/members");
}

function csvCell(value: unknown): string {
  const raw = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function exportMembersCsv(): Promise<string> {
  await requireAdmin();
  const rows = await db.select().from(users);
  const header = "id,name,email,role,batch,branch,isActive,createdAt";
  const lines = rows.map((u) =>
    [u.id, u.name, u.email, u.role, u.batch ?? "", u.branch ?? "", u.isActive, u.createdAt.toISOString()]
      .map(csvCell)
      .join(","),
  );
  return [header, ...lines].join("\n");
}
