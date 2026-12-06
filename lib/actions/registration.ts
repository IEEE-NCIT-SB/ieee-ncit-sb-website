"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { events, eventAttendees, users } from "@/lib/db/schema";
import { sendEventRegistrationConfirmation } from "@/lib/email";
import { clubConfig } from "@/config/club.config";
import { rateLimit } from "@/lib/rate-limit";
import { canAccessDashboard, type Role } from "@/lib/rbac";
import { deriveRegistrationState } from "@/lib/events/registration-policy";
import { formatAttendeesCsv, type EventAttendeeRow } from "@/lib/events/attendees-csv";
import { revalidatePath } from "next/cache";
import { and, count, desc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { headers } from "next/headers";

const guestSchema = z.object({
  guestName: z
    .string()
    .trim()
    .min(2, "Enter your full name (at least 2 characters).")
    .max(100, "Name is too long."),
  guestEmail: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(320, "Email is too long."),
});

/** Result shape consumed by `useActionState` in the register form. */
export type RegisterState = {
  success: boolean;
  message: string;
  /** Field-level errors keyed by input name — never carries a field *value*. */
  fieldErrors?: Record<string, string>;
  /** Durable on-screen reference the registrant can quote to the branch. */
  reference?: string;
  /** Whether a confirmation email was attempted at all. */
  emailRequested?: boolean;
  /** Whether delivery of the confirmation email was actually confirmed. */
  emailDelivered?: boolean;
};

type RegistrationResult =
  | { ok: false; message: string; fieldErrors?: Record<string, string> }
  | {
      ok: true;
      title: string;
      slug: string;
      email: string | null;
      reference: string;
    };

/** Short, quotable, collision-resistant reference (e.g. `REG-12-8F3A9C1B`). */
function makeReference(eventId: number): string {
  const suffix = crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
  return `REG-${eventId}-${suffix}`;
}

function fieldErrorsFrom(error: z.ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    if (!fieldErrors[field]) fieldErrors[field] = issue.message;
  }
  return fieldErrors;
}

async function requireOfficer() {
  const session = await auth();
  if (!session?.user || !canAccessDashboard(session.user.role as Role | undefined)) {
    throw new Error("Unauthorized");
  }
  return session;
}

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
      return {
        success: false,
        message: "Please fix the highlighted fields and try again.",
        fieldErrors: fieldErrorsFrom(parsed.error),
      };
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

      if (!event) {
        return { ok: false, message: "This event could not be found." };
      }

      const [{ value: attendeeCount }] = await tx
        .select({ value: count() })
        .from(eventAttendees)
        .where(eq(eventAttendees.eventId, eventId));

      // Event-date guard + status derivation via the shared state machine.
      const state = deriveRegistrationState(
        { ...event, attendeeCount },
        new Date(),
        clubConfig.features.enableEventRegistration,
      );
      if (!state.canRegister) {
        if (state.status === "cancelled") {
          return { ok: false, message: "This event has been cancelled." };
        }
        if (state.status === "full") {
          return { ok: false, message: "This event is full." };
        }
        if (state.status === "walk_in") {
          return {
            ok: false,
            message: "No registration is needed for this event — walk-in attendance is welcome.",
          };
        }
        return { ok: false, message: "Registration is not open for this event." };
      }

      // Atomic capacity re-check (belt and braces — the derived state already covers it).
      if (event.maxAttendees != null && attendeeCount >= event.maxAttendees) {
        return { ok: false, message: "This event is full." };
      }

      const reference = makeReference(eventId);

      if (userId) {
        const [existing] = await tx
          .select({ id: eventAttendees.id })
          .from(eventAttendees)
          .where(and(eq(eventAttendees.eventId, eventId), eq(eventAttendees.userId, userId)))
          .limit(1);
        if (existing) {
          return { ok: false, message: "You are already registered for this event." };
        }
        await tx.insert(eventAttendees).values({ eventId, userId, reference });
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
          reference,
        });
      }

      return {
        ok: true,
        title: event.title,
        slug: event.slug,
        email: userId ? session?.user?.email ?? null : guest?.guestEmail ?? null,
        reference,
      };
    });

    if (!result.ok) {
      return { success: false, message: result.message, fieldErrors: result.fieldErrors };
    }

    // Report "saved" and "email delivered" as SEPARATE states — never claim an
    // email was sent unless delivery is actually confirmed.
    const emailRequested = Boolean(result.email);
    let emailDelivered = false;
    if (result.email) {
      try {
        await sendEventRegistrationConfirmation(result.email, result.title);
        emailDelivered = true;
      } catch {
        emailDelivered = false;
      }
    }

    revalidatePath(`/events/${result.slug}`);
    revalidatePath(`/events/${result.slug}/register`);
    revalidatePath(`/dashboard/events/${eventId}/attendees`);
    return {
      success: true,
      message: `Your registration for ${result.title} has been saved.`,
      reference: result.reference,
      emailRequested,
      emailDelivered,
    };
  } catch {
    return { success: false, message: "Registration could not be saved. Please try again." };
  }
}

export async function listEventAttendees(eventId: number): Promise<EventAttendeeRow[]> {
  await requireOfficer();

  const rows = await db
    .select({
      id: eventAttendees.id,
      eventId: eventAttendees.eventId,
      userId: eventAttendees.userId,
      guestName: eventAttendees.guestName,
      guestEmail: eventAttendees.guestEmail,
      reference: eventAttendees.reference,
      attended: eventAttendees.attended,
      registeredAt: eventAttendees.registeredAt,
      userName: users.name,
      userEmail: users.email,
    })
    .from(eventAttendees)
    .leftJoin(users, eq(eventAttendees.userId, users.id))
    .where(eq(eventAttendees.eventId, eventId))
    .orderBy(desc(eventAttendees.registeredAt));

  return rows.map((row) => ({
    id: row.id,
    eventId: row.eventId,
    userId: row.userId,
    name: row.userId ? row.userName || "Member" : row.guestName || "Guest",
    email: row.userId ? row.userEmail || "" : row.guestEmail || "",
    type: row.userId ? "member" : "guest",
    reference: row.reference,
    attended: row.attended,
    registeredAt: row.registeredAt,
  }));
}

export async function toggleAttendeeCheckIn(
  eventId: number,
  attendeeId: number,
  attended: boolean,
) {
  await requireOfficer();

  await db
    .update(eventAttendees)
    .set({ attended })
    .where(and(eq(eventAttendees.id, attendeeId), eq(eventAttendees.eventId, eventId)));

  revalidatePath(`/dashboard/events/${eventId}/attendees`);
}

export async function exportEventAttendeesCsv(eventId: number): Promise<string> {
  const rows = await listEventAttendees(eventId);
  return formatAttendeesCsv(rows);
}
