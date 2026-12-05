import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { events } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { clubConfig } from "@/config/club.config";
import { deriveRegistrationState, type EventRegistrationStatus } from "@/lib/events/registration-policy";
import { RegisterForm } from "./register-form";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  CheckCircle2,
  Ban,
  Users,
  Footprints,
  AlertTriangle,
} from "lucide-react";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

type ClosedState = {
  title: string;
  body: string;
  Icon: typeof Calendar;
  tone: "neutral" | "warning" | "danger" | "accent";
};

function closedStateFor(status: EventRegistrationStatus, title: string): ClosedState {
  switch (status) {
    case "cancelled":
      return {
        title: "This event was cancelled",
        body: `Registration for ${title} is closed because the event was cancelled. Check the events page for other branch activities.`,
        Icon: Ban,
        tone: "danger",
      };
    case "full":
      return {
        title: "This event is full",
        body: `Registration for ${title} is closed because the event has reached capacity. Contact the branch to ask about a waiting list.`,
        Icon: Users,
        tone: "warning",
      };
    case "walk_in":
      return {
        title: "No registration needed — walk-in welcome",
        body: `${title} welcomes walk-in attendees, so there is nothing to register for in advance. Just come along on the day.`,
        Icon: Footprints,
        tone: "accent",
      };
    default:
      return {
        title: "Registration is closed",
        body: `Registration is not currently open for ${title}. Check the event details or contact the branch if you have a question.`,
        Icon: AlertTriangle,
        tone: "neutral",
      };
  }
}

const TONE_STYLES: Record<ClosedState["tone"], string> = {
  neutral: "bg-status-warning-tint text-status-warning-strong border-status-warning-line",
  warning: "bg-status-warning-tint text-status-warning-strong border-status-warning-line",
  danger: "bg-status-danger-tint text-status-danger-strong border-status-danger-line",
  accent: "bg-site-accent-tint text-site-ink border-site-accent-line",
};

export default async function EventRegisterPage({ params }: Props) {
  if (!clubConfig.features.enableEventRegistration) {
    redirect("/events");
  }

  const { slug } = await params;
  const event = await db.select().from(events).where(eq(events.slug, slug)).then((r) => r[0] ?? null);

  if (!event || event.status !== "published") notFound();

  const regState = deriveRegistrationState(
    event,
    new Date(),
    clubConfig.features.enableEventRegistration,
  );

  if (!(regState.status === "open" && regState.canRegister)) {
    const { title, body, Icon, tone } = closedStateFor(regState.status, event.title);
    return (
      <div className="w-full min-h-[70vh] bg-body flex items-center justify-center px-4 py-16">
        <div className="mx-auto max-w-lg rounded-2xl border border-site-line bg-white p-8 text-center shadow-sm">
          <div className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border ${TONE_STYLES[tone]}`}>
            <Icon className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-ieee-navy">{title}</h1>
          <p className="mt-2 text-base leading-relaxed text-site-muted">{body}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button href={`/events/${slug}`} variant="primary">
              <ArrowLeft className="h-4 w-4 mr-1.5" />
              <span>Back to event details</span>
            </Button>
            <Button href="/events" variant="outline">
              All events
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
            <span>Back to event details</span>
          </Button>
        </div>

        {/* Card Header */}
        <div className="rounded-2xl border border-site-line bg-white p-6 sm:p-8 shadow-sm">
          <div className="border-b border-site-line pb-5 mb-6">
            <span className="rounded-md bg-brand-50 px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-ieee-blue border border-ieee-blue/20">
              Event registration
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
                <span>{event.venue || (regState.mode === "in_person" ? "Campus venue" : "Online event")}</span>
              </span>
            </div>
          </div>

          <div className="mb-6 flex items-start space-x-2.5 rounded-xl border border-ieee-blue/15 bg-brand-50/60 p-4 text-sm leading-relaxed text-site-ink">
            <CheckCircle2 className="h-4 w-4 text-ieee-blue shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-ieee-navy">Registration is open.</span> The form will show a confirmation with a reference after your registration is saved.
            </div>
          </div>

          <RegisterForm eventId={event.id} slug={event.slug} isSignedIn={!!session?.user} />
        </div>

        <p className="mt-6 text-center text-sm text-site-muted">
          Need help?{" "}
          <Link href="/contact" className="font-semibold text-site-brand hover:underline">
            Contact the branch
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
