import {
  listTeamBodies,
  saveTeamBody,
  deleteTeamBody,
  setCurrentTeamBody,
  ensureBodiesFromMembers,
} from "@/lib/actions/team-bodies";
import { db } from "@/lib/db";
import { teamMembers } from "@/lib/db/schema";
import { sql } from "drizzle-orm";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { DashboardActionButton, PageHeader, Panel, DataTable, EmptyState } from "@/components/dashboard";
import { ui } from "@/lib/design";

export const dynamic = "force-dynamic";

const { fieldLabel, sectionTitle } = ui;

export default async function TeamBodiesPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const { edit: editId } = await searchParams;
  const bodies = await listTeamBodies();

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

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Team Bodies"
        description="Each election year is a body (e.g. 2025-2026). Add a new body after elections — past teams stay archived under their year."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button href="/dashboard/team" variant="outline">
              Back to Team
            </Button>
            <form action={ensureBodiesFromMembers}>
              <Button type="submit" variant="secondary">
                Import from Members
              </Button>
            </form>
          </div>
        }
      />

      <Panel padding="md">
        <div className="space-y-4">
          <h2 className={sectionTitle}>Add Academic Year Body</h2>
          <form action={saveTeamBody} className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={fieldLabel}>Academic year</label>
              <Input name="label" placeholder="e.g. 2026-2027" required />
            </div>
            <div>
              <label className={fieldLabel}>Sort order</label>
              <Input
                name="displayOrder"
                type="number"
                defaultValue={bodies.length ? Math.max(...bodies.map((b) => b.displayOrder)) + 1 : 1}
                required
              />
              <p className={ui.fieldHint}>Higher numbers sort as newer terms.</p>
            </div>
            <div className="flex items-center gap-2 pb-2 sm:col-span-2">
              <input
                type="checkbox"
                name="isCurrent"
                value="true"
                id="new-current"
                defaultChecked={bodies.length === 0}
                className="h-4 w-4 cursor-pointer rounded border-[var(--dash-border)] text-ieee-blue focus:ring-ieee-cyan"
              />
              <label htmlFor="new-current" className="cursor-pointer text-sm font-medium text-ieee-navy">
                Mark as current executive committee
              </label>
            </div>
            <div className="flex justify-end sm:col-span-2">
              <Button type="submit">Create Body</Button>
            </div>
          </form>
        </div>
      </Panel>

      <Panel>
        {bodies.length === 0 ? (
          <EmptyState
            title="No team bodies yet"
            description="Create 2025-2026 (or import years already used on members), then add people under that body."
          />
        ) : (
          <DataTable>
            <thead>
              <tr>
                <th className="whitespace-nowrap">Academic Year</th>
                <th>Order</th>
                <th>Status</th>
                <th>Members</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {bodies.map((body) => {
                const isEditing = editId === String(body.id);
                const count = countMap.get(body.id) ?? 0;

                if (isEditing) {
                  return (
                    <tr key={body.id} className="bg-brand-50/50">
                      <td colSpan={5} className="p-4">
                        <form action={saveTeamBody} className="space-y-4">
                          <input type="hidden" name="id" value={body.id} />
                          <div className="grid gap-4 sm:grid-cols-3">
                            <div>
                              <label className={fieldLabel}>Academic Year</label>
                              <Input name="label" defaultValue={body.label} required />
                            </div>
                            <div>
                              <label className={fieldLabel}>Sort Order</label>
                              <Input
                                name="displayOrder"
                                type="number"
                                defaultValue={body.displayOrder}
                                required
                              />
                            </div>
                            <div className="flex items-end pb-3">
                              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-ieee-navy">
                                <input
                                  type="checkbox"
                                  name="isCurrent"
                                  value="true"
                                  defaultChecked={body.isCurrent}
                                  className="h-4 w-4 cursor-pointer rounded border-[var(--dash-border)] text-ieee-blue focus:ring-ieee-cyan"
                                />
                                Current Committee
                              </label>
                            </div>
                          </div>
                          <div className="flex items-center justify-end gap-2">
                            <Button href="/dashboard/team/bodies" variant="outline" size="sm">
                              Cancel
                            </Button>
                            <Button type="submit" size="sm">
                              Save Changes
                            </Button>
                          </div>
                        </form>
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr key={body.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/dashboard/team?body=${body.id}`}
                          className="font-display font-semibold text-ieee-navy hover:text-ieee-blue hover:underline"
                        >
                          {body.label}
                        </Link>
                        {body.isCurrent ? (
                          <Badge variant="success">Current</Badge>
                        ) : null}
                      </div>
                    </td>
                    <td className="font-mono text-sm text-slate-600">
                      #{body.displayOrder}
                    </td>
                    <td>
                      <Badge variant={body.isCurrent ? "success" : "default"}>
                        {body.isCurrent ? "Active" : "Archived"}
                      </Badge>
                    </td>
                    <td>
                      <span className="text-sm font-medium text-slate-700">
                        {count} {count === 1 ? "member" : "members"}
                      </span>
                    </td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button href={`/dashboard/team?body=${body.id}`} variant="outline" size="sm">
                          View
                        </Button>
                        {!body.isCurrent ? (
                          <DashboardActionButton
                            action={setCurrentTeamBody.bind(null, body.id)}
                            successTitle="Current team updated"
                            successMessage={`${body.label} is now the current team body.`}
                            errorMessage="The current team body could not be changed. Refresh and try again."
                          >
                            Set Current
                          </DashboardActionButton>
                        ) : null}
                        <Button href={`/dashboard/team/bodies?edit=${body.id}`} variant="outline" size="sm">
                          Edit
                        </Button>
                        <DashboardActionButton
                          action={deleteTeamBody.bind(null, body.id)}
                          successTitle="Team body deleted"
                          successMessage={`${body.label} has been removed.`}
                          errorMessage="This team body could not be deleted. Refresh and try again."
                          confirmationMessage={`Delete the ${body.label} team body?`}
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
