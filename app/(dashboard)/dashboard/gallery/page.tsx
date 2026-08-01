import Link from "next/link";
import { db } from "@/lib/db";
import { events } from "@/lib/db/schema";
import { and, eq, isNotNull } from "drizzle-orm";
import { Button } from "@/components/ui/button";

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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ieee-navy">Gallery</h1>
          <p className="text-sm text-slate-500">
            Event galleries. Upload assets in Media, then attach URLs on event edit.
          </p>
        </div>
        <Link href="/dashboard/media">
          <Button>Open Media Library</Button>
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Event</th>
              <th className="px-4 py-3">Images</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {withImages.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-slate-400">
                  No event galleries yet.
                </td>
              </tr>
            ) : (
              withImages.map((event) => (
                <tr key={event.id} className="border-b last:border-0">
                  <td className="px-4 py-3 font-medium">{event.title}</td>
                  <td className="px-4 py-3">{(event.gallery as string[]).length}</td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/dashboard/events/${event.id}`} className="text-ieee-blue hover:underline">
                      Edit event
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
