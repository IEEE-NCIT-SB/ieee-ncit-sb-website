import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { events } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { clubConfig } from "@/config/club.config";

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  try {
    const allEvents = await db
      .select({ slug: events.slug })
      .from(events)
      .where(eq(events.status, "published"));

    return allEvents.map((e) => ({ slug: e.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const event = await db
    .select()
    .from(events)
    .where(eq(events.slug, slug))
    .then((r) => r[0] ?? null);

  if (!event) return { title: "Event Not Found" };

  return {
    title: event.title,
    description: event.shortDescription || event.description.slice(0, 160),
    openGraph: event.coverImage ? { images: [{ url: event.coverImage }] } : undefined,
  };
}

export default async function EventDetailPage({ params }: Props) {
  const { slug } = await params;
  const event = await db
    .select()
    .from(events)
    .where(eq(events.slug, slug))
    .then((r) => r[0] ?? null);

  if (!event || event.status !== "published") notFound();

  const dateOptions: Intl.DateTimeFormatOptions = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      {event.coverImage && (
        <img src={event.coverImage} alt={event.title} className="mb-8 h-80 w-full rounded-xl object-cover" />
      )}

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Badge variant="info">{event.category}</Badge>
        {event.registrationOpen && <Badge variant="success">Registration Open</Badge>}
      </div>

      <h1 className="mb-4 text-4xl font-bold text-gray-900">{event.title}</h1>

      <div className="mb-8 space-y-2 text-sm text-gray-600">
        <p>
          <strong>Start:</strong>{" "}
          {new Date(event.startDate).toLocaleDateString("en-US", dateOptions)}
        </p>
        {event.endDate && (
          <p>
            <strong>End:</strong>{" "}
            {new Date(event.endDate).toLocaleDateString("en-US", dateOptions)}
          </p>
        )}
        {event.venue && <p><strong>Venue:</strong> {event.venue}</p>}
        {event.isOnline && event.meetingLink && (
          <p>
            <strong>Online:</strong>{" "}
            <a href={event.meetingLink} className="text-primary-500 underline" target="_blank" rel="noopener noreferrer">
              Join Meeting
            </a>
          </p>
        )}
      </div>

      <div className="prose prose-gray max-w-none">
        <p className="whitespace-pre-wrap text-gray-700">{event.description}</p>
      </div>

      {event.registrationOpen && clubConfig.features.enableEventRegistration && (
        <div className="mt-8">
          <Link href={`/events/${event.slug}/register`}>
            <Button size="lg">Register Now</Button>
          </Link>
        </div>
      )}

      {event.gallery && event.gallery.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-2xl font-bold text-gray-900">Gallery</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {event.gallery.map((img, i) => (
              <img
                key={i}
                src={img}
                alt={`${event.title} gallery image ${i + 1}`}
                className="h-48 w-full rounded-lg object-cover"
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
