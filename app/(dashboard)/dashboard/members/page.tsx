import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { canAccessDashboard, canManageRoles, type Role } from "@/lib/rbac";
import { redirect } from "next/navigation";
import { asc, desc, ilike, or, sql } from "drizzle-orm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DashboardActionButton,
  DashboardActionForm,
  DashboardSubmitButton,
  DataTable,
  EmptyState,
  PageHeader,
  Panel,
} from "@/components/dashboard";
import { setMemberActive, updateMemberRole } from "@/lib/actions/members";
import { ui } from "@/lib/design";
import { cn } from "@/lib/utils";
import { CreateMemberPanel, MemberPasswordResetButton } from "./member-admin-controls";
import { Users } from "lucide-react";

export default async function MembersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const session = await auth();
  if (!session?.user || !canAccessDashboard(session.user.role as Role | undefined)) {
    redirect("/login");
  }

  const { q } = await searchParams;
  const isAdmin = canManageRoles(session.user.role as Role | undefined);

  // Admins first, then officers, then members — clearer role separation in the list
  const allMembers = await db.query.users.findMany({
    where: q
      ? or(
          ilike(users.name, `%${q}%`),
          ilike(users.email, `%${q}%`),
          ilike(users.branch || "", `%${q}%`),
        )
      : undefined,
    orderBy: [
      desc(sql`CASE ${users.role} WHEN 'admin' THEN 2 WHEN 'officer' THEN 1 ELSE 0 END`),
      asc(users.name),
    ],
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Members"
        description="Browse branch accounts, provision new members, or issue temporary password resets."
        actions={
          <form className="flex flex-wrap items-center gap-2" role="search">
            <label htmlFor="member-search" className="sr-only">
              Search members by name, email, or branch
            </label>
            <input
              id="member-search"
              type="search"
              name="q"
              defaultValue={q || ""}
              placeholder="Search members…"
              autoComplete="off"
              spellCheck={false}
              className={`${ui.fieldControl} w-56 sm:w-64`}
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

      {isAdmin ? <CreateMemberPanel /> : null}

      <Panel>
        {allMembers.length === 0 ? (
          <EmptyState
            icon={Users}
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
                <th>Status</th>
                <th>Batch</th>
                <th>Branch</th>
                {isAdmin ? <th className="text-right">Manage Account</th> : null}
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
                      {member.role === "admin"
                        ? "Admin"
                        : member.role === "officer"
                          ? "Officer"
                          : "Member"}
                    </Badge>
                  </td>
                  <td>
                    <Badge variant={member.isActive ? "success" : "warning"}>
                      {member.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td>{member.batch || "—"}</td>
                  <td>{member.branch || "—"}</td>
                  {isAdmin ? (
                    <td className="text-right">
                      {member.id === session.user.id ? (
                        <span className="text-sm text-site-muted">You</span>
                      ) : (
                        <div className="flex flex-col items-end gap-2">
                          <div className="flex flex-wrap items-center justify-end gap-2">
                            <DashboardActionForm
                              action={updateMemberRole}
                              successTitle="Member role updated"
                              successMessage={`${member.name ?? "The member"}’s access has been updated.`}
                              errorMessage="The member’s role could not be changed. Refresh and try again."
                              className="flex items-center gap-2"
                            >
                              <input type="hidden" name="userId" value={member.id} />
                              <select
                                name="role"
                                defaultValue={member.role}
                                className={cn(ui.selectControl, "max-w-[9rem] py-1.5 text-sm")}
                              >
                                <option value="member">Member</option>
                                <option value="officer">Officer</option>
                                <option value="admin">Admin</option>
                              </select>
                              <DashboardSubmitButton size="sm" variant="outline" pendingLabel="Saving…">
                                Save
                              </DashboardSubmitButton>
                            </DashboardActionForm>
                            <DashboardActionButton
                              action={setMemberActive.bind(null, member.id, !member.isActive)}
                              successTitle={member.isActive ? "Account deactivated" : "Account reactivated"}
                              successMessage={`${member.name || member.email} is now ${member.isActive ? "inactive" : "active"}.`}
                              errorMessage="Could not update account status. Refresh and try again."
                              variant={member.isActive ? "danger" : "outline"}
                              pendingLabel="Updating…"
                            >
                              {member.isActive ? "Deactivate" : "Activate"}
                            </DashboardActionButton>
                          </div>
                          <MemberPasswordResetButton
                            userId={member.id}
                            memberName={member.name || member.email}
                          />
                        </div>
                      )}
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
