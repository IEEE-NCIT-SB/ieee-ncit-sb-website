import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { siteSettings } from "@/lib/db/schema";
import { canManageRoles } from "@/lib/rbac";
import { redirect } from "next/navigation";
import { asc } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateSetting, deleteSetting } from "@/lib/actions/settings";
import { PageHeader, Panel, EmptyState } from "@/components/dashboard";

const fieldLabel = "mb-1.5 block text-sm font-medium text-ieee-navy";
const fieldControl =
  "block w-full cursor-pointer rounded-lg border border-[var(--dash-border)] bg-white px-3 py-2 text-sm shadow-sm transition-colors focus:cursor-text focus:border-ieee-cyan focus:outline-none focus:ring-1 focus:ring-ieee-cyan";
const sectionTitle = "font-display text-base font-semibold text-ieee-navy";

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
        <div className="space-y-5">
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
                  <form action={updateSetting} className="flex min-w-0 flex-1 flex-wrap items-end gap-3">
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
                    <Button type="submit" size="sm">
                      Save
                    </Button>
                  </form>
                  <form action={deleteSetting.bind(null, setting.id)}>
                    <Button type="submit" variant="danger" size="sm">
                      Delete
                    </Button>
                  </form>
                </div>
              ))}
            </div>
          )}
        </div>
      </Panel>

      <Panel padding="md">
        <div className="space-y-5">
          <div>
            <h2 className={sectionTitle}>Add new setting</h2>
            <p className="mt-1 text-sm text-slate-500">Create a new key-value pair.</p>
          </div>
          <form action={updateSetting} className="flex flex-wrap items-end gap-3">
            <div className="min-w-[140px] flex-1">
              <Input name="key" label="Key" placeholder="setting_key" required />
            </div>
            <div className="min-w-[140px] flex-1">
              <Input name="value" label="Value" placeholder="Setting value" />
            </div>
            <Button type="submit" size="sm">
              Add
            </Button>
          </form>
        </div>
      </Panel>
    </div>
  );
}
