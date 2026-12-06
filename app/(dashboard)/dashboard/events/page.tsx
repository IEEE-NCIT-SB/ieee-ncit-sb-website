import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { events, eventAttendees } from "@/lib/db/schema";
import { canAccessDashboard, type Role } from "@/lib/rbac";
import { redirect } from "next/navigation";
import { count, desc } from "drizzle-orm";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DashboardActionButton, PageHeader, Panel, DataTable, EmptyState } from "@/components/dashboard";
import { deleteEvent } from "@/lib/actions/events";
import { formatDate } from "@/lib/format";

export default async function EventsPage() {
  const session = await auth();
  if (!session?.user || !canAccessDashboard(session.user.role as Role | undefined)) {
    redirect("/login");
  }

  const [allEvents, attendeeCounts] = await Promise.all([
    db.query.events.findMany({
      orderBy: [desc(events.createdAt)],
      with: { creator: { columns: { name: true } } },
    }),
    db
      .select({ eventId: eventAttendees.eventId, count: count() })
      .from(eventAttendees)
      .groupBy(eventAttendees.eventId),
  ]);

  const countByEvent = new Map(attendeeCounts.map((row) => [row.eventId, row.count]));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Events"
        description="Create and publish events, manage attendees, and upload gallery photos."
        actions={<Button href="/dashboard/events/new">Create Event</Button>}
      />

      <Panel>
        {allEvents.length === 0 ? (
          <EmptyState
            title="No events yet"
            description="Create your first event to get started."
            action={<Button href="/dashboard/events/new">Create Event</Button>}
          />
        ) : (
          <DataTable>
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Status</th>
                <th>Date</th>
                <th>Attendees</th>
                <th>Gallery</th>
                <th className="whitespace-nowrap">Created By</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {allEvents.map((event) => {
                const galleryCount = Array.isArray(event.gallery) ? event.gallery.length : 0;
                const registeredCount = countByEvent.get(event.id) ?? 0;
                return (
                  <tr key={event.id}>
                    <td>
                      <Link
                        href={`/dashboard/events/${event.id}`}
                        className="cursor-pointer text-ieee-blue hover:underline"
                      >
                        {event.title}
                      </Link>
                    </td>
                    <td className="capitalize">{event.category}</td>
                    <td>
                      <Badge
                        variant={
                          event.status === "published"
                            ? "success"
                            : event.status === "draft"
                              ? "warning"
                              : "error"
                        }
                        className="capitalize"
                      >
                        {event.status}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap">{formatDate(event.startDate)}</td>
                    <td className="whitespace-nowrap">
                      <Link
                        href={`/dashboard/events/${event.id}/attendees`}
                        className="text-ieee-blue hover:underline"
                      >
                        {registeredCount}
                        {event.maxAttendees != null ? ` / ${event.maxAttendees}` : ""}
                      </Link>
                    </td>
                    <td className="text-site-muted">
                      {galleryCount > 0 ? `${galleryCount} photo${galleryCount === 1 ? "" : "s"}` : "—"}
                    </td>
                    <td className="whitespace-nowrap">{event.creator?.name}</td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button href={`/dashboard/events/${event.id}/attendees`} variant="outline" size="sm">
                          Attendees
                        </Button>
                        <Button href={`/dashboard/events/${event.id}`} variant="outline" size="sm">
                          Edit
                        </Button>
                        <DashboardActionButton
                          action={deleteEvent.bind(null, event.id)}
                          successTitle="Event deleted"
                          successMessage={`“${event.title}” has been removed.`}
                          errorMessage="The event could not be deleted. Refresh the page and try again."
                          confirmationMessage={`Delete “${event.title}”? This cannot be undone.`}
                          variant="danger"
                        >
                          Delete
                        </DashboardActionButton>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </DataTable>
        )}
      </Panel>
    </div>
  );
}
