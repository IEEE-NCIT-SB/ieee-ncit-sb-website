import { db } from "@/lib/db";
import { events } from "@/lib/db/schema";
import { and, eq, isNotNull } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { PageHeader, Panel, EmptyState, DataTable } from "@/components/dashboard";

export const dynamic = "force-dynamic";

export default async function GalleryDashboardPage() {
  const rows = await db
    .select({
      id: events.id,
      title: events.title,
      slug: events.slug,
      gallery: events.gallery,
    })
    .from(events)
    .where(and(eq(events.status, "published"), isNotNull(events.gallery)));

  const withImages = rows.filter((r) => (r.gallery as string[] | null)?.length);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gallery"
        description="Event galleries. Upload assets in Media, then attach URLs on event edit."
        actions={
          <Button href="/dashboard/media">Open Media Library</Button>
        }
      />

      <Panel>
        {withImages.length === 0 ? (
          <EmptyState
            title="No event galleries yet"
            description="Publish an event with gallery images to see it listed here."
            action={
              <Button href="/dashboard/media" variant="outline">Open Media Library</Button>
            }
          />
        ) : (
          <DataTable>
            <thead>
              <tr>
                <th>Event</th>
                <th>Images</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {withImages.map((event) => (
                <tr key={event.id}>
                  <td className="font-medium text-ieee-navy">{event.title}</td>
                  <td className="text-slate-600">{(event.gallery as string[]).length}</td>
                  <td className="text-right">
                    <Button href={`/dashboard/events/${event.id}`} variant="outline" size="sm">
                      Edit event
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </Panel>
    </div>
  );
}
