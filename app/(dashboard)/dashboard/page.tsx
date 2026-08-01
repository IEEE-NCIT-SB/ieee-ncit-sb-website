import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { events, posts, users, contactMessages } from "@/lib/db/schema";
import { canAccessDashboard } from "@/lib/rbac";
import { redirect } from "next/navigation";
import { count, desc } from "drizzle-orm";
import Link from "next/link";
import {
  FilePlus,
  CalendarPlus,
  PenSquare,
  Image,
  Users,
  Settings,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  PageHeader,
  Panel,
  StatCard,
  EmptyState,
  QuickAction,
} from "@/components/dashboard";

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

  const displayName = session.user.name?.trim() || "officer";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Overview"
        description={
          <span className="flex min-w-0 items-baseline gap-x-1">
            <span className="shrink-0">Welcome back,</span>
            <span className="min-w-0 truncate font-medium text-ieee-navy">
              {displayName}
            </span>
            <span className="shrink-0 text-slate-500">
              · Branch site activity at a glance.
            </span>
          </span>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Events" value={stats.totalEvents} />
        <StatCard label="Posts" value={stats.totalPosts} />
        <StatCard label="Members" value={stats.totalMembers} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel padding="none">
          <div className="flex items-center justify-between border-b border-[var(--dash-border,#d8dee6)] px-4 py-3 sm:px-5">
            <h2 className="font-display text-sm font-semibold text-ieee-navy">
              Recent Events
            </h2>
            <Link
              href="/dashboard/events"
              className="cursor-pointer text-xs font-semibold text-ieee-blue transition-colors duration-150 hover:text-ieee-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan/60 focus-visible:ring-offset-1"
            >
              View all
            </Link>
          </div>
          {recentEvents.length === 0 ? (
            <EmptyState
              title="No events yet"
              description="Schedule a branch event to get started."
              className="py-10"
              action={
                <Link
                  href="/dashboard/events/new"
                  className="inline-flex cursor-pointer items-center rounded-lg bg-ieee-blue px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-ieee-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan/60 focus-visible:ring-offset-2"
                >
                  Create event
                </Link>
              }
            />
          ) : (
            <ul className="divide-y divide-[var(--dash-border,#d8dee6)]">
              {recentEvents.map((event) => (
                <li key={event.id}>
                  <Link
                    href={`/dashboard/events/${event.id}`}
                    className="flex cursor-pointer items-center justify-between gap-3 px-4 py-2.5 transition-colors duration-150 hover:bg-brand-50/60 focus-visible:bg-brand-50/60 focus-visible:outline-none sm:px-5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ieee-navy">
                        {event.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {event.startDate.toLocaleDateString()}
                        {event.creator?.name ? (
                          <> &middot; {event.creator.name}</>
                        ) : null}
                      </p>
                    </div>
                    <Badge
                      variant={
                        event.status === "published"
                          ? "success"
                          : event.status === "draft"
                            ? "warning"
                            : "default"
                      }
                    >
                      {event.status}
                    </Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel padding="none">
          <div className="flex items-center justify-between border-b border-[var(--dash-border,#d8dee6)] px-4 py-3 sm:px-5">
            <h2 className="font-display text-sm font-semibold text-ieee-navy">
              Recent Messages
            </h2>
            <Link
              href="/dashboard/messages"
              className="cursor-pointer text-xs font-semibold text-ieee-blue transition-colors duration-150 hover:text-ieee-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan/60 focus-visible:ring-offset-1"
            >
              View all
            </Link>
          </div>
          {recentMessages.length === 0 ? (
            <EmptyState
              title="No messages yet"
              description="Contact form submissions will show up here."
              className="py-10"
              action={
                <Link
                  href="/dashboard/messages"
                  className="inline-flex cursor-pointer items-center rounded-lg border border-[var(--dash-border,#d8dee6)] bg-white px-3 py-2 text-sm font-semibold text-ieee-blue transition-colors hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan/60 focus-visible:ring-offset-2"
                >
                  Open inbox
                </Link>
              }
            />
          ) : (
            <ul className="divide-y divide-[var(--dash-border,#d8dee6)]">
              {recentMessages.map((msg) => (
                <li key={msg.id}>
                  <Link
                    href="/dashboard/messages"
                    className="block cursor-pointer px-4 py-2.5 transition-colors duration-150 hover:bg-brand-50/60 focus-visible:bg-brand-50/60 focus-visible:outline-none sm:px-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="truncate text-sm font-medium text-ieee-navy">
                        {msg.name}
                      </p>
                      <Badge variant={msg.read ? "default" : "warning"}>
                        {msg.read ? "Read" : "New"}
                      </Badge>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {msg.subject}
                    </p>
                    <p className="mt-1 truncate text-sm text-slate-600">
                      {msg.message}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <div className="space-y-3">
        <h2 className="font-display text-sm font-semibold text-ieee-navy">
          Quick actions
        </h2>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          <QuickAction
            href="/dashboard/pages/new"
            label="Create Page"
            description="Add a new CMS page"
            icon={FilePlus}
          />
          <QuickAction
            href="/dashboard/events/new"
            label="Create Event"
            description="Schedule a branch event"
            icon={CalendarPlus}
          />
          <QuickAction
            href="/dashboard/posts/new"
            label="Create Post"
            description="Publish a blog post"
            icon={PenSquare}
          />
          <QuickAction
            href="/dashboard/media"
            label="Media Library"
            description="Browse uploaded assets"
            icon={Image}
          />
          <QuickAction
            href="/dashboard/members"
            label="Manage Members"
            description="Review roles and access"
            icon={Users}
          />
          <QuickAction
            href="/dashboard/settings"
            label="Site Settings"
            description="Configure the branch site"
            icon={Settings}
          />
        </div>
      </div>
    </div>
  );
}
