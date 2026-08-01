import Link from "next/link";
import { db } from "@/lib/db";
import { pages } from "@/lib/db/schema";
import { desc } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader, Panel, DataTable, EmptyState } from "@/components/dashboard";
import { deletePage } from "@/lib/actions/pages";

export const dynamic = "force-dynamic";

export default async function DashboardPagesPage() {
  const rows = await db.select().from(pages).orderBy(desc(pages.updatedAt));

  return (
    <div className="space-y-5">
      <PageHeader
        title="Pages"
        description="Manage static CMS pages published on the site."
        actions={<Button href="/dashboard/pages/new">New Page</Button>}
      />

      <Panel>
        {rows.length === 0 ? (
          <EmptyState
            title="No pages yet"
            description="Create a CMS page to publish content."
            action={<Button href="/dashboard/pages/new">New Page</Button>}
          />
        ) : (
          <DataTable>
            <thead>
              <tr>
                <th>Title</th>
                <th>Slug</th>
                <th>Status</th>
                <th>Updated</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((page) => (
                <tr key={page.id}>
                  <td>
                    <Link
                      href={`/dashboard/pages/${page.id}`}
                      className="cursor-pointer text-ieee-blue hover:underline"
                    >
                      {page.title}
                    </Link>
                  </td>
                  <td className="font-mono text-xs">/p/{page.slug}</td>
                  <td>
                    <Badge
                      variant={
                        page.status === "published" ? "success" :
                        page.status === "draft" ? "warning" : "default"
                      }
                    >
                      {page.status}
                    </Badge>
                  </td>
                  <td>{page.updatedAt.toLocaleDateString()}</td>
                  <td className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button href={`/dashboard/pages/${page.id}`} variant="outline" size="sm">
                        Edit
                      </Button>
                      <form action={deletePage.bind(null, page.id)}>
                        <Button variant="danger" size="sm" type="submit">Delete</Button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </Panel>
    </div>
  );
}
