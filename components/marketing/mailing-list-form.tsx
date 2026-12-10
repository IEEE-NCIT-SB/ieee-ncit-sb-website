"use client";

import { useActionState, useEffect, useId, useRef } from "react";
import { ArrowRight, CheckCircle2, ShieldAlert } from "lucide-react";
import { subscribeToMailingList, type MailingListState } from "@/lib/actions/mailing-list";
import { Button } from "@/components/ui/button";

const initial: MailingListState = { success: false, message: "" };

export function MailingListForm({
  source = "footer",
  branchName = "IEEE NCIT",
  variant = "light",
}: {
  source?: string;
  branchName?: string;
  variant?: "light" | "dark";
}) {
  const [state, formAction, pending] = useActionState(subscribeToMailingList, initial);
  const formRef = useRef<HTMLFormElement>(null);
  const emailInputId = useId();

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state.success]);

  if (variant === "dark") {
    return (
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <h2 className="font-display text-xl font-bold leading-snug text-white sm:text-2xl">
            Stay updated on {branchName} events
          </h2>
          <p className="m-0 mt-1.5 text-sm leading-relaxed text-white/80">
            Workshop, seminar, and recruitment announcements.
          </p>
        </div>

        <div className="lg:col-span-7">
          <form ref={formRef} action={formAction} className="flex flex-col gap-2.5 sm:flex-row sm:items-center" noValidate suppressHydrationWarning>
            <input type="hidden" name="source" value={source} />
            <label htmlFor={emailInputId} className="sr-only">
              Email address
            </label>
            <input
              id={emailInputId}
              type="email"
              name="email"
              required
              maxLength={320}
              autoComplete="email"
              placeholder="Enter your email address"
              className="min-h-11 w-full min-w-0 rounded-lg border border-white/25 bg-white px-3.5 py-2 text-base leading-normal text-site-ink placeholder:text-site-muted focus:border-ieee-cyan focus:outline-none focus:ring-2 focus:ring-ieee-cyan/50 sm:w-auto sm:flex-1"
            />
            <Button
              type="submit"
              variant="primary"
              loading={pending}
              loadingLabel="Saving…"
              className="h-11 w-full shrink-0 border border-white/15 sm:w-auto"
            >
              <span>Join mailing list</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </form>

          {state.message ? (
            <div
              role={state.success ? "status" : "alert"}
              aria-live="polite"
              className={
                state.success
                  ? "mt-3 flex items-start gap-2 rounded-lg border border-ieee-cyan/40 bg-white/10 px-3.5 py-2.5 text-sm text-white"
                  : "mt-3 flex items-start gap-2 rounded-lg border border-status-danger-line bg-status-danger-tint px-3.5 py-2.5 text-sm text-status-danger-strong"
              }
            >
              {state.success ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ieee-cyan" aria-hidden="true" />
              ) : (
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{state.message}</span>
            </div>
          ) : null}
        </div>
      </div>
    );
  }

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
            <form ref={formRef} action={formAction} noValidate suppressHydrationWarning>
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
