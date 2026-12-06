"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Check, Copy, KeyRound, UserPlus } from "lucide-react";
import {
  createMemberAccount,
  resetMemberPassword,
  type CreateMemberState,
} from "@/lib/actions/members";
import { FeedbackAlert, Panel, useDashboardFeedback } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ui } from "@/lib/design";

const initial: CreateMemberState = { success: false, message: "" };

function CopyableSecret({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard may be unavailable */
    }
  }

  return (
    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-status-success-line bg-white px-3 py-2">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-site-muted">{label}</p>
        <p className="truncate font-mono text-sm font-bold text-ieee-navy">{value}</p>
      </div>
      <Button type="button" variant="outline" size="sm" onClick={handleCopy}>
        {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
        {copied ? "Copied" : "Copy"}
      </Button>
    </div>
  );
}

export function CreateMemberPanel() {
  const [state, formAction, pending] = useActionState(createMemberAccount, initial);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
    }
  }, [state.success]);

  return (
    <Panel padding="md">
      <div className="space-y-4">
        <div>
          <h2 className={ui.sectionTitle}>Provision account</h2>
          <p className={ui.fieldHint}>
            Create an account and issue a one-time password directly (outbound email is disabled). Ask the member to change it on{" "}
            <span className="font-mono text-ieee-navy">/profile</span> after signing in.
          </p>
        </div>

        {state.message ? (
          <div className="space-y-2">
            <FeedbackAlert
              variant={state.success ? "success" : "error"}
              title={state.success ? "Account ready" : "Could not create account"}
              message={state.message}
            />
            {state.success && state.temporaryPassword ? (
              <CopyableSecret
                label={`Temporary password for ${state.createdEmail}`}
                value={state.temporaryPassword}
              />
            ) : null}
          </div>
        ) : null}

        <form ref={formRef} action={formAction} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Input name="name" label="Full name" placeholder="Aarav Sharma" required />
          <Input name="email" type="email" label="Email" placeholder="aarav@ncit.edu.np" required />
          <div className="space-y-1.5">
            <label htmlFor="create-member-role" className={ui.fieldLabel}>
              Role
            </label>
            <select id="create-member-role" name="role" defaultValue="member" className={ui.selectControl}>
              <option value="member">Member</option>
              <option value="officer">Officer</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <Input
            name="password"
            type="text"
            label="Initial password (optional)"
            placeholder="Auto-generate if blank"
          />
          <div className="sm:col-span-2 lg:col-span-4">
            <Button type="submit" loading={pending} loadingLabel="Creating account…">
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              Create Account
            </Button>
          </div>
        </form>
      </div>
    </Panel>
  );
}

export function MemberPasswordResetButton({
  userId,
  memberName,
}: {
  userId: string;
  memberName: string;
}) {
  const { notify } = useDashboardFeedback();
  const [pending, setPending] = useState(false);
  const [issued, setIssued] = useState<{ email: string; temporaryPassword: string } | null>(null);

  async function handleReset() {
    if (pending) return;
    if (
      !window.confirm(
        `Generate a new temporary password for ${memberName}? Their existing password will stop working immediately.`,
      )
    ) {
      return;
    }

    setPending(true);
    try {
      const result = await resetMemberPassword(userId);
      setIssued({ email: result.email, temporaryPassword: result.temporaryPassword });
      notify({
        variant: "success",
        title: "Temporary password generated",
        message: `Share the one-time password with ${result.name}.`,
      });
    } catch {
      notify({
        variant: "error",
        title: "Reset failed",
        message: "Could not reset this password. Refresh and try again.",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="inline-flex flex-col items-end gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        loading={pending}
        loadingLabel="Resetting…"
        onClick={handleReset}
      >
        <KeyRound className="h-4 w-4" aria-hidden="true" />
        Reset password
      </Button>
      {issued ? (
        <div className="w-72 rounded-lg border border-status-success-line bg-status-success-tint p-2.5 text-left">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-status-success-strong">
              One-time password
            </span>
            <button
              type="button"
              onClick={() => setIssued(null)}
              className="cursor-pointer text-xs font-semibold text-site-muted hover:text-ieee-navy"
            >
              Dismiss
            </button>
          </div>
          <CopyableSecret label={issued.email} value={issued.temporaryPassword} />
        </div>
      ) : null}
    </div>
  );
}
