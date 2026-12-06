import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { CheckCircle2, Users, Ticket } from "lucide-react";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { events } from "@/lib/db/schema";
import { canAccessDashboard, type Role } from "@/lib/rbac";
import { listEventAttendees, toggleAttendeeCheckIn } from "@/lib/actions/registration";
import { formatDate } from "@/lib/format";
import { ui } from "@/lib/design";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DashboardActionButton,
  DataTable,
  EmptyState,
  PageHeader,
  Panel,
  StatCard,
} from "@/components/dashboard";
import { AttendeesExportButton } from "./attendees-export-button";

export default async function EventAttendeesPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const session = await auth();
  if (!session?.user || !canAccessDashboard(session.user.role as Role | undefined)) {
    redirect("/login");
  }

  const [{ id }, { q }] = await Promise.all([params, searchParams]);
  const eventId = Number(id);
  if (!Number.isInteger(eventId) || eventId < 1) {
    notFound();
  }

  const [event] = await db
    .select({
      id: events.id,
      title: events.title,
      slug: events.slug,
      maxAttendees: events.maxAttendees,
    })
    .from(events)
    .where(eq(events.id, eventId))
    .limit(1);

  if (!event) {
    notFound();
  }

  const allAttendees = await listEventAttendees(event.id);
  const query = q?.trim().toLowerCase() ?? "";
  const filtered = query
    ? allAttendees.filter((row) =>
        [row.name, row.email, row.reference ?? ""].some((v) =>
          v.toLowerCase().includes(query),
        ),
      )
    : allAttendees;

  const checkedInCount = allAttendees.filter((a) => a.attended).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Attendees · ${event.title}`}
        description="Look up registration references, mark attendance check-in, or export the event roster."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <AttendeesExportButton
              eventId={event.id}
              eventSlug={event.slug}
              disabled={allAttendees.length === 0}
            />
            <Button href={`/dashboard/events/${event.id}`} variant="outline" size="sm">
              Edit Event
            </Button>
            <Button href="/dashboard/events" variant="ghost" size="sm">
              All Events
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Registered" value={allAttendees.length} icon={Users} />
        <StatCard label="Checked In" value={checkedInCount} icon={CheckCircle2} />
        <StatCard
          label="Capacity"
          value={event.maxAttendees != null ? event.maxAttendees : "Unlimited"}
          icon={Ticket}
        />
      </div>

      <Panel>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <form className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              name="q"
              defaultValue={q || ""}
              placeholder="Search name, email, or REG-..."
              className={ui.fieldControl}
              style={{ maxWidth: "20rem" }}
            />
            <Button type="submit" size="sm">
              Filter
            </Button>
            {q ? (
              <Button href={`/dashboard/events/${event.id}/attendees`} variant="ghost" size="sm">
                Clear
              </Button>
            ) : null}
          </form>
          <p className="text-sm text-site-muted">
            Showing {filtered.length} of {allAttendees.length} registrant{allAttendees.length === 1 ? "" : "s"}
          </p>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title={query ? "No matching registrants" : "No registrations yet"}
            description={
              query
                ? "Try a different name, email address, or registration reference."
                : "Registrations submitted on the public event page will appear here."
            }
          />
        ) : (
          <DataTable>
            <thead>
              <tr>
                <th>Registrant</th>
                <th>Email</th>
                <th>Reference</th>
                <th>Registered</th>
                <th>Status</th>
                <th className="text-right">Check-in</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((attendee) => (
                <tr key={attendee.id}>
                  <td>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-ieee-navy">{attendee.name}</span>
                      <Badge variant={attendee.type === "member" ? "info" : "default"}>
                        {attendee.type === "member" ? "Member" : "Guest"}
                      </Badge>
                    </div>
                  </td>
                  <td>{attendee.email || "—"}</td>
                  <td className="font-mono text-sm text-ieee-navy">
                    {attendee.reference ?? "—"}
                  </td>
                  <td className="whitespace-nowrap">{formatDate(attendee.registeredAt)}</td>
                  <td>
                    <Badge variant={attendee.attended ? "success" : "warning"}>
                      {attendee.attended ? "Checked in" : "Registered"}
                    </Badge>
                  </td>
                  <td className="text-right">
                    <DashboardActionButton
                      action={toggleAttendeeCheckIn.bind(
                        null,
                        event.id,
                        attendee.id,
                        !attendee.attended,
                      )}
                      successTitle={attendee.attended ? "Check-in removed" : "Attendee checked in"}
                      successMessage={`${attendee.name} marked as ${attendee.attended ? "registered" : "checked in"}.`}
                      errorMessage="Could not update attendance. Refresh and try again."
                      variant={attendee.attended ? "ghost" : "outline"}
                      pendingLabel="Updating…"
                    >
                      {attendee.attended ? "Undo check-in" : "Check in"}
                    </DashboardActionButton>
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
