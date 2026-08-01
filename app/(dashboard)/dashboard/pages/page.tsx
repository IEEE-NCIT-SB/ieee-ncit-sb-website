import Link from "next/link";
import { db } from "@/lib/db";
import { pages } from "@/lib/db/schema";
import { desc } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function DashboardPagesPage() {
  const rows = await db.select().from(pages).orderBy(desc(pages.updatedAt));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ieee-navy">Pages</h1>
          <p className="text-sm text-slate-500">Manage CMS pages</p>
        </div>
        <Link href="/dashboard/pages/new">
          <Button>New Page</Button>
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Updated</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                  No pages yet.
                </td>
              </tr>
            ) : (
              rows.map((page) => (
                <tr key={page.id} className="border-b last:border-0">
                  <td className="px-4 py-3 font-medium">{page.title}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">/p/{page.slug}</td>
                  <td className="px-4 py-3">
                    <Badge variant={page.status === "published" ? "success" : "default"}>{page.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {page.updatedAt.toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/dashboard/pages/${page.id}`} className="text-ieee-blue hover:underline">
                      Edit
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
