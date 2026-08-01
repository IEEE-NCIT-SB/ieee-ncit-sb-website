"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { events, eventAttendees } from "@/lib/db/schema";
import { sendEventRegistrationConfirmation } from "@/lib/email";
import { clubConfig } from "@/config/club.config";
import { rateLimit } from "@/lib/rate-limit";
import { revalidatePath } from "next/cache";
import { and, count, eq } from "drizzle-orm";
import { z } from "zod";
import { headers } from "next/headers";

const guestSchema = z.object({
  guestName: z.string().min(2).max(100),
  guestEmail: z.string().email().max(320),
});

type RegisterState = {
  success: boolean;
  message: string;
};

export async function registerForEvent(
  eventId: number,
  _prev: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  if (!clubConfig.features.enableEventRegistration) {
    return { success: false, message: "Event registration is disabled." };
  }

  const hdrs = await headers();
  const ip = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const limited = rateLimit(`register:${ip}:${eventId}`, 5, 60_000);
  if (!limited.ok) {
    return { success: false, message: "Too many attempts. Please wait and try again." };
  }

  const event = await db.select().from(events).where(eq(events.id, eventId)).then((r) => r[0] ?? null);
  if (!event || event.status !== "published" || !event.registrationOpen) {
    return { success: false, message: "Registration is not open for this event." };
  }

  if (event.maxAttendees) {
    const [{ value }] = await db
      .select({ value: count() })
      .from(eventAttendees)
      .where(eq(eventAttendees.eventId, eventId));
    if (value >= event.maxAttendees) {
      return { success: false, message: "This event is full." };
    }
  }

  const session = await auth();

  try {
    if (session?.user?.id) {
      const existing = await db
        .select()
        .from(eventAttendees)
        .where(and(eq(eventAttendees.eventId, eventId), eq(eventAttendees.userId, session.user.id)))
        .then((r) => r[0]);

      if (existing) {
        return { success: false, message: "You are already registered for this event." };
      }

      await db.insert(eventAttendees).values({
        eventId,
        userId: session.user.id,
      });

      if (session.user.email) {
        try {
          await sendEventRegistrationConfirmation(session.user.email, event.title);
        } catch {
          // ignore email failures
        }
      }
    } else {
      if (!clubConfig.auth.enableGuestRegistration) {
        return { success: false, message: "Please sign in to register." };
      }

      const parsed = guestSchema.safeParse({
        guestName: formData.get("guestName"),
        guestEmail: formData.get("guestEmail"),
      });
      if (!parsed.success) {
        return { success: false, message: "Please provide a valid name and email." };
      }

      await db.insert(eventAttendees).values({
        eventId,
        guestName: parsed.data.guestName,
        guestEmail: parsed.data.guestEmail,
      });

      try {
        await sendEventRegistrationConfirmation(parsed.data.guestEmail, event.title);
      } catch {
        // ignore
      }
    }

    revalidatePath(`/events/${event.slug}`);
    revalidatePath(`/events/${event.slug}/register`);
    return { success: true, message: "Registration confirmed! Check your email for details." };
  } catch {
    return { success: false, message: "Registration failed. Please try again." };
  }
}

export async function listEventAttendees(eventId: number) {
  const session = await auth();
  const { canAccessDashboard } = await import("@/lib/rbac");
  if (!session?.user || !canAccessDashboard(session.user.role as "member" | "officer" | "admin" | undefined)) {
    throw new Error("Unauthorized");
  }
  return db.select().from(eventAttendees).where(eq(eventAttendees.eventId, eventId));
}
