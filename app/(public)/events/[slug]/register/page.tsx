import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { events } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { clubConfig } from "@/config/club.config";
import { isEventRegistrationAvailable } from "@/lib/events/registration-policy";
import { RegisterForm } from "./register-form";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, MapPin, CheckCircle2 } from "lucide-react";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export default async function EventRegisterPage({ params }: Props) {
  if (!clubConfig.features.enableEventRegistration) {
    redirect("/events");
  }

  const { slug } = await params;
  const event = await db.select().from(events).where(eq(events.slug, slug)).then((r) => r[0] ?? null);

  if (!event || event.status !== "published") notFound();

  if (!isEventRegistrationAvailable(event, new Date(), clubConfig.features.enableEventRegistration)) {
    return (
      <div className="w-full min-h-[70vh] bg-body flex items-center justify-center px-4 py-16">
        <div className="mx-auto max-w-lg rounded-2xl border border-site-line bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-status-warning-tint text-status-warning-strong border border-status-warning-line">
            <Calendar className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-ieee-navy">Registration Closed</h1>
          <p className="mt-2 text-sm text-site-muted leading-relaxed">
              Registration is not currently open for <span className="font-semibold text-site-ink">{event.title}</span>. Check the event details or contact the branch if you have a question.
          </p>
          <div className="mt-6">
            <Button href={`/events/${slug}`} variant="primary">
              <ArrowLeft className="h-4 w-4 mr-1.5" />
              <span>Back to Event Details</span>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const session = await auth();

  return (
    <div className="w-full bg-body min-h-screen py-12 sm:py-16">
      <div className="mx-auto max-w-xl px-4 sm:px-6">
        {/* Breadcrumb back */}
        <div className="mb-6">
          <Button href={`/events/${slug}`} variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            <span>Back to Event Details</span>
          </Button>
        </div>

        {/* Card Header */}
        <div className="rounded-2xl border border-site-line bg-white p-6 sm:p-8 shadow-sm">
          <div className="border-b border-site-line pb-5 mb-6">
              <span className="rounded-md bg-brand-50 px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-ieee-blue border border-ieee-blue/20">
              Event Registration
            </span>
            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-ieee-navy">
              {event.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-site-muted">
              <span className="flex items-center space-x-1.5 font-medium text-site-ink">
                <Calendar className="h-3.5 w-3.5 text-ieee-blue" />
                <span>{new Date(event.startDate).toLocaleDateString("en-US", { timeZone: "Asia/Kathmandu", month: "short", day: "numeric", year: "numeric" })}</span>
              </span>
              <span>•</span>
              <span className="flex items-center space-x-1.5 text-site-ink">
                <MapPin className="h-3.5 w-3.5 text-ieee-blue" />
                <span>{event.venue || (event.isOnline ? "Online event" : "Venue to be announced")}</span>
              </span>
            </div>
          </div>

          <div className="mb-6 flex items-start space-x-2.5 rounded-xl border border-ieee-blue/15 bg-brand-50/60 p-4 text-sm leading-relaxed text-site-ink">
            <CheckCircle2 className="h-4 w-4 text-ieee-blue shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-ieee-navy">Registration is open.</span> The form will show a confirmation after your registration is saved.
            </div>
          </div>

          <RegisterForm eventId={event.id} isSignedIn={!!session?.user} />
        </div>
      </div>
    </div>
  );
}
