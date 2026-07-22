import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { events } from "@/lib/db/schema";
import { canAccessDashboard } from "@/lib/rbac";
import { redirect } from "next/navigation";
import { desc } from "drizzle-orm";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { deleteEvent } from "@/lib/actions/events";

export default async function EventsPage() {
  const session = await auth();
  if (!session?.user || !canAccessDashboard(session.user.role as "member" | "officer" | "admin" | undefined)) {
    redirect("/login");
  }

  const allEvents = await db.query.events.findMany({
    orderBy: [desc(events.createdAt)],
    with: { creator: { columns: { name: true } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Events</h1>
        <Link href="/dashboard/events/new">
          <Button>Create New Event</Button>
        </Link>
      </div>

      <Card padding="none">
        <CardContent>
          {allEvents.length === 0 ? (
            <div className="p-6 text-center">
              <p className="text-gray-500">No events found. Create your first event!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="px-6 py-3 font-medium text-gray-600">Title</th>
                    <th className="px-6 py-3 font-medium text-gray-600">Category</th>
                    <th className="px-6 py-3 font-medium text-gray-600">Status</th>
                    <th className="px-6 py-3 font-medium text-gray-600">Date</th>
                    <th className="px-6 py-3 font-medium text-gray-600">Created By</th>
                    <th className="px-6 py-3 font-medium text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {allEvents.map((event) => (
                    <tr key={event.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <Link
                          href={`/dashboard/events/${event.id}`}
                          className="font-medium text-primary-600 hover:underline"
                        >
                          {event.title}
                        </Link>
                      </td>
                      <td className="px-6 py-4 capitalize text-gray-600">{event.category}</td>
                      <td className="px-6 py-4">
                        <Badge
                          variant={
                            event.status === "published" ? "success" :
                            event.status === "draft" ? "warning" : "error"
                          }
                        >
                          {event.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {event.startDate.toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-gray-600">{event.creator?.name}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Link href={`/dashboard/events/${event.id}`}>
                            <Button variant="outline" size="sm">Edit</Button>
                          </Link>
                          <form action={deleteEvent.bind(null, event.id)}>
                            <Button variant="danger" size="sm" type="submit">Delete</Button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
