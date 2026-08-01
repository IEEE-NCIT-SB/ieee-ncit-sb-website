import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Panel } from "./panel";

export function StatCard({
  label,
  value,
  hint,
  className,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  className?: string;
}) {
  return (
    <Panel className={cn("dash-stat px-4 py-3", className)}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
        {label}
      </p>
      <p className="mt-0.5 font-display text-xl font-bold tabular-nums tracking-tight text-ieee-navy sm:text-2xl">
        {value}
      </p>
      {hint ? <p className="mt-0.5 text-xs text-slate-500">{hint}</p> : null}
    </Panel>
  );
}
