"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { events, eventAttendees } from "@/lib/db/schema";
import { sendEventRegistrationConfirmation } from "@/lib/email";
import { clubConfig } from "@/config/club.config";
import { rateLimit } from "@/lib/rate-limit";
import { isEventRegistrationAvailable } from "@/lib/events/registration-policy";
import { revalidatePath } from "next/cache";
import { and, count, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { headers } from "next/headers";

const guestSchema = z.object({
  guestName: z.string().trim().min(2).max(100),
  guestEmail: z.string().trim().email().max(320),
});

type RegisterState = {
  success: boolean;
  message: string;
};

type RegistrationResult =
  | { ok: false; message: string }
  | { ok: true; title: string; slug: string; email: string | null };

export async function registerForEvent(
  eventId: number,
  _prev: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  if (!clubConfig.features.enableEventRegistration) {
    return { success: false, message: "Event registration is currently unavailable." };
  }

  const hdrs = await headers();
  const ip = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const limited = rateLimit(`register:${ip}:${eventId}`, 5, 60_000);
  if (!limited.ok) {
    return { success: false, message: "Too many attempts. Please wait and try again." };
  }

  const session = await auth();
  const userId = session?.user?.id || null;
  let guest: z.infer<typeof guestSchema> | null = null;

  if (!userId) {
    if (!clubConfig.auth.enableGuestRegistration) {
      return { success: false, message: "Sign in with your branch portal account to register." };
    }
    const parsed = guestSchema.safeParse({
      guestName: formData.get("guestName"),
      guestEmail: formData.get("guestEmail"),
    });
    if (!parsed.success) {
      return { success: false, message: "Enter a valid name and email address." };
    }
    guest = parsed.data;
  }

  try {
    // Lock the event row so capacity and duplicate checks serialize with other registrations.
    const result: RegistrationResult = await db.transaction(async (tx) => {
      const [event] = await tx
        .select()
        .from(events)
        .where(eq(events.id, eventId))
        .for("update")
        .limit(1);

      if (!event || !isEventRegistrationAvailable(event, new Date(), true)) {
        return { ok: false, message: "Registration is not open for this event." };
      }

      if (event.maxAttendees) {
        const [{ value }] = await tx
          .select({ value: count() })
          .from(eventAttendees)
          .where(eq(eventAttendees.eventId, eventId));
        if (value >= event.maxAttendees) {
          return { ok: false, message: "This event is full." };
        }
      }

      if (userId) {
        const [existing] = await tx
          .select({ id: eventAttendees.id })
          .from(eventAttendees)
          .where(and(eq(eventAttendees.eventId, eventId), eq(eventAttendees.userId, userId)))
          .limit(1);
        if (existing) {
          return { ok: false, message: "You are already registered for this event." };
        }
        await tx.insert(eventAttendees).values({ eventId, userId });
      } else if (guest) {
        const [existing] = await tx
          .select({ id: eventAttendees.id })
          .from(eventAttendees)
          .where(and(
            eq(eventAttendees.eventId, eventId),
            sql`lower(${eventAttendees.guestEmail}) = ${guest.guestEmail.toLowerCase()}`,
          ))
          .limit(1);
        if (existing) {
          return { ok: false, message: "This email address is already registered for the event." };
        }
        await tx.insert(eventAttendees).values({
          eventId,
          guestName: guest.guestName,
          guestEmail: guest.guestEmail,
        });
      }

      return {
        ok: true,
        title: event.title,
        slug: event.slug,
        email: userId ? session?.user?.email ?? null : guest?.guestEmail ?? null,
      };
    });

    if (!result.ok) return { success: false, message: result.message };

    if (result.email) {
      try {
        await sendEventRegistrationConfirmation(result.email, result.title);
      } catch {
        // Registration is saved even if the optional notification email is unavailable.
      }
    }

    revalidatePath(`/events/${result.slug}`);
    revalidatePath(`/events/${result.slug}/register`);
    return {
      success: true,
      message: `Your registration for ${result.title} has been saved.`,
    };
  } catch {
    return { success: false, message: "Registration could not be saved. Please try again." };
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
