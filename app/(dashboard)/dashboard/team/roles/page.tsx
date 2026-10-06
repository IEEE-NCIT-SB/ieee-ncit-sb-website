import {
  listTeamRoles,
  saveTeamRole,
  deleteTeamRole,
  ensureRolesFromMembers,
} from "@/lib/actions/team-roles";
import { db } from "@/lib/db";
import { teamMembers } from "@/lib/db/schema";
import { sql } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { DashboardActionButton, PageHeader, Panel, DataTable, EmptyState } from "@/components/dashboard";
import { ui } from "@/lib/design";

export const dynamic = "force-dynamic";

const { fieldLabel, sectionTitle } = ui;

export default async function TeamRolesPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const { edit: editId } = await searchParams;
  const roles = await listTeamRoles();

  const roleMemberCounts = await db
    .select({
      role: teamMembers.role,
      count: sql<number>`count(*)::int`,
    })
    .from(teamMembers)
    .groupBy(teamMembers.role);

  const countMap = new Map<string, number>(
    roleMemberCounts.map((r) => [r.role, r.count]),
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Team Roles"
        description="Global titles and display order for the team page. Members select an existing role — ordering is managed centrally."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button href="/dashboard/team" variant="outline">
              Back to Team
            </Button>
            <form action={ensureRolesFromMembers}>
              <Button type="submit" variant="secondary">
                Import from Members
              </Button>
            </form>
          </div>
        }
      />

      <Panel padding="md">
        <div className="space-y-4">
          <h2 className={sectionTitle}>Add New Role</h2>
          <form action={saveTeamRole} className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className={fieldLabel}>Role title</label>
              <Input name="title" placeholder="e.g. Vice Chair, Webmaster" required />
            </div>
            <div>
              <label className={fieldLabel}>Display order</label>
              <Input
                name="displayOrder"
                type="number"
                defaultValue={roles.length ? Math.max(...roles.map((r) => r.displayOrder)) + 1 : 1}
                required
              />
              <p className={ui.fieldHint}>Lower numbers appear higher in the team roster.</p>
            </div>
            <div className="flex items-center gap-2 pb-2 sm:col-span-3">
              <input
                type="checkbox"
                name="isAdvisor"
                value="true"
                id="new-advisor"
                className="h-4 w-4 cursor-pointer rounded border-[var(--dash-border)] text-ieee-blue focus:ring-ieee-cyan"
              />
              <label htmlFor="new-advisor" className="cursor-pointer text-sm font-medium text-ieee-navy">
                Spotlight as faculty advisor (highlighted card on the team page)
              </label>
            </div>
            <div className="flex justify-end sm:col-span-3">
              <Button type="submit">Add Role</Button>
            </div>
          </form>
        </div>
      </Panel>

      <Panel>
        {roles.length === 0 ? (
          <EmptyState
            title="No roles yet"
            description="Add roles above, or import titles already used on current team members."
          />
        ) : (
          <DataTable>
            <thead>
              <tr>
                <th>Order</th>
                <th>Title</th>
                <th className="whitespace-nowrap">Role Type</th>
                <th className="whitespace-nowrap">Assigned Members</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {roles.map((role) => {
                const isEditing = editId === String(role.id);
                const count = countMap.get(role.title) ?? 0;

                if (isEditing) {
                  return (
                    <tr key={role.id} className="bg-brand-50/50">
                      <td colSpan={5} className="p-4">
                        <form action={saveTeamRole} className="space-y-4">
                          <input type="hidden" name="id" value={role.id} />
                          <input type="hidden" name="previousTitle" value={role.title} />
                          <div className="grid gap-4 sm:grid-cols-3">
                            <div>
                              <label className={fieldLabel}>Display Order</label>
                              <Input
                                name="displayOrder"
                                type="number"
                                defaultValue={role.displayOrder}
                                required
                              />
                            </div>
                            <div>
                              <label className={fieldLabel}>Role Title</label>
                              <Input name="title" defaultValue={role.title} required />
                            </div>
                            <div className="flex items-end pb-3">
                              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-ieee-navy">
                                <input
                                  type="checkbox"
                                  name="isAdvisor"
                                  value="true"
                                  defaultChecked={role.isAdvisor}
                                  className="h-4 w-4 cursor-pointer rounded border-[var(--dash-border)] text-ieee-blue focus:ring-ieee-cyan"
                                />
                                Faculty Advisor
                              </label>
                            </div>
                          </div>
                          <div className="flex items-center justify-end gap-2">
                            <Button href="/dashboard/team/roles" variant="outline" size="sm">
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
                  <tr key={role.id}>
                    <td className="font-mono text-sm font-semibold text-slate-600">
                      #{role.displayOrder}
                    </td>
                    <td>
                      <span className="font-display font-semibold text-ieee-navy">
                        {role.title}
                      </span>
                    </td>
                    <td>
                      {role.isAdvisor ? (
                        <Badge variant="info">Faculty Advisor</Badge>
                      ) : (
                        <Badge variant="default">Officer</Badge>
                      )}
                    </td>
                    <td>
                      <span className="text-sm font-medium text-slate-700">
                        {count} {count === 1 ? "member" : "members"}
                      </span>
                    </td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button href={`/dashboard/team/roles?edit=${role.id}`} variant="outline" size="sm">
                          Edit
                        </Button>
                        <DashboardActionButton
                          action={deleteTeamRole.bind(null, role.id)}
                          successTitle="Role deleted"
                          successMessage={`“${role.title}” has been removed.`}
                          errorMessage="The role could not be deleted. Refresh and try again."
                          confirmationMessage={`Delete the “${role.title}” role?`}
                          disabled={count > 0}
                          title={count > 0 ? "Reassign members before deleting this role" : undefined}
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
