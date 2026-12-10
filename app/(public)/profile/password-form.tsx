"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Check, Circle, ShieldAlert } from "lucide-react";
import { changeOwnPassword, type PasswordChangeState } from "@/lib/actions/profile";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ui } from "@/lib/design";
import { cn } from "@/lib/utils";

const initial: PasswordChangeState = { success: false, message: "" };

function ChecklistItem({ done, label }: { done: boolean; label: string }) {
  return (
    <li className={cn("flex items-center gap-2 text-sm", done ? "text-status-success-strong" : "text-site-muted")}>
      {done ? (
        <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <Circle className="h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      <span>{label}</span>
    </li>
  );
}

export function PasswordForm() {
  const [state, formAction, pending] = useActionState(changeOwnPassword, initial);
  const formRef = useRef<HTMLFormElement>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
      setNewPassword("");
      setConfirmPassword("");
    }
  }, [state.success]);

  const longEnough = newPassword.length >= 12;
  const matches = confirmPassword !== "" && newPassword === confirmPassword;

  return (
    <section className={ui.panel} aria-labelledby="change-password-heading">
      <h2 id="change-password-heading" className={ui.sectionTitle}>
        Change password
      </h2>
      <p className="mt-1 text-sm text-site-muted">
        Use at least 12 characters. If you were issued a temporary password by an admin, change it
        here.
      </p>

      {state.message ? (
        <div className="mt-4">
          <Alert variant={state.success ? "success" : "error"} icon={state.success ? undefined : <ShieldAlert className="h-5 w-5 text-status-danger" aria-hidden="true" />}>
            {state.message}
          </Alert>
        </div>
      ) : null}

      <form ref={formRef} action={formAction} className="mt-5 space-y-4" noValidate>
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
          maxLength={128}
          required
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />

        <ul className="space-y-1.5" aria-label="Password requirements">
          <ChecklistItem done={longEnough} label="At least 12 characters" />
          <ChecklistItem done={newPassword.length > 0 && newPassword.length <= 128} label="128 characters or fewer" />
          {confirmPassword !== "" ? (
            <ChecklistItem done={matches} label="Both new-password entries match" />
          ) : null}
        </ul>

        <Input
          type="password"
          name="confirmPassword"
          label="Confirm new password"
          minLength={12}
          maxLength={128}
          required
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={
            confirmPassword !== "" && !matches
              ? "New password and confirmation do not match."
              : undefined
          }
        />
        <Button type="submit" loading={pending} loadingLabel="Updating password…">
          Update password
        </Button>
      </form>
    </section>
  );
}
