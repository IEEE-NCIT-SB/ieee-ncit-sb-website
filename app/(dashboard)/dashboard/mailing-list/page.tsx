import { redirect } from "next/navigation";
import { MailPlus } from "lucide-react";
import { auth } from "@/lib/auth";
import { canAccessDashboard, type Role } from "@/lib/rbac";
import {
  listMailingListSubscribers,
  removeMailingListSubscriber,
} from "@/lib/actions/mailing-list";
import { formatDate } from "@/lib/format";
import { ui } from "@/lib/design";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DashboardActionButton,
  DataTable,
  EmptyState,
  PageHeader,
  Panel,
  StatCard,
} from "@/components/dashboard";
import { MailingListExportButton } from "./export-button";

export default async function MailingListPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const session = await auth();
  if (!session?.user || !canAccessDashboard(session.user.role as Role | undefined)) {
    redirect("/login");
  }

  const { q } = await searchParams;
  const subscribers = await listMailingListSubscribers(q);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mailing List"
        description="Collected subscriber contacts from the public website. Export as CSV when sending external announcements."
        actions={<MailingListExportButton disabled={subscribers.length === 0} />}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label={q ? "Matching contacts" : "Total subscribers"} value={subscribers.length} icon={MailPlus} />
      </div>

      <Panel>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <form className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              name="q"
              defaultValue={q || ""}
              placeholder="Search email, name, or source..."
              className={ui.fieldControl}
              style={{ maxWidth: "20rem" }}
            />
            <Button type="submit" size="sm">
              Search
            </Button>
            {q ? (
              <Button href="/dashboard/mailing-list" variant="ghost" size="sm">
                Clear
              </Button>
            ) : null}
          </form>
        </div>

        {subscribers.length === 0 ? (
          <EmptyState
            title={q ? "No matching subscribers" : "No subscribers yet"}
            description={
              q
                ? "Try a different email address, name, or source."
                : "Visitors who submit the mailing list form in the footer will appear here."
            }
          />
        ) : (
          <DataTable>
            <thead>
              <tr>
                <th>Email</th>
                <th>Name</th>
                <th>Source</th>
                <th>Subscribed</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {subscribers.map((subscriber) => (
                <tr key={subscriber.id}>
                  <td className="font-medium text-ieee-navy">{subscriber.email}</td>
                  <td>{subscriber.name || "—"}</td>
                  <td>
                    <Badge variant="info">{subscriber.source}</Badge>
                  </td>
                  <td className="whitespace-nowrap">{formatDate(subscriber.createdAt)}</td>
                  <td className="text-right">
                    <DashboardActionButton
                      action={removeMailingListSubscriber.bind(null, subscriber.id)}
                      successTitle="Subscriber removed"
                      successMessage={`${subscriber.email} has been removed from the mailing list.`}
                      errorMessage="Could not remove subscriber. Refresh and try again."
                      confirmationMessage={`Remove ${subscriber.email} from the mailing list?`}
                      variant="danger"
                    >
                      Remove
                    </DashboardActionButton>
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
