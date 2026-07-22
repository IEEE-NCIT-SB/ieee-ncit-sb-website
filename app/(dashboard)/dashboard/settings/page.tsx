import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { siteSettings } from "@/lib/db/schema";
import { canManageRoles } from "@/lib/rbac";
import { redirect } from "next/navigation";
import { asc } from "drizzle-orm";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateSetting, deleteSetting } from "@/lib/actions/settings";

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
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Site Settings</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {allSettings.length === 0 ? (
            <p className="text-sm text-gray-500">No settings configured yet. Add your first setting below.</p>
          ) : (
            <div className="space-y-3">
              {allSettings.map((setting) => (
                <div key={setting.id} className="flex items-end gap-3 rounded-lg border p-4">
                  <form action={updateSetting} className="flex flex-1 items-end gap-3">
                    <div className="min-w-0 flex-1">
                      <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide">
                        {setting.key}
                      </label>
                      <input type="hidden" name="key" value={setting.key} />
                      <input
                        type="text"
                        name="value"
                        defaultValue={setting.value || ""}
                        className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm transition-colors focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                      />
                    </div>
                    <Button type="submit" size="sm">Save</Button>
                  </form>
                  <form action={deleteSetting.bind(null, setting.id)}>
                    <Button type="submit" variant="danger" size="sm">Delete</Button>
                  </form>
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-gray-200 pt-4">
            <h4 className="mb-3 text-sm font-medium text-gray-700">Add New Setting</h4>
            <form action={updateSetting} className="flex items-end gap-3">
              <div className="flex-1">
                <Input
                  name="key"
                  label="Key"
                  placeholder="setting_key"
                  required
                />
              </div>
              <div className="flex-1">
                <Input
                  name="value"
                  label="Value"
                  placeholder="Setting value"
                />
              </div>
              <Button type="submit" size="sm">Add</Button>
            </form>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
