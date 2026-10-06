import Link from "next/link";
import { db } from "@/lib/db";
import { teamMembers } from "@/lib/db/schema";
import { asc, eq, sql } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DashboardActionButton, PageHeader, Panel, DataTable, EmptyState } from "@/components/dashboard";
import { deleteTeamMember } from "@/lib/actions/team";
import { getCurrentTeamBody, listTeamBodies } from "@/lib/actions/team-bodies";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardTeamPage({
  searchParams,
}: {
  searchParams: Promise<{ body?: string }>;
}) {
  const { body: bodyParam } = await searchParams;
  const bodies = await listTeamBodies();
  const current = await getCurrentTeamBody();
  const selectedId = bodyParam ? Number(bodyParam) : current?.id;
  const selected = bodies.find((b) => b.id === selectedId) ?? current ?? bodies[0] ?? null;

  const memberCounts = await db
    .select({
      bodyId: teamMembers.bodyId,
      count: sql<number>`count(*)::int`,
    })
    .from(teamMembers)
    .groupBy(teamMembers.bodyId);

  const countMap = new Map<number | null, number>(
    memberCounts.map((r) => [r.bodyId, r.count]),
  );

  const rows = selected
    ? await db
        .select()
        .from(teamMembers)
        .where(eq(teamMembers.bodyId, selected.id))
        .orderBy(asc(teamMembers.displayOrder), asc(teamMembers.name))
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Team"
        description="Members belong to an academic year body. Create a new body after elections — past teams stay archived under their year."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button href="/dashboard/team/bodies" variant="outline">
              Manage Bodies
            </Button>
            <Button href="/dashboard/team/roles" variant="outline">
              Edit Roles
            </Button>
            <Button
              href={selected ? `/dashboard/team/new?body=${selected.id}` : "/dashboard/team/bodies"}
            >
              Add Member
            </Button>
          </div>
        }
      />

      {bodies.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          {bodies.map((b) => {
            const count = countMap.get(b.id) ?? 0;
            const isSelected = selected?.id === b.id;
            return (
              <Link
                key={b.id}
                href={`/dashboard/team?body=${b.id}`}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-semibold transition-colors",
                  isSelected
                    ? "border-ieee-blue bg-brand-50 text-ieee-navy shadow-xs"
                    : "border-dash-border bg-white text-site-muted hover:border-ieee-blue hover:text-ieee-navy",
                )}
              >
                <span>{b.label}</span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-xs font-mono",
                    isSelected ? "bg-white text-ieee-blue font-bold" : "bg-site-tint text-site-muted",
                  )}
                >
                  {count}
                </span>
                {b.isCurrent ? (
                  <span className="text-xs font-semibold text-status-success-strong">· Current</span>
                ) : null}
              </Link>
            );
          })}
        </div>
      ) : null}

      <Panel>
        {!selected ? (
          <EmptyState
            title="Create a team body first"
            description="Add an academic year such as 2025-2026, then assign members under it."
            action={<Button href="/dashboard/team/bodies">Manage bodies</Button>}
          />
        ) : rows.length === 0 ? (
          <EmptyState
            title={`No members in ${selected.label}`}
            description="Add officers for this body. Past years stay available when you create the next body."
            action={<Button href={`/dashboard/team/new?body=${selected.id}`}>Add Member</Button>}
          />
        ) : (
          <DataTable>
            <thead>
              <tr>
                <th>Member</th>
                <th>Role</th>
                <th>Order</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      {m.photo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={m.photo}
                          alt=""
                          className="h-10 w-10 shrink-0 rounded-full border border-site-line object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 font-display text-sm font-bold text-ieee-blue">
                          {m.name.charAt(0)}
                        </div>
                      )}
                      <div>
                        <Link
                          href={`/dashboard/team/${m.id}`}
                          className="font-medium text-ieee-navy hover:text-ieee-blue hover:underline"
                        >
                          {m.name}
                        </Link>
                        {m.email ? (
                          <p className="text-xs text-site-muted">{m.email}</p>
                        ) : null}
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="font-medium text-site-ink">{m.role}</span>
                  </td>
                  <td className="font-mono text-xs text-site-muted">
                    #{m.displayOrder}
                  </td>
                  <td>
                    <Badge variant={m.isActive ? "success" : "default"}>
                      {m.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button href={`/dashboard/team/${m.id}`} variant="outline" size="sm">
                        Edit
                      </Button>
                      <DashboardActionButton
                        action={deleteTeamMember.bind(null, m.id)}
                        successTitle="Team member removed"
                        successMessage={`${m.name} has been removed from this body.`}
                        errorMessage="The team member could not be removed. Refresh and try again."
                        confirmationMessage={`Remove ${m.name} from this team body?`}
                        variant="danger"
                      >
                        Delete
                      </DashboardActionButton>
                    </div>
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
