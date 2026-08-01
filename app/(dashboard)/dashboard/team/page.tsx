import Link from "next/link";
import { db } from "@/lib/db";
import { teamMembers } from "@/lib/db/schema";
import { asc } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader, Panel, DataTable, EmptyState } from "@/components/dashboard";
import { deleteTeamMember } from "@/lib/actions/team";

export const dynamic = "force-dynamic";

export default async function DashboardTeamPage() {
  const rows = await db.select().from(teamMembers).orderBy(asc(teamMembers.displayOrder));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Team"
        description="Manage executive committee members shown on the public site."
        actions={<Button href="/dashboard/team/new">Add Member</Button>}
      />

      <Panel>
        {rows.length === 0 ? (
          <EmptyState
            title="No team members yet"
            description="Add executive committee members to show on the public site."
            action={<Button href="/dashboard/team/new">Add Member</Button>}
          />
        ) : (
          <DataTable>
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th>Year</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m.id}>
                  <td>
                    <Link
                      href={`/dashboard/team/${m.id}`}
                      className="cursor-pointer text-ieee-blue hover:underline"
                    >
                      {m.name}
                    </Link>
                  </td>
                  <td>{m.role}</td>
                  <td className="font-mono text-xs">{m.academicYear}</td>
                  <td>
                    <Badge variant={m.isActive ? "success" : "default"}>
                      {m.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button href={`/dashboard/team/${m.id}`} variant="outline" size="sm">
                        Edit
                      </Button>
                      <form action={deleteTeamMember.bind(null, m.id)}>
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
