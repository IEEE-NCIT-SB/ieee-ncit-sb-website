import Link from "next/link";
import { notFound } from "next/navigation";
import { getTeamMember, saveTeamMember, deleteTeamMember } from "@/lib/actions/team";
import { listTeamRoles } from "@/lib/actions/team-roles";
import { getCurrentTeamBody, listTeamBodies } from "@/lib/actions/team-bodies";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DashboardActionButton, PageHeader, Panel } from "@/components/dashboard";
import { TeamPhotoField } from "@/components/dashboard/team-photo-field";
import { ui } from "@/lib/design";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ body?: string }>;
};

const { fieldLabel, selectControl, sectionTitle, fieldHint } = ui;

export default async function EditTeamMemberPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { body: bodyQuery } = await searchParams;
  const isNew = id === "new";
  const member = isNew ? null : await getTeamMember(Number(id));
  if (!isNew && !member) notFound();

  const [roles, bodies, currentBody] = await Promise.all([
    listTeamRoles(),
    listTeamBodies(),
    getCurrentTeamBody(),
  ]);
  const roleTitles = new Set(roles.map((r) => r.title));
  const orphanRole =
    member?.role && !roleTitles.has(member.role) ? member.role : null;

  const defaultBodyId =
    member?.bodyId ??
    (bodyQuery ? Number(bodyQuery) : undefined) ??
    currentBody?.id ??
    bodies[0]?.id;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title={isNew ? "Add Team Member" : "Edit Team Member"}
        description="Assign someone to a body (academic year) and a role. Past bodies keep their members."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button href="/dashboard/team/bodies" variant="outline">
              Bodies
            </Button>
            <Button href="/dashboard/team/roles" variant="outline">
              Roles
            </Button>
            <Button href="/dashboard/team" variant="outline">
              Back
            </Button>
          </div>
        }
      />

      <form action={saveTeamMember} className="space-y-6">
        {!isNew && <input type="hidden" name="id" value={member!.id} />}

        <Panel padding="md">
          <div className="space-y-6">
            <h2 className={sectionTitle}>Profile</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={fieldLabel}>Name</label>
                <Input name="name" defaultValue={member?.name ?? ""} required />
              </div>
              <div>
                <label className={fieldLabel}>Team body</label>
                {bodies.length === 0 ? (
                  <>
                    <p className={fieldHint}>
                      No bodies yet —{" "}
                      <Link href="/dashboard/team/bodies" className="text-ieee-blue hover:underline">
                        create an academic year
                      </Link>{" "}
                      first.
                    </p>
                  </>
                ) : (
                  <>
                    <select
                      name="bodyId"
                      required
                      defaultValue={defaultBodyId}
                      className={selectControl}
                    >
                      {bodies.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.label}
                          {b.isCurrent ? " (current)" : ""}
                        </option>
                      ))}
                    </select>
                    <p className={fieldHint}>
                      New election year?{" "}
                      <Link href="/dashboard/team/bodies" className="text-ieee-blue hover:underline">
                        Add a body
                      </Link>{" "}
                      — old members stay on the previous year.
                    </p>
                  </>
                )}
              </div>
            </div>

            <div>
              <label className={fieldLabel}>Role</label>
              {roles.length === 0 ? (
                <>
                  <Input name="role" defaultValue={member?.role ?? ""} required />
                  <p className={fieldHint}>
                    <Link href="/dashboard/team/roles" className="text-ieee-blue hover:underline">
                      Create roles
                    </Link>{" "}
                    for ordered titles.
                  </p>
                </>
              ) : (
                <>
                  <select
                    name="role"
                    required
                    defaultValue={member?.role ?? roles[0]?.title}
                    className={selectControl}
                  >
                    {orphanRole ? (
                      <option value={orphanRole}>{orphanRole} (not in catalog)</option>
                    ) : null}
                    {roles.map((r) => (
                      <option key={r.id} value={r.title}>
                        {r.displayOrder}. {r.title}
                        {r.isAdvisor ? " · Advisor" : ""}
                      </option>
                    ))}
                  </select>
                </>
              )}
            </div>

            <div>
              <label className={fieldLabel}>Bio</label>
              <Textarea name="bio" defaultValue={member?.bio ?? ""} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={fieldLabel}>Email</label>
                <Input name="email" type="email" defaultValue={member?.email ?? ""} />
              </div>
              <TeamPhotoField defaultPhoto={member?.photo ?? ""} />
            </div>
          </div>
        </Panel>

        <Panel padding="md">
          <div className="space-y-6">
            <h2 className={sectionTitle}>Status & links</h2>

            <div className="flex items-end gap-2 pb-2">
              <input
                type="checkbox"
                name="isActive"
                value="true"
                defaultChecked={member?.isActive ?? true}
                id="isActive"
                className="cursor-pointer rounded border-[var(--dash-border)] text-ieee-blue focus:ring-ieee-cyan"
              />
              <label htmlFor="isActive" className="cursor-pointer text-sm text-ieee-navy">
                Active on public site
              </label>
            </div>

            <div className="space-y-4">
              <div>
                <label className={fieldLabel}>LinkedIn</label>
                <Input name="linkedin" placeholder="LinkedIn URL" defaultValue={member?.linkedin ?? ""} />
              </div>
              <div>
                <label className={fieldLabel}>GitHub</label>
                <Input name="github" placeholder="GitHub URL" defaultValue={member?.github ?? ""} />
              </div>
              <div>
                <label className={fieldLabel}>Twitter</label>
                <Input name="twitter" placeholder="Twitter URL" defaultValue={member?.twitter ?? ""} />
              </div>
            </div>
          </div>
        </Panel>

        <div className="flex items-center justify-end gap-3">
          <Button href="/dashboard/team" variant="outline">
            Cancel
          </Button>
          <Button type="submit" disabled={bodies.length === 0}>
            Save
          </Button>
        </div>
      </form>

      {!isNew && (
        <Panel padding="md">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className={sectionTitle}>Danger zone</h2>
              <p className="mt-1 text-sm text-slate-500">Permanently remove this team member.</p>
            </div>
            <DashboardActionButton
              action={deleteTeamMember.bind(null, member!.id)}
              successTitle="Team member removed"
              successMessage={`${member!.name} has been removed from the team.`}
              errorMessage="The team member could not be removed. Refresh and try again."
              confirmationMessage={`Remove ${member!.name} from the team?`}
              successHref="/dashboard/team"
              size="md"
              variant="danger"
            >
              Delete
            </DashboardActionButton>
          </div>
        </Panel>
      )}
    </div>
  );
}
