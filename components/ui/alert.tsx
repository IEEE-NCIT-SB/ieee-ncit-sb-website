"use client";

import type { ReactNode } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

type AlertVariant = "info" | "success" | "warning" | "error";

const variantStyles: Record<AlertVariant, { box: string; icon: ReactNode; role: "status" | "alert" }> = {
  info: {
    box: "border-site-accent-line bg-site-accent-tint text-site-ink",
    icon: <Info className="text-site-accent" aria-hidden />,
    role: "status",
  },
  success: {
    box: "border-status-success-line bg-status-success-tint text-site-ink",
    icon: <CheckCircle2 className="text-status-success" aria-hidden />,
    role: "status",
  },
  warning: {
    box: "border-status-warning-line bg-status-warning-tint text-site-ink",
    icon: <AlertTriangle className="text-status-warning-strong" aria-hidden />,
    role: "status",
  },
  error: {
    box: "border-status-danger-line bg-status-danger-tint text-site-ink",
    icon: <AlertCircle className="text-status-danger" aria-hidden />,
    role: "alert",
  },
};

export interface AlertProps {
  variant?: AlertVariant;
  title?: ReactNode;
  children?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  onClose?: () => void;
  className?: string;
}

/** Callout / inline notification. Tone carries meaning — pair with an icon. */
export function Alert({
  variant = "info",
  title,
  children,
  icon,
  action,
  onClose,
  className,
}: AlertProps) {
  const v = variantStyles[variant];
  return (
    <div
      role={v.role}
      className={cn(
        "flex gap-3 rounded-[var(--radius-lg)] border p-4 text-base",
        v.box,
        className,
      )}
    >
      <span className="mt-0.5 shrink-0 text-xl leading-none">{icon ?? v.icon}</span>
      <div className="min-w-0 flex-1">
        {title ? <p className="font-semibold text-site-ink">{title}</p> : null}
        {children ? <div className="mt-1 text-site-muted">{children}</div> : null}
        {action ? <div className="mt-3">{action}</div> : null}
      </div>
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss"
          className="shrink-0 rounded-md p-1 text-site-muted transition-colors hover:bg-black/5 hover:text-site-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan"
        >
          <X size={18} aria-hidden />
        </button>
      ) : null}
    </div>
  );
}
