"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface KbdProps {
  children: ReactNode;
  className?: string;
}

/** Keyboard key indicator. */
export function Kbd({ children, className }: KbdProps) {
  return (
    <kbd
      className={cn(
        "inline-flex min-w-[1.5rem] items-center justify-center rounded-[var(--radius-sm)] border border-site-line bg-site-tint px-1.5 py-0.5 font-mono text-xs font-medium text-site-ink shadow-[var(--shadow-xs)]",
        className,
      )}
    >
      {children}
    </kbd>
  );
}
