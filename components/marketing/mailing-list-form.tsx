"use client";

import { useActionState, useEffect, useRef } from "react";
import { ArrowRight, CheckCircle2, ShieldAlert } from "lucide-react";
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
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <h2 className="font-display text-2xl font-bold leading-tight text-ieee-navy sm:text-3xl">
            Stay updated on {branchName} events and announcements
          </h2>
          <p className="mt-2.5 text-base leading-relaxed text-site-muted">
            Leave your email to be included in future workshop, seminar, and recruitment announcements.
          </p>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-site-line bg-white p-5 shadow-xs sm:p-6">
            <form ref={formRef} action={formAction}>
              <input type="hidden" name="source" value={source} />
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-12">
                <div className="min-w-0 sm:col-span-5">
                  <label
                    htmlFor="mailing-list-name"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ieee-navy"
                  >
                    Name (optional)
                  </label>
                  <input
                    id="mailing-list-name"
                    type="text"
                    name="name"
                    maxLength={100}
                    autoComplete="name"
                    placeholder="Your name"
                    className="h-11 w-full rounded-lg border border-site-ink/25 bg-white px-3.5 text-base text-site-ink placeholder:text-site-muted transition-colors hover:border-site-ink/40 focus:border-ieee-blue focus:outline-none focus:ring-2 focus:ring-ieee-cyan/35"
                  />
                </div>
                <div className="min-w-0 sm:col-span-7">
                  <label
                    htmlFor="mailing-list-email"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ieee-navy"
                  >
                    Email address{" "}
                    <span className="text-status-danger" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <input
                    id="mailing-list-email"
                    type="email"
                    name="email"
                    required
                    maxLength={320}
                    autoComplete="email"
                    placeholder="you@ncit.edu.np"
                    className="h-11 w-full rounded-lg border border-site-ink/25 bg-white px-3.5 text-base text-site-ink placeholder:text-site-muted transition-colors hover:border-site-ink/40 focus:border-ieee-blue focus:outline-none focus:ring-2 focus:ring-ieee-cyan/35"
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="m-0 text-xs text-site-muted">
                  Announcements for workshops, seminars &amp; recruitment only.
                </p>
                <Button
                  type="submit"
                  variant="primary"
                  loading={pending}
                  loadingLabel="Saving…"
                  className="w-full shrink-0 sm:w-auto"
                >
                  <span>Join mailing list</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </form>

            {state.message ? (
              <div
                role={state.success ? "status" : "alert"}
                aria-live="polite"
                className={
                  state.success
                    ? "mt-4 flex items-start gap-2 rounded-lg border border-status-success-line bg-status-success-tint px-3.5 py-2.5 text-sm text-status-success-strong"
                    : "mt-4 flex items-start gap-2 rounded-lg border border-status-danger-line bg-status-danger-tint px-3.5 py-2.5 text-sm text-status-danger-strong"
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
    </div>
  );
}
