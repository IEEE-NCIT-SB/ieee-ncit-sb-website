"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { desc, eq, ilike, or } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { mailingListSubscribers } from "@/lib/db/schema";
import { clubConfig } from "@/config/club.config";
import { rateLimit } from "@/lib/rate-limit";
import { canAccessDashboard, type Role } from "@/lib/rbac";
import { formatMailingListCsv } from "@/lib/mailing-list-csv";

export type MailingListState = {
  success: boolean;
  message: string;
};

const subscribeSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address.").max(320),
  name: z.string().trim().max(100, "Name is too long.").optional(),
  source: z
    .string()
    .trim()
    .max(50)
    .regex(/^[a-z0-9_-]+$/i)
    .optional(),
});

async function requireOfficer() {
  const session = await auth();
  if (!session?.user || !canAccessDashboard(session.user.role as Role | undefined)) {
    throw new Error("Unauthorized");
  }
  return session;
}

export async function subscribeToMailingList(
  _prev: MailingListState,
  formData: FormData,
): Promise<MailingListState> {
  if (!clubConfig.features.enableNewsletter) {
    return { success: false, message: "Mailing list signups are currently closed." };
  }

  const hdrs = await headers();
  const ip =
    hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    hdrs.get("x-real-ip") ||
    "unknown";

  const limited = rateLimit(`mailing-list:${ip}`, 5, 60_000);
  if (!limited.ok) {
    return { success: false, message: "Too many requests. Please wait a minute and try again." };
  }

  const rawName = String(formData.get("name") ?? "").trim();
  const rawSource = String(formData.get("source") ?? "website").trim();

  const parsed = subscribeSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    name: rawName || undefined,
    source: rawSource || "website",
  });

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Enter a valid email address.",
    };
  }

  try {
    await db
      .insert(mailingListSubscribers)
      .values({
        email: parsed.data.email,
        name: parsed.data.name || null,
        source: parsed.data.source || "website",
      })
      .onConflictDoNothing({ target: mailingListSubscribers.email });

    revalidatePath("/dashboard/mailing-list");
    return {
      success: true,
      message: "You’re on the branch mailing list. We’ve saved your email for future updates.",
    };
  } catch {
    return {
      success: false,
      message: "Could not save your email right now. Please try again later.",
    };
  }
}

export async function listMailingListSubscribers(query?: string) {
  await requireOfficer();
  const trimmed = query?.trim();
  if (trimmed) {
    const pattern = `%${trimmed}%`;
    return db
      .select()
      .from(mailingListSubscribers)
      .where(
        or(
          ilike(mailingListSubscribers.email, pattern),
          ilike(mailingListSubscribers.name, pattern),
          ilike(mailingListSubscribers.source, pattern),
        ),
      )
      .orderBy(desc(mailingListSubscribers.createdAt));
  }
  return db
    .select()
    .from(mailingListSubscribers)
    .orderBy(desc(mailingListSubscribers.createdAt));
}

export async function removeMailingListSubscriber(id: number) {
  await requireOfficer();
  await db.delete(mailingListSubscribers).where(eq(mailingListSubscribers.id, id));
  revalidatePath("/dashboard/mailing-list");
}

export async function exportMailingListCsv(): Promise<string> {
  const rows = await listMailingListSubscribers();
  return formatMailingListCsv(rows);
}
