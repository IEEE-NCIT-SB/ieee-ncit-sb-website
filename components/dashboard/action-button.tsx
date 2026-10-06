"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { useDashboardFeedback } from "./feedback";

type DashboardActionButtonProps = {
  action: () => Promise<unknown>;
  successTitle?: string;
  successMessage: string;
  errorMessage: string;
  confirmationMessage?: string;
  successHref?: string;
  pendingLabel?: string;
  children: ReactNode;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  disabled?: boolean;
  title?: string;
  className?: string;
};

export function DashboardActionButton({
  action,
  successTitle = "Changes saved",
  successMessage,
  errorMessage,
  confirmationMessage,
  successHref,
  pendingLabel = "Working…",
  children,
  variant = "outline",
  size = "sm",
  disabled = false,
  title,
  className,
}: DashboardActionButtonProps) {
  const { notify } = useDashboardFeedback();
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleAction() {
    if (pending || disabled) return;
    if (confirmationMessage && !window.confirm(confirmationMessage)) return;

    setPending(true);
    try {
      await action();
      notify({ variant: "success", title: successTitle, message: successMessage });
      if (successHref) router.push(successHref);
    } catch {
      notify({ variant: "error", title: "Couldn’t complete that action", message: errorMessage });
    } finally {
      setPending(false);
    }
  }

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      disabled={pending || disabled}
      onClick={handleAction}
      title={title}
      className={className}
    >
      {pending ? (
        <>
          <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
          {pendingLabel}
        </>
      ) : children}
    </Button>
  );
}
