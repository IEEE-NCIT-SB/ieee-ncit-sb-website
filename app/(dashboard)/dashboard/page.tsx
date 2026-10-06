import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  eventCategoryEnum,
  events,
  pages,
  posts,
  contactMessages,
} from "@/lib/db/schema";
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
import { Button } from "@/components/ui/button";
import {
  PageHeader,
  Panel,
  EmptyState,
  QuickAction,
} from "@/components/dashboard";
import { InteractivePieChart, type PieChartSlice } from "@/components/dashboard/interactive-pie-chart";
import { ui } from "@/lib/design";
import { formatDate } from "@/lib/format";

async function getDashboardAnalytics() {
  const [eventStatuses, postStatuses, pageStatuses, eventCategories] = await Promise.all([
    db.select({ status: events.status, count: count() }).from(events).groupBy(events.status),
    db.select({ status: posts.status, count: count() }).from(posts).groupBy(posts.status),
    db.select({ status: pages.status, count: count() }).from(pages).groupBy(pages.status),
    db
      .select({ category: events.category, count: count() })
      .from(events)
      .groupBy(events.category),
  ]);

  const statusBreakdown = (rows: typeof eventStatuses) => ({
    draft: rows.find((row) => row.status === "draft")?.count ?? 0,
    published: rows.find((row) => row.status === "published")?.count ?? 0,
    archived: rows.find((row) => row.status === "archived")?.count ?? 0,
  });

  return {
    content: [
      { label: "Events", href: "/dashboard/events", statuses: statusBreakdown(eventStatuses) },
      { label: "Posts", href: "/dashboard/posts", statuses: statusBreakdown(postStatuses) },
      { label: "Pages", href: "/dashboard/pages", statuses: statusBreakdown(pageStatuses) },
    ],
    eventCategories: eventCategoryEnum.enumValues.map((category) => ({
      category,
      count: eventCategories.find((row) => row.category === category)?.count ?? 0,
    })),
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

  const [analytics, recentEvents, recentMessages] = await Promise.all([
    getDashboardAnalytics(),
    getRecentEvents(),
    getRecentMessages(),
  ]);

  const displayName = session.user.name?.trim() || "officer";
  const statusTotals = analytics.content.reduce(
    (totals, item) => ({
      draft: totals.draft + item.statuses.draft,
      published: totals.published + item.statuses.published,
      archived: totals.archived + item.statuses.archived,
    }),
    { draft: 0, published: 0, archived: 0 },
  );
  const statusSlices: PieChartSlice[] = [
    { key: "draft", label: "Draft", value: statusTotals.draft, fillClass: "fill-ieee-orange" },
    { key: "published", label: "Published", value: statusTotals.published, fillClass: "fill-ieee-blue" },
    { key: "archived", label: "Archived", value: statusTotals.archived, fillClass: "fill-slate-400" },
  ];
  const categoryColors = [
    "fill-brand-500",
    "fill-brand-700",
    "fill-brand-400",
    "fill-brand-200",
    "fill-brand-100",
  ];
  const categorySlices: PieChartSlice[] = analytics.eventCategories.map((item, index) => ({
    key: item.category,
    label: item.category.replaceAll("_", " ").replace(/^./, (character) => character.toUpperCase()),
    value: item.count,
    fillClass: categoryColors[index % categoryColors.length],
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Overview"
        description={
          <span>
            Welcome back, <span className="font-semibold text-ieee-navy">{displayName}</span>.
            <span className="block sm:inline"> Here’s what’s happening across the branch site.</span>
          </span>
        }
        actions={
          <Button href="/dashboard/events/new" className="w-full sm:w-auto">
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            Create Event
          </Button>
        }
      />

      <section aria-labelledby="dashboard-analytics-title" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 id="dashboard-analytics-title" className={ui.sectionTitle}>
            Publishing overview
          </h2>
          <p className="text-sm text-slate-600">
            Content status and event mix
          </p>
        </div>
        <InteractivePieChart
          categorySlices={categorySlices}
          statusSlices={statusSlices}
          statusBreakdown={analytics.content}
        />
      </section>

      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel padding="none" className="min-w-0">
          <div className="flex items-center justify-between border-b border-[var(--dash-border,#d8dee6)] px-4 py-3 sm:px-5">
            <h2 className={ui.sectionTitle}>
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
                        {formatDate(event.startDate)}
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
                      className="capitalize"
                    >
                      {event.status}
                    </Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel padding="none" className="min-w-0">
          <div className="flex items-center justify-between border-b border-[var(--dash-border,#d8dee6)] px-4 py-3 sm:px-5">
            <h2 className={ui.sectionTitle}>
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
        <h2 className={ui.sectionTitle}>
          Quick Actions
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
