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
    <Panel className={cn("dash-stat px-5 py-4", className)}>
      <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
        {label}
      </p>
      <p className="mt-1.5 font-display text-3xl font-bold tabular-nums tracking-tight text-ieee-navy">
        {value}
      </p>
      {hint ? <p className="mt-1 text-sm text-slate-500">{hint}</p> : null}
    </Panel>
  );
}
