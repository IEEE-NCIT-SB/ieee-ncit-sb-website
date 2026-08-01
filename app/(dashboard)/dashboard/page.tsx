import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { events, posts, users, contactMessages } from "@/lib/db/schema";
import { canAccessDashboard } from "@/lib/rbac";
import { redirect } from "next/navigation";
import { count, desc } from "drizzle-orm";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

async function getStats() {
  const [eventCount] = await db.select({ count: count() }).from(events);
  const [postCount] = await db.select({ count: count() }).from(posts);
  const [memberCount] = await db.select({ count: count() }).from(users);
  return {
    totalEvents: eventCount.count,
    totalPosts: postCount.count,
    totalMembers: memberCount.count,
  };
}

async function getRecentEvents() {
  return db.query.events.findMany({
    orderBy: [desc(events.startDate)],
    limit: 5,
    with: { creator: { columns: { name: true } } },
  });
}

async function getRecentMessages() {
  return db.query.contactMessages.findMany({
    orderBy: [desc(contactMessages.createdAt)],
    limit: 5,
  });
}

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user || !canAccessDashboard(session.user.role as "member" | "officer" | "admin" | undefined)) {
    redirect("/login");
  }

  const [stats, recentEvents, recentMessages] = await Promise.all([
    getStats(),
    getRecentEvents(),
    getRecentMessages(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500">
          Welcome back, {session.user.name}
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Total Events</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-primary-600">{stats.totalEvents}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total Posts</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-primary-600">{stats.totalPosts}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total Members</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-primary-600">{stats.totalMembers}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Events</CardTitle>
            <Link href="/dashboard/events">
              <Button variant="ghost" size="sm">View all</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {recentEvents.length === 0 ? (
              <p className="text-sm text-gray-500">No events yet.</p>
            ) : (
              <div className="space-y-3">
                {recentEvents.map((event) => (
                  <div key={event.id} className="flex items-center justify-between rounded-lg border p-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-900">{event.title}</p>
                      <p className="text-xs text-gray-500">
                        {event.startDate.toLocaleDateString()} &middot; {event.creator?.name}
                      </p>
                    </div>
                    <Badge
                      variant={
                        event.status === "published" ? "success" :
                        event.status === "draft" ? "warning" : "default"
                      }
                    >
                      {event.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Messages</CardTitle>
            <Link href="/dashboard/messages">
              <Button variant="ghost" size="sm">View inbox</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {recentMessages.length === 0 ? (
              <p className="text-sm text-gray-500">No messages yet.</p>
            ) : (
              <div className="space-y-3">
                {recentMessages.map((msg) => (
                  <div key={msg.id} className="rounded-lg border p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-900">{msg.name}</p>
                      <Badge variant={msg.read ? "default" : "warning"}>
                        {msg.read ? "Read" : "New"}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-gray-500">{msg.subject}</p>
                    <p className="mt-1 truncate text-sm text-gray-600">{msg.message}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Link href="/dashboard/pages/new">
              <Button variant="outline">Create Page</Button>
            </Link>
            <Link href="/dashboard/events/new">
              <Button>Create Event</Button>
            </Link>
            <Link href="/dashboard/posts/new">
              <Button variant="secondary">Create Post</Button>
            </Link>
            <Link href="/dashboard/media">
              <Button variant="outline">Media Library</Button>
            </Link>
            <Link href="/dashboard/members">
              <Button variant="outline">Manage Members</Button>
            </Link>
            <Link href="/dashboard/settings">
              <Button variant="outline">Site Settings</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
