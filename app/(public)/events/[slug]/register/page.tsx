import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { events } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { clubConfig } from "@/config/club.config";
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

  if (!event.registrationOpen) {
    return (
      <div className="w-full min-h-[70vh] bg-body flex items-center justify-center px-4 py-16">
        <div className="mx-auto max-w-lg rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600 border border-amber-200">
            <Calendar className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-ieee-navy">Registration Closed</h1>
          <p className="mt-2 text-sm text-secondary leading-relaxed">
            Registration is currently not open or has concluded for <span className="font-semibold text-stone-800">{event.title}</span>.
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
        <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="border-b border-stone-100 pb-5 mb-6">
            <span className="rounded-md bg-brand-50 px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-ieee-blue border border-ieee-blue/20">
              Official Registration
            </span>
            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-ieee-navy">
              {event.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-secondary">
              <span className="flex items-center space-x-1.5 font-medium text-stone-700">
                <Calendar className="h-3.5 w-3.5 text-ieee-blue" />
                <span>{new Date(event.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
              </span>
              <span>•</span>
              <span className="flex items-center space-x-1.5 text-stone-700">
                <MapPin className="h-3.5 w-3.5 text-ieee-blue" />
                <span>{event.venue || (event.isOnline ? "Online Platform" : "NCIT Campus")}</span>
              </span>
            </div>
          </div>

          <div className="mb-6 rounded-xl bg-brand-50/60 border border-ieee-blue/15 p-4 text-xs text-slate-700 leading-relaxed flex items-start space-x-2.5">
            <CheckCircle2 className="h-4 w-4 text-ieee-blue shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-ieee-navy">IEEE NCIT Member Access:</span> Registration is free for all NCIT students and IEEE members. You will receive an immediate confirmation badge upon submission.
            </div>
          </div>

          <RegisterForm eventId={event.id} isSignedIn={!!session?.user} />
        </div>
      </div>
    </div>
  );
}
