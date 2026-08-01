import { notFound } from "next/navigation";
import { getTeamMember, saveTeamMember, deleteTeamMember } from "@/lib/actions/team";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader, Panel } from "@/components/dashboard";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

const fieldLabel = "mb-1.5 block text-sm font-medium text-ieee-navy";
const sectionTitle = "font-display text-base font-semibold text-ieee-navy";

export default async function EditTeamMemberPage({ params }: Props) {
  const { id } = await params;
  const isNew = id === "new";
  const member = isNew ? null : await getTeamMember(Number(id));
  if (!isNew && !member) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title={isNew ? "Add Team Member" : "Edit Team Member"}
        description="Officer profile shown on the public team page."
        actions={
          <Button href="/dashboard/team" variant="outline">
            Back
          </Button>
        }
      />

      <form action={saveTeamMember} className="space-y-6">
        {!isNew && <input type="hidden" name="id" value={member!.id} />}

        <Panel padding="md">
          <div className="space-y-5">
            <h2 className={sectionTitle}>Profile</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={fieldLabel}>Name</label>
                <Input name="name" defaultValue={member?.name ?? ""} required />
              </div>
              <div>
                <label className={fieldLabel}>Role</label>
                <Input name="role" defaultValue={member?.role ?? ""} required />
              </div>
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
              <div>
                <label className={fieldLabel}>Photo URL</label>
                <Input name="photo" defaultValue={member?.photo ?? ""} />
              </div>
            </div>
          </div>
        </Panel>

        <Panel padding="md">
          <div className="space-y-5">
            <h2 className={sectionTitle}>Display & links</h2>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className={fieldLabel}>Academic year</label>
                <Input
                  name="academicYear"
                  defaultValue={member?.academicYear ?? "2025-2026"}
                  required
                />
              </div>
              <div>
                <label className={fieldLabel}>Display order</label>
                <Input
                  name="displayOrder"
                  type="number"
                  defaultValue={member?.displayOrder ?? 0}
                />
              </div>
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
                  Active
                </label>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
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
          <Button type="submit">Save</Button>
        </div>
      </form>

      {!isNew && (
        <Panel padding="md">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className={sectionTitle}>Danger zone</h2>
              <p className="mt-1 text-sm text-slate-500">Permanently remove this team member.</p>
            </div>
            <form
              action={async () => {
                "use server";
                await deleteTeamMember(member!.id);
              }}
            >
              <Button type="submit" variant="danger">
                Delete
              </Button>
            </form>
          </div>
        </Panel>
      )}
    </div>
  );
}
