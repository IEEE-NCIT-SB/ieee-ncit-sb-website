import Link from "next/link";
import { db } from "@/lib/db";
import { pages } from "@/lib/db/schema";
import { desc } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DashboardActionButton, PageHeader, Panel, DataTable, EmptyState } from "@/components/dashboard";
import { deletePage } from "@/lib/actions/pages";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function DashboardPagesPage() {
  const rows = await db.select().from(pages).orderBy(desc(pages.updatedAt));

  return (
    <div className="space-y-6">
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
                      className="capitalize"
                    >
                      {page.status}
                    </Badge>
                  </td>
                  <td className="whitespace-nowrap">{formatDate(page.updatedAt)}</td>
                  <td className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button href={`/dashboard/pages/${page.id}`} variant="outline" size="sm">
                        Edit
                      </Button>
                      <DashboardActionButton
                        action={deletePage.bind(null, page.id)}
                        successTitle="Page deleted"
                        successMessage={`“${page.title}” has been removed.`}
                        errorMessage="The page could not be deleted. Refresh the page and try again."
                        confirmationMessage={`Delete “${page.title}”? This cannot be undone.`}
                        variant="danger"
                      >
                        Delete
                      </DashboardActionButton>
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
