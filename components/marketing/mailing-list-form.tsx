"use client";

import { useActionState, useEffect, useRef } from "react";
import { CheckCircle2, MailPlus, ShieldAlert } from "lucide-react";
import { subscribeToMailingList, type MailingListState } from "@/lib/actions/mailing-list";
import { Button } from "@/components/ui/button";

const initial: MailingListState = { success: false, message: "" };

export function MailingListForm({
  source = "footer",
  branchName = "IEEE NCIT",
}: {
  source?: string;
  branchName?: string;
}) {
  const [state, formAction, pending] = useActionState(subscribeToMailingList, initial);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state.success]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-site-brand">
            <MailPlus className="h-4 w-4" aria-hidden="true" />
            <span>Branch Mailing List</span>
          </div>
          <h2 className="mt-1 font-display text-xl font-bold text-ieee-navy sm:text-2xl">
            Stay updated on {branchName} events and announcements
          </h2>
          <p className="mt-1 text-base text-site-muted">
            Leave your email to be included in future workshop, seminar, and recruitment announcements.
          </p>
        </div>

        <div className="w-full max-w-xl">
          <form ref={formRef} action={formAction} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <input type="hidden" name="source" value={source} />
            <div className="min-w-0 flex-1">
              <label htmlFor="mailing-list-name" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-site-muted">
                Name (optional)
              </label>
              <input
                id="mailing-list-name"
                type="text"
                name="name"
                maxLength={100}
                placeholder="Your name"
                className="h-11 w-full rounded-lg border border-site-line bg-white px-3 text-base text-site-ink placeholder:text-site-muted focus:border-ieee-blue focus:outline-none focus:ring-2 focus:ring-ieee-cyan/40"
              />
            </div>
            <div className="min-w-0 flex-[1.4]">
              <label htmlFor="mailing-list-email" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-site-muted">
                Email address
              </label>
              <input
                id="mailing-list-email"
                type="email"
                name="email"
                required
                maxLength={320}
                placeholder="you@ncit.edu.np"
                className="h-11 w-full rounded-lg border border-site-line bg-white px-3 text-base text-site-ink placeholder:text-site-muted focus:border-ieee-blue focus:outline-none focus:ring-2 focus:ring-ieee-cyan/40"
              />
            </div>
            <Button
              type="submit"
              variant="primary"
              loading={pending}
              loadingLabel="Saving…"
              className="h-11 shrink-0"
            >
              Join mailing list
            </Button>
          </form>

          {state.message ? (
            <div
              role={state.success ? "status" : "alert"}
              aria-live="polite"
              className={
                state.success
                  ? "mt-3 flex items-start gap-2 rounded-lg border border-status-success-line bg-status-success-tint px-3.5 py-2.5 text-sm text-status-success-strong"
                  : "mt-3 flex items-start gap-2 rounded-lg border border-status-danger-line bg-status-danger-tint px-3.5 py-2.5 text-sm text-status-danger-strong"
              }
            >
              {state.success ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{state.message}</span>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
