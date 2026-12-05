"use client";

import type { ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

type TagVariant =
  | "neutral"
  | "brand"
  | "cyan"
  | "success"
  | "warning"
  | "danger"
  | "gold";
type TagSize = "sm" | "md";

const variantStyles: Record<TagVariant, string> = {
  neutral: "bg-site-tint text-site-ink border-site-line",
  brand: "bg-brand-50 text-ieee-blue border-brand-200",
  cyan: "bg-site-accent-tint text-ieee-cyan border-site-accent-line",
  success: "bg-status-success-tint text-status-success-strong border-status-success-line",
  warning: "bg-status-warning-tint text-status-warning-strong border-status-warning-line",
  danger: "bg-status-danger-tint text-status-danger-strong border-status-danger-line",
  gold: "bg-site-tint text-[#8a6d2f] border-[#e4d3a8]",
};

const dotStyles: Record<TagVariant, string> = {
  neutral: "bg-site-muted",
  brand: "bg-ieee-blue",
  cyan: "bg-ieee-cyan",
  success: "bg-status-success",
  warning: "bg-status-warning",
  danger: "bg-status-danger",
  gold: "bg-ieee-gold",
};

const sizeStyles: Record<TagSize, string> = {
  sm: "h-6 px-2 text-xs gap-1",
  md: "h-7 px-2.5 text-sm gap-1.5",
};

export interface TagProps {
  variant?: TagVariant;
  size?: TagSize;
  dot?: boolean;
  icon?: ReactNode;
  onRemove?: () => void;
  children: ReactNode;
  className?: string;
}

/** Compact status pill. Use for states, labels, filters — not as a button. */
export function Tag({
  variant = "neutral",
  size = "md",
  dot,
  icon,
  onRemove,
  children,
  className,
}: TagProps) {
  return (
    <span
      className={cn(
        "inline-flex select-none items-center rounded-full border font-medium",
        sizeStyles[size],
        variantStyles[variant],
        className,
      )}
    >
      {dot ? <span className={cn("h-1.5 w-1.5 rounded-full", dotStyles[variant])} /> : null}
      {icon ? <span className="shrink-0 leading-none">{icon}</span> : null}
      {children}
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label="Remove"
          className="-mr-1 ml-0.5 rounded-full p-0.5 transition-colors hover:bg-black/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan"
        >
          <X size={12} aria-hidden />
        </button>
      ) : null}
    </span>
  );
}
