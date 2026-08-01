import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { canAccessDashboard, canManageRoles } from "@/lib/rbac";
import { redirect } from "next/navigation";
import { asc, ilike, or } from "drizzle-orm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader, Panel, DataTable, EmptyState } from "@/components/dashboard";
import { updateMemberRole } from "@/lib/actions/members";

export default async function MembersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const session = await auth();
  if (!session?.user || !canAccessDashboard(session.user.role as "member" | "officer" | "admin" | undefined)) {
    redirect("/login");
  }

  const { q } = await searchParams;
  const isAdmin = canManageRoles(session.user.role as "member" | "officer" | "admin" | undefined);

  const allMembers = await db.query.users.findMany({
    where: q
      ? or(
          ilike(users.name, `%${q}%`),
          ilike(users.email, `%${q}%`),
          ilike(users.branch || "", `%${q}%`),
        )
      : undefined,
    orderBy: [asc(users.name)],
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Members"
        description="Browse branch members and manage roles when you have admin access."
        actions={
          <form className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              name="q"
              defaultValue={q || ""}
              placeholder="Search members..."
              className="block w-56 cursor-pointer rounded-lg border border-[var(--dash-border)] bg-white px-3 py-2 text-sm text-ieee-navy shadow-sm transition-colors placeholder:text-slate-400 focus:cursor-text focus:border-ieee-cyan focus:outline-none focus:ring-1 focus:ring-ieee-cyan sm:w-64"
            />
            <Button type="submit" size="sm">Search</Button>
            {q ? (
              <Button href="/dashboard/members" variant="ghost" size="sm">
                Clear
              </Button>
            ) : null}
          </form>
        }
      />

      <Panel>
        {allMembers.length === 0 ? (
          <EmptyState
            title={q ? "No members match your search" : "No members found"}
            description={q ? "Try a different name, email, or branch." : undefined}
          />
        ) : (
          <DataTable>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Batch</th>
                <th>Branch</th>
                {isAdmin ? <th className="text-right">Change Role</th> : null}
              </tr>
            </thead>
            <tbody>
              {allMembers.map((member) => (
                <tr key={member.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      {member.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={member.image}
                          alt=""
                          className="h-8 w-8 rounded-full object-cover"
                        />
                      ) : null}
                      <span className="font-medium text-ieee-navy">{member.name}</span>
                    </div>
                  </td>
                  <td>{member.email}</td>
                  <td>
                    <Badge
                      variant={
                        member.role === "admin" ? "error" :
                        member.role === "officer" ? "info" : "default"
                      }
                    >
                      {member.role}
                    </Badge>
                  </td>
                  <td>{member.batch || "—"}</td>
                  <td>{member.branch || "—"}</td>
                  {isAdmin ? (
                    <td className="text-right">
                      <form action={updateMemberRole} className="flex items-center justify-end gap-2">
                        <input type="hidden" name="userId" value={member.id} />
                        <select
                          name="role"
                          defaultValue={member.role}
                          className="cursor-pointer rounded-lg border border-[var(--dash-border)] px-2 py-1 text-xs text-ieee-navy shadow-sm focus:border-ieee-cyan focus:outline-none focus:ring-1 focus:ring-ieee-cyan"
                        >
                          <option value="member">Member</option>
                          <option value="officer">Officer</option>
                          <option value="admin">Admin</option>
                        </select>
                        <Button type="submit" size="sm" variant="outline">Save</Button>
                      </form>
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </Panel>
    </div>
  );
}
