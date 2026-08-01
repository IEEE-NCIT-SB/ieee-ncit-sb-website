import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { events } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { clubConfig } from "@/config/club.config";
import { RegisterForm } from "./register-form";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export default async function EventRegisterPage({ params }: Props) {
  if (!clubConfig.features.enableEventRegistration) {
    redirect("/events");
  }

  const { slug } = await params;
  const event = await db.select().from(events).where(eq(events.slug, slug)).then((r) => r[0] ?? null);

  if (!event || event.status !== "published") notFound();
  if (!event.registrationOpen) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-ieee-navy">Registration Closed</h1>
        <p className="mt-2 text-slate-500">Registration is not open for this event.</p>
        <Link href={`/events/${slug}`} className="mt-6 inline-block text-ieee-blue hover:underline">
          Back to event
        </Link>
      </div>
    );
  }

  const session = await auth();

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <p className="text-xs font-bold uppercase tracking-wider text-ieee-blue">Event Registration</p>
      <h1 className="mt-2 font-display text-3xl font-bold text-ieee-navy">{event.title}</h1>
      <p className="mt-2 text-sm text-slate-500">
        {new Date(event.startDate).toLocaleString()} · {event.venue || (event.isOnline ? "Online" : "TBD")}
      </p>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <RegisterForm eventId={event.id} isSignedIn={!!session?.user} />
      </div>

      <Link href={`/events/${slug}`} className="mt-6 inline-block text-sm text-ieee-blue hover:underline">
        ← Back to event details
      </Link>
    </div>
  );
}
