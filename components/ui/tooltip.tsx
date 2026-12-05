"use client";

import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type Side = "top" | "bottom" | "left" | "right";

const sidePos: Record<Side, string> = {
  top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
  bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
  left: "right-full top-1/2 -translate-y-1/2 mr-2",
  right: "left-full top-1/2 -translate-y-1/2 ml-2",
};

export interface TooltipProps {
  content: ReactNode;
  side?: Side;
  children: ReactNode;
  className?: string;
}

/** Lightweight hover/focus tooltip. Wraps a single focusable trigger. */
export function Tooltip({ content, side = "top", children, className }: TooltipProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <span
      className={cn("relative inline-flex", className)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <span aria-describedby={open ? id : undefined} className="inline-flex">
        {children}
      </span>
      {open ? (
        <span
          role="tooltip"
          id={id}
          className={cn(
            "pointer-events-none absolute z-[var(--z-dropdown)] whitespace-nowrap rounded-[var(--radius-md)] bg-site-ink px-2.5 py-1.5 text-sm font-medium text-white shadow-[var(--shadow-md)]",
            sidePos[side],
          )}
        >
          {content}
        </span>
      ) : null}
    </span>
  );
}
