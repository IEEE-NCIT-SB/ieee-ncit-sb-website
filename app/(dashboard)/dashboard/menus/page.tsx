import { getMenusWithItems, saveMenuItem, deleteMenuItem } from "@/lib/actions/menus";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const dynamic = "force-dynamic";

export default async function MenusPage() {
  const menus = await getMenusWithItems();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-ieee-navy">Menus</h1>
        <p className="text-sm text-slate-500">Edit primary and footer navigation</p>
      </div>

      {menus.map((menu) => (
        <section key={menu.id} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold capitalize text-ieee-navy">
            {menu.location} — {menu.name}
          </h2>

          <ul className="divide-y rounded-lg border">
            {menu.items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
                <div>
                  <span className="font-medium">{item.label}</span>
                  <span className="ml-2 font-mono text-xs text-slate-400">{item.href}</span>
                </div>
                <form
                  action={async () => {
                    "use server";
                    await deleteMenuItem(item.id);
                  }}
                >
                  <Button type="submit" variant="ghost" size="sm">Remove</Button>
                </form>
              </li>
            ))}
            {menu.items.length === 0 && (
              <li className="px-4 py-6 text-center text-slate-400">No items yet</li>
            )}
          </ul>

          <form action={saveMenuItem} className="grid gap-3 sm:grid-cols-4">
            <input type="hidden" name="menuId" value={menu.id} />
            <Input name="label" placeholder="Label" required />
            <Input name="href" placeholder="/path" required />
            <Input name="displayOrder" type="number" defaultValue={menu.items.length} />
            <Button type="submit">Add Item</Button>
          </form>
        </section>
      ))}
    </div>
  );
}
