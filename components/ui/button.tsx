"use client";

import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type LegacyVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type LegacySize = "sm" | "md" | "lg";

const variantClass: Record<LegacyVariant, string> = {
  primary:
    "bg-ieee-blue text-white hover:bg-ieee-navy border border-transparent shadow-sm",
  secondary:
    "bg-brand-50 text-ieee-blue hover:bg-brand-100 border border-ieee-blue/15",
  outline:
    "bg-transparent text-ieee-navy border border-stone-300 hover:border-ieee-blue hover:text-ieee-blue hover:bg-brand-50/60",
  ghost: "bg-transparent text-ieee-navy border border-transparent hover:bg-muted",
  danger: "bg-red-600 text-white hover:bg-red-700 border border-transparent",
};

const sizeClass: Record<LegacySize, string> = {
  sm: "h-8 px-3 text-xs rounded-lg gap-1.5",
  md: "h-10 px-4 text-sm rounded-xl gap-2",
  lg: "h-12 px-6 text-sm rounded-xl gap-2 sm:text-base",
};

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color"> {
  variant?: LegacyVariant;
  size?: LegacySize;
  loading?: boolean;
  children?: ReactNode;
  href?: string;
}

/**
 * Reliable IEEE-styled button (Tailwind). Avoids Astryx StyleX paint issues
 * that rendered as solid black pills on the public site.
 */
export function Button({
  variant = "primary",
  size = "md",
  loading,
  disabled,
  children,
  className,
  type = "button",
  href,
  onClick,
  ...rest
}: ButtonProps) {
  const classes = cn(
    "inline-flex cursor-pointer items-center justify-center font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan/60 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
    variantClass[variant],
    sizeClass[size],
    className,
  );

  if (href) {
    return (
      <Link href={href} className={classes} aria-disabled={disabled || loading}>
        {loading ? "Loading…" : children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      onClick={onClick}
      {...rest}
    >
      {loading ? "Loading…" : children}
    </button>
  );
}
