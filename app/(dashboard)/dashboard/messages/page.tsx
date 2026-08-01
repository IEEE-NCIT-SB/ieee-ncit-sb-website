import { listMessages, markMessageRead, archiveMessage } from "@/lib/actions/messages";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  const messages = await listMessages(false);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ieee-navy">Messages</h1>
          <p className="text-sm text-slate-500">Contact form inbox</p>
        </div>
        <Link href="/dashboard" className="text-sm text-ieee-blue hover:underline">
          Back to dashboard
        </Link>
      </div>

      <div className="space-y-3">
        {messages.length === 0 ? (
          <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-400">
            No messages yet.
          </p>
        ) : (
          messages.map((msg) => (
            <article key={msg.id} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-semibold text-slate-900">{msg.subject}</h2>
                    <Badge variant={msg.read ? "default" : "warning"}>{msg.read ? "Read" : "New"}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    From {msg.name} &lt;{msg.email}&gt; · {msg.createdAt.toLocaleString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  {!msg.read && (
                    <form
                      action={async () => {
                        "use server";
                        await markMessageRead(msg.id);
                      }}
                    >
                      <Button type="submit" size="sm" variant="outline">Mark read</Button>
                    </form>
                  )}
                  <form
                    action={async () => {
                      "use server";
                      await archiveMessage(msg.id);
                    }}
                  >
                    <Button type="submit" size="sm" variant="ghost">Archive</Button>
                  </form>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm text-slate-700">{msg.message}</p>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
