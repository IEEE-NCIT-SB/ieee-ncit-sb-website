import { getMenusWithItems, saveMenuItem, deleteMenuItem } from "@/lib/actions/menus";
import { Input } from "@/components/ui/input";
import { DashboardActionButton, DashboardActionForm, DashboardSubmitButton, PageHeader, Panel, EmptyState } from "@/components/dashboard";
import { ui } from "@/lib/design";

export const dynamic = "force-dynamic";

const { sectionTitle } = ui;

export default async function MenusPage() {
  const menus = await getMenusWithItems();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Menus"
        description="Edit primary and footer navigation links."
      />

      {menus.length === 0 ? (
        <Panel>
          <EmptyState
            title="No menus configured"
            description="Menus will appear here once they are seeded for the site."
          />
        </Panel>
      ) : (
        menus.map((menu) => (
          <Panel key={menu.id} padding="md">
            <div className="space-y-6">
              <div>
                <h2 className={`${sectionTitle} capitalize`}>
                  {menu.location} — {menu.name}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Add, reorder, or remove links for this menu.
                </p>
              </div>

              {menu.items.length === 0 ? (
                <EmptyState title="No items yet" description="Add a label and path below." />
              ) : (
                <ul className="divide-y divide-[var(--dash-border)]">
                  {menu.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <span className="font-medium text-ieee-navy">{item.label}</span>
                        <span className="ml-2 font-mono text-xs text-slate-500">{item.href}</span>
                      </div>
                      <DashboardActionButton
                        action={deleteMenuItem.bind(null, item.id)}
                        successTitle="Menu item removed"
                        successMessage={`“${item.label}” has been removed from ${menu.name}.`}
                        errorMessage="The menu item could not be removed. Refresh and try again."
                        confirmationMessage={`Remove “${item.label}” from ${menu.name}?`}
                        variant="ghost"
                        size="sm"
                      >
                        Remove
                      </DashboardActionButton>
                    </li>
                  ))}
                </ul>
              )}

              <DashboardActionForm
                action={saveMenuItem}
                successTitle="Menu item saved"
                successMessage="The navigation menu has been updated."
                errorMessage="The menu item could not be saved. Check the label and path, then try again."
                className="grid gap-3 sm:grid-cols-4"
              >
                <input type="hidden" name="menuId" value={menu.id} />
                <Input name="label" placeholder="Label" required />
                <Input name="href" placeholder="/path" required />
                <Input name="displayOrder" type="number" defaultValue={menu.items.length} />
                <DashboardSubmitButton pendingLabel="Adding…">Add Item</DashboardSubmitButton>
              </DashboardActionForm>
            </div>
          </Panel>
        ))
      )}
    </div>
  );
}
