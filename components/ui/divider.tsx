"use client";

import { cn } from "@/lib/utils";

export interface DividerProps {
  orientation?: "horizontal" | "vertical";
  label?: string;
  className?: string;
}

/** Visual separator. With `label`, renders a centered text rule (horizontal only). */
export function Divider({ orientation = "horizontal", label, className }: DividerProps) {
  if (orientation === "vertical") {
    return <span aria-hidden className={cn("h-full w-px bg-site-line", className)} />;
  }
  if (label) {
    return (
      <div className={cn("flex items-center gap-3", className)} role="separator" aria-label={label}>
        <span className="h-px flex-1 bg-site-line" />
        <span className="text-sm font-medium uppercase tracking-wide text-site-muted">{label}</span>
        <span className="h-px flex-1 bg-site-line" />
      </div>
    );
  }
  return <hr className={cn("border-0 border-t border-site-line", className)} role="separator" />;
}
