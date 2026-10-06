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

/** Comfortable sizes — scale comes from styles/tokens/type.css */
const sizeClass: Record<LegacySize, string> = {
  sm: "min-h-9 h-9 px-3.5 text-sm rounded-lg gap-1.5",
  md: "min-h-11 h-11 px-5 text-base rounded-xl gap-2",
  lg: "min-h-12 h-12 px-6 text-base rounded-xl gap-2 sm:text-lg",
};

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color"> {
  variant?: LegacyVariant;
  size?: LegacySize;
  loading?: boolean;
  loadingLabel?: string;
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
  loadingLabel = "Loading…",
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
        {loading ? loadingLabel : children}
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
      {loading ? loadingLabel : children}
    </button>
  );
}
