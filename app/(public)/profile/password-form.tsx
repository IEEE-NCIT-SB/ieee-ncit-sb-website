"use client";

import { useActionState, useEffect, useRef } from "react";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import { changeOwnPassword, type PasswordChangeState } from "@/lib/actions/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initial: PasswordChangeState = { success: false, message: "" };

export function PasswordForm() {
  const [state, formAction, pending] = useActionState(changeOwnPassword, initial);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state.success]);

  return (
    <section className="mt-8 rounded-2xl border border-site-line bg-white p-6 shadow-sm">
      <h2 className="font-display text-xl font-bold text-ieee-navy">Change password</h2>
      <p className="mt-1 text-sm text-site-muted">
        Use at least 12 characters. If you were issued a temporary password by an admin, change it here.
      </p>

      {state.message ? (
        <div
          role={state.success ? "status" : "alert"}
          aria-live="polite"
          className={
            state.success
              ? "mt-4 flex items-start gap-2 rounded-xl border border-status-success-line bg-status-success-tint p-3.5 text-sm text-status-success-strong"
              : "mt-4 flex items-start gap-2 rounded-xl border border-status-danger-line bg-status-danger-tint p-3.5 text-sm text-status-danger-strong"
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

      <form ref={formRef} action={formAction} className="mt-5 space-y-4">
        <Input
          type="password"
          name="currentPassword"
          label="Current password"
          required
          autoComplete="current-password"
        />
        <Input
          type="password"
          name="newPassword"
          label="New password"
          minLength={12}
          required
          autoComplete="new-password"
          hint="Minimum 12 characters."
        />
        <Input
          type="password"
          name="confirmPassword"
          label="Confirm new password"
          minLength={12}
          required
          autoComplete="new-password"
        />
        <Button type="submit" loading={pending} loadingLabel="Updating password…">
          Update Password
        </Button>
      </form>
    </section>
  );
}
