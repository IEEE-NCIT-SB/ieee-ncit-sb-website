import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { canAccessDashboard, canManageRoles } from "@/lib/rbac";
import { redirect } from "next/navigation";
import { asc, ilike, or } from "drizzle-orm";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Members</h1>
        <div className="flex items-center gap-3">
          <form className="flex items-center gap-2">
            <input
              type="search"
              name="q"
              defaultValue={q || ""}
              placeholder="Search members..."
              className="block w-64 rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-gray-400 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
            <Button type="submit" size="sm">Search</Button>
            {q && (
              <a href="/dashboard/members">
                <Button type="button" variant="ghost" size="sm">Clear</Button>
              </a>
            )}
          </form>
        </div>
      </div>

      <Card padding="none">
        <CardContent>
          {allMembers.length === 0 ? (
            <div className="p-6 text-center">
              <p className="text-gray-500">
                {q ? "No members match your search." : "No members found."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="px-6 py-3 font-medium text-gray-600">Name</th>
                    <th className="px-6 py-3 font-medium text-gray-600">Email</th>
                    <th className="px-6 py-3 font-medium text-gray-600">Role</th>
                    <th className="px-6 py-3 font-medium text-gray-600">Batch</th>
                    <th className="px-6 py-3 font-medium text-gray-600">Branch</th>
                    {isAdmin && <th className="px-6 py-3 font-medium text-gray-600">Change Role</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {allMembers.map((member) => (
                    <tr key={member.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {member.image && (
                            <img
                              src={member.image}
                              alt=""
                              className="h-8 w-8 rounded-full object-cover"
                            />
                          )}
                          <span className="font-medium text-gray-900">{member.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{member.email}</td>
                      <td className="px-6 py-4">
                        <Badge
                          variant={
                            member.role === "admin" ? "error" :
                            member.role === "officer" ? "info" : "default"
                          }
                        >
                          {member.role}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{member.batch || "—"}</td>
                      <td className="px-6 py-4 text-gray-600">{member.branch || "—"}</td>
                      {isAdmin && (
                        <td className="px-6 py-4">
                          <form action={updateMemberRole} className="flex items-center gap-2">
                            <input type="hidden" name="userId" value={member.id} />
                            <select
                              name="role"
                              defaultValue={member.role}
                              className="rounded-lg border border-gray-300 px-2 py-1 text-xs shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                            >
                              <option value="member">Member</option>
                              <option value="officer">Officer</option>
                              <option value="admin">Admin</option>
                            </select>
                            <Button type="submit" size="sm" variant="outline">Save</Button>
                          </form>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
