import { listMessages, markMessageRead, archiveMessage } from "@/lib/actions/messages";
import { Badge } from "@/components/ui/badge";
import { DashboardActionButton, PageHeader, Panel, EmptyState } from "@/components/dashboard";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/lib/format";
import { Inbox } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  const messages = await listMessages(false);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Messages"
        description="Inbox for contact form submissions from the public site."
      />

      {messages.length === 0 ? (
        <Panel>
          <EmptyState
            icon={Inbox}
            title="No messages yet"
            description="Contact form submissions will appear here."
          />
        </Panel>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => (
            <Panel
              key={msg.id}
              padding="md"
              className={cn(
                "transition-colors duration-150",
                !msg.read && "border-l-4 border-l-ieee-cyan bg-brand-50/50",
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      className={cn(
                        "font-display text-base text-ieee-navy",
                        msg.read ? "font-semibold" : "font-bold",
                      )}
                    >
                      {msg.subject}
                    </h2>
                    <Badge variant={msg.read ? "default" : "warning"}>
                      {msg.read ? "Read" : "New"}
                    </Badge>
                  </div>
                  <p className="text-xs text-site-muted">
                    <span className="font-medium text-site-muted">{msg.name}</span>
                    {" · "}
                    <a
                      href={`mailto:${msg.email}`}
                      className="cursor-pointer text-ieee-blue hover:underline"
                    >
                      {msg.email}
                    </a>
                    {" · "}
                    {formatDateTime(msg.createdAt)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  {!msg.read ? (
                    <DashboardActionButton
                      action={markMessageRead.bind(null, msg.id)}
                      successTitle="Message marked as read"
                      successMessage="The inbox has been updated."
                      errorMessage="The message could not be updated. Refresh and try again."
                      size="sm"
                      variant="outline"
                    >
                      Mark read
                    </DashboardActionButton>
                  ) : null}
                  <DashboardActionButton
                    action={archiveMessage.bind(null, msg.id)}
                    successTitle="Message archived"
                    successMessage="The message has been moved out of the inbox."
                    errorMessage="The message could not be archived. Refresh and try again."
                    confirmationMessage="Archive this message?"
                    size="sm"
                    variant="ghost"
                  >
                    Archive
                  </DashboardActionButton>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap border-t border-dash-border pt-3 text-sm leading-relaxed text-site-ink">
                {msg.message}
              </p>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}
