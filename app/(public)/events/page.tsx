import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { events, eventCategoryEnum } from "@/lib/db/schema";
import { eq, desc, gte, lte, and } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Events",
  description: "Browse all events organized by IEEE NCIT Student Branch",
};

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; category?: string }>;
}) {
  const params = await searchParams;
  const now = new Date();

  let filter = params.filter || "all";
  const categoryFilter = params.category;

  let conditions = [eq(events.status, "published")];

  if (filter === "upcoming") {
    conditions.push(gte(events.startDate, now));
  } else if (filter === "past") {
    conditions.push(lte(events.startDate, now));
  }

  if (categoryFilter && eventCategoryEnum.enumValues.includes(categoryFilter as typeof eventCategoryEnum.enumValues[number])) {
    conditions.push(eq(events.category, categoryFilter as typeof eventCategoryEnum.enumValues[number]));
  }

  const allEvents = await db
    .select()
    .from(events)
    .where(and(...conditions))
    .orderBy(desc(events.startDate));

  const categories = eventCategoryEnum.enumValues;

  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <h1 className="mb-2 text-3xl font-bold text-gray-900">Events</h1>
      <p className="mb-8 text-gray-600">Discover workshops, seminars, competitions, and more.</p>

      <div className="mb-8 flex flex-wrap gap-3">
        {["all", "upcoming", "past"].map((f) => (
          <Link key={f} href={f === "all" ? "/events" : `?filter=${f}`}>
            <Button variant={filter === f ? "primary" : "outline"} size="sm">
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Button>
          </Link>
        ))}
        <span className="mx-2 w-px bg-gray-300" />
        {categories.map((cat) => (
          <Link key={cat} href={`?category=${cat}`}>
            <Button variant={categoryFilter === cat ? "primary" : "outline"} size="sm">
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </Button>
          </Link>
        ))}
      </div>

      {allEvents.length === 0 ? (
        <p className="py-12 text-center text-gray-500">No events found.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {allEvents.map((event) => (
            <Link key={event.id} href={`/events/${event.slug}`}>
              <Card className="h-full transition-shadow hover:shadow-lg">
                {event.coverImage && (
                  <img src={event.coverImage} alt={event.title} className="h-48 w-full rounded-t-xl object-cover" />
                )}
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle>{event.title}</CardTitle>
                    <Badge variant="info">{event.category}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="mb-2 text-sm text-gray-500">
                    {new Date(event.startDate).toLocaleDateString("en-US", {
                      weekday: "short",
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                    {event.endDate
                      ? ` – ${new Date(event.endDate).toLocaleDateString("en-US", {
                          weekday: "short",
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}`
                      : null}
                  </p>
                  <p className="text-sm text-gray-600">{event.shortDescription}</p>
                  {event.registrationOpen && (
                    <Badge variant="success" className="mt-3">Registration Open</Badge>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
