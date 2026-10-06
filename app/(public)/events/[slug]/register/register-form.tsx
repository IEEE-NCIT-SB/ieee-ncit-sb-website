"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerForEvent } from "@/lib/actions/registration";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initial = { success: false, message: "" };

export function RegisterForm({
  eventId,
  isSignedIn,
}: {
  eventId: number;
  isSignedIn: boolean;
}) {
  const action = registerForEvent.bind(null, eventId);
  const [state, formAction, pending] = useActionState(action, initial);

  if (state.success) {
    return (
      <div role="status" aria-live="polite" className="rounded-lg border border-status-success-line bg-status-success-tint p-4 text-base text-status-success-strong">
        {state.message}
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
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
          <Input name="guestName" label="Full name" required />
          <Input name="guestEmail" type="email" label="Email" required />
        </>
      )}

      {state.message && !state.success && (
          <p role="alert" aria-live="polite" className="text-base text-status-danger-strong">{state.message}</p>
      )}

      <Button type="submit" loading={pending} className="w-full">
        Confirm Registration
      </Button>
    </form>
  );
}
