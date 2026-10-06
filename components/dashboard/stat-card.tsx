import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Panel } from "./panel";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  compactMobile = false,
  className,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: LucideIcon;
  compactMobile?: boolean;
  className?: string;
}) {
  return (
    <Panel
      className={cn(
        "dash-stat flex min-h-32 items-start justify-between gap-4 px-5 py-5",
        compactMobile && "min-h-0 gap-2 px-3 py-3 sm:min-h-32 sm:gap-4 sm:px-5 sm:py-5",
        className,
      )}
    >
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-site-muted">
          {label}
        </p>
        <p className={cn("mt-2 font-display text-4xl font-bold tabular-nums tracking-tight text-ieee-navy", compactMobile && "mt-1 text-3xl sm:mt-2 sm:text-4xl")}>
          {value}
        </p>
        {hint ? (
          <p className={cn("mt-1 text-sm text-site-muted", compactMobile && "sr-only sm:not-sr-only")}>
            {hint}
          </p>
        ) : null}
      </div>
      {Icon ? (
        <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-ieee-blue", compactMobile && "hidden sm:flex")}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      ) : null}
    </Panel>
  );
}
