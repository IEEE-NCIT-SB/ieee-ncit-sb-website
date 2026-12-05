"use client";

import { cn } from "@/lib/utils";

type ProgressVariant = "brand" | "success" | "warning" | "danger";

const fillStyles: Record<ProgressVariant, string> = {
  brand: "bg-ieee-blue",
  success: "bg-status-success",
  warning: "bg-status-warning",
  danger: "bg-status-danger",
};

export interface ProgressProps {
  value?: number;
  max?: number;
  indeterminate?: boolean;
  variant?: ProgressVariant;
  label?: string;
  showValue?: boolean;
  className?: string;
}

/** Linear progress. Pass `indeterminate` for unknown durations. */
export function Progress({
  value = 0,
  max = 100,
  indeterminate,
  variant = "brand",
  label,
  showValue,
  className,
}: ProgressProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div
      role="progressbar"
      aria-valuenow={indeterminate ? undefined : Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn("w-full", className)}
    >
      {label ? (
        <div className="mb-1.5 flex items-center justify-between text-sm text-site-muted">
          <span>{label}</span>
          {showValue && !indeterminate ? <span>{Math.round(pct)}%</span> : null}
        </div>
      ) : null}
      <div className="h-2 w-full overflow-hidden rounded-full bg-site-tint">
        {indeterminate ? (
          <div className={cn("h-full w-1/3 animate-pulse rounded-full", fillStyles[variant])} />
        ) : (
          <div
            className={cn("h-full rounded-full transition-[width] duration-[var(--dur-slow)]", fillStyles[variant])}
            style={{ width: `${pct}%` }}
          />
        )}
      </div>
    </div>
  );
}
