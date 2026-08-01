"use client";

import { useActionState } from "react";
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
      <div className="rounded-lg bg-emerald-50 p-4 text-sm text-emerald-800">
        {state.message}
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      {isSignedIn ? (
        <p className="text-sm text-slate-600">
          You are signed in. Click below to confirm your registration.
        </p>
      ) : (
        <>
          <p className="text-sm text-slate-600">
            Register as a guest, or{" "}
            <a href="/login" className="font-semibold text-ieee-blue hover:underline">
              sign in
            </a>{" "}
            with your college account.
          </p>
          <Input name="guestName" label="Full name" required />
          <Input name="guestEmail" type="email" label="Email" required />
        </>
      )}

      {state.message && !state.success && (
        <p className="text-sm text-red-600">{state.message}</p>
      )}

      <Button type="submit" loading={pending} className="w-full">
        Confirm Registration
      </Button>
    </form>
  );
}
