"use client";

import { useActionState, useEffect, useRef } from "react";
import Link from "next/link";
import { registerForEvent, type RegisterState } from "@/lib/actions/registration";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTrack } from "@/lib/analytics";
import { AlertCircle, CheckCircle2 } from "lucide-react";

const initial: RegisterState = { success: false, message: "" };

const FIELD_LABELS: Record<string, string> = {
  guestName: "Full name",
  guestEmail: "Email",
};

export function RegisterForm({
  eventId,
  slug,
  isSignedIn,
}: {
  eventId: number;
  slug: string;
  isSignedIn: boolean;
}) {
  const action = registerForEvent.bind(null, eventId);
  const [state, formAction, pending] = useActionState(action, initial);
  const track = useTrack();
  const formRef = useRef<HTMLFormElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const startedRef = useRef(false);

  const fieldErrorEntries = state.fieldErrors ? Object.entries(state.fieldErrors) : [];
  const firstInvalidField = fieldErrorEntries[0]?.[0];

  function focusField(field: string) {
    const root = formRef.current;
    const target =
      root?.querySelector<HTMLElement>(`[name="${CSS.escape(field)}"]`) ??
      root?.querySelector<HTMLElement>(`#${CSS.escape(field)}`);
    if (target) {
      target.focus();
      target.scrollIntoView({ block: "center", behavior: "smooth" });
    } else {
      summaryRef.current?.focus();
    }
  }

  // register_start — once per mount.
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    track({ name: "register_start", props: { slug } });
  }, [track, slug]);

  // register_complete on success.
  useEffect(() => {
    if (state.success) track({ name: "register_complete", props: { slug } });
  }, [state.success, track, slug]);

  // form_error (field *name* only) + focus-first-invalid.
  useEffect(() => {
    if (state.success || !firstInvalidField) return;
    track({ name: "form_error", props: { form: "event_registration", field: firstInvalidField } });
    focusField(firstInvalidField);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  if (state.success) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="space-y-3 rounded-lg border border-status-success-line bg-status-success-tint p-4 text-base text-status-success-strong"
      >
        <div className="flex items-start gap-2">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">{state.message}</p>
            <p className="mt-1 text-sm">Keep this reference for your records:</p>
            {state.reference ? (
              <p className="mt-2 rounded-md border border-status-success-line bg-white px-3 py-2 font-mono text-sm font-bold text-ieee-navy">
                {state.reference}
              </p>
            ) : null}
          </div>
        </div>
        {state.emailRequested ? (
          state.emailDelivered ? (
            <p className="text-sm">A confirmation email has been sent to your address.</p>
          ) : (
            <p className="text-sm">
              Your registration is saved, but we could not confirm the confirmation email. Quote your
              reference above if you contact the branch.
            </p>
          )
        ) : null}
      </div>
    );
  }

  return (
    <form ref={formRef} action={formAction} className="space-y-4" noValidate>
      {isSignedIn ? (
        <p className="text-sm text-site-muted">
          You are signed in. Select the button below to save your registration.
        </p>
      ) : (
        <>
          <p className="text-sm text-site-muted">
            Register as a guest, or{" "}
            <Link href="/login" className="font-semibold text-ieee-blue hover:underline">
              sign in
            </Link>{" "}
            with a branch portal account.
          </p>
          <Input
            id="guestName"
            name="guestName"
            label="Full name"
            required
            error={state.fieldErrors?.guestName}
          />
          <Input
            id="guestEmail"
            name="guestEmail"
            type="email"
            label="Email"
            required
            error={state.fieldErrors?.guestEmail}
          />
        </>
      )}

      {fieldErrorEntries.length > 0 ? (
        <div
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          className="rounded-lg border border-status-danger-line bg-status-danger-tint p-3 text-sm text-status-danger-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan"
        >
          <p className="flex items-center gap-1.5 font-semibold">
            <AlertCircle className="h-4 w-4" />
            Please fix the following:
          </p>
          <ul className="mt-1 list-disc pl-5">
            {fieldErrorEntries.map(([field, message]) => (
              <li key={field}>
                <button
                  type="button"
                  onClick={() => focusField(field)}
                  className="cursor-pointer text-left underline underline-offset-2"
                >
                  {FIELD_LABELS[field] ?? field}: {message}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : state.message ? (
        <p role="alert" aria-live="polite" className="text-base text-status-danger-strong">
          {state.message}
        </p>
      ) : null}

      <Button type="submit" loading={pending} className="w-full">
        Confirm registration
      </Button>
    </form>
  );
}
