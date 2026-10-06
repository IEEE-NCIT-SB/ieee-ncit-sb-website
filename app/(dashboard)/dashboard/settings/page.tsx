import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { siteSettings } from "@/lib/db/schema";
import { canManageRoles } from "@/lib/rbac";
import { redirect } from "next/navigation";
import { asc } from "drizzle-orm";
import { Input } from "@/components/ui/input";
import { updateSetting, deleteSetting } from "@/lib/actions/settings";
import { DashboardActionButton, DashboardActionForm, DashboardSubmitButton, PageHeader, Panel, EmptyState } from "@/components/dashboard";
import { ui } from "@/lib/design";

const { fieldLabel, fieldControl, sectionTitle } = ui;

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user || !canManageRoles(session.user.role as "member" | "officer" | "admin" | undefined)) {
    redirect("/dashboard");
  }

  const allSettings = await db.query.siteSettings.findMany({
    orderBy: [asc(siteSettings.key)],
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Site Settings"
        description="Key-value configuration used across the public site and admin."
      />

      <Panel padding="md">
        <div className="space-y-6">
          <h2 className={sectionTitle}>All settings</h2>

          {allSettings.length === 0 ? (
            <EmptyState
              title="No settings yet"
              description="Add your first key-value pair below."
            />
          ) : (
            <div className="divide-y divide-[var(--dash-border)]">
              {allSettings.map((setting) => (
                <div
                  key={setting.id}
                  className="flex flex-wrap items-end gap-3 py-4 first:pt-0 last:pb-0"
                >
                  <DashboardActionForm
                    action={updateSetting}
                    successTitle="Setting saved"
                    successMessage={`“${setting.key}” was updated.`}
                    errorMessage="The setting could not be saved. Your changes are still here; try again."
                    className="flex min-w-0 flex-1 flex-wrap items-end gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <label className={fieldLabel}>{setting.key}</label>
                      <input type="hidden" name="key" value={setting.key} />
                      <input
                        type="text"
                        name="value"
                        defaultValue={setting.value || ""}
                        className={fieldControl}
                      />
                    </div>
                    <DashboardSubmitButton size="sm" pendingLabel="Saving…">
                      Save
                    </DashboardSubmitButton>
                  </DashboardActionForm>
                  <DashboardActionButton
                    action={deleteSetting.bind(null, setting.id)}
                    successTitle="Setting deleted"
                    successMessage={`“${setting.key}” has been removed.`}
                    errorMessage="The setting could not be deleted. Refresh and try again."
                    confirmationMessage={`Delete the “${setting.key}” setting?`}
                    variant="danger"
                  >
                    Delete
                  </DashboardActionButton>
                </div>
              ))}
            </div>
          )}
        </div>
      </Panel>

      <Panel padding="md">
        <div className="space-y-6">
          <div>
            <h2 className={sectionTitle}>Add new setting</h2>
            <p className="mt-1 text-sm text-slate-500">Create a new key-value pair.</p>
          </div>
          <DashboardActionForm
            action={updateSetting}
            successTitle="Setting added"
            successMessage="The setting is ready to use across the site."
            errorMessage="The setting could not be added. Check the key and try again."
            className="flex flex-wrap items-end gap-3"
          >
            <div className="min-w-[140px] flex-1">
              <Input name="key" label="Key" placeholder="setting_key" required />
            </div>
            <div className="min-w-[140px] flex-1">
              <Input name="value" label="Value" placeholder="Setting value" />
            </div>
            <DashboardSubmitButton size="sm" pendingLabel="Adding…">
              Add
            </DashboardSubmitButton>
          </DashboardActionForm>
        </div>
      </Panel>
    </div>
  );
}
