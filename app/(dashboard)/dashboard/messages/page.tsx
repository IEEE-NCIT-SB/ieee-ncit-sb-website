import { listMessages, markMessageRead, archiveMessage } from "@/lib/actions/messages";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader, Panel, EmptyState } from "@/components/dashboard";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/lib/format";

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
                  <p className="text-xs text-slate-500">
                    <span className="font-medium text-slate-600">{msg.name}</span>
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
                    <form
                      action={async () => {
                        "use server";
                        await markMessageRead(msg.id);
                      }}
                    >
                      <Button type="submit" size="sm" variant="outline">
                        Mark read
                      </Button>
                    </form>
                  ) : null}
                  <form
                    action={async () => {
                      "use server";
                      await archiveMessage(msg.id);
                    }}
                  >
                    <Button type="submit" size="sm" variant="ghost">
                      Archive
                    </Button>
                  </form>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap border-t border-[var(--dash-border)] pt-3 text-sm leading-relaxed text-slate-700">
                {msg.message}
              </p>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}
