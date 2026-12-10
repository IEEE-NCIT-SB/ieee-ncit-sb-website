"use client";

import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type LegacyVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type LegacySize = "sm" | "md" | "lg";

const variantClass: Record<LegacyVariant, string> = {
  primary:
    "bg-site-brand text-white hover:bg-site-ink border border-transparent shadow-xs",
  secondary:
    "bg-site-tint text-site-brand hover:bg-site-brand/10 border border-site-brand/20",
  outline:
    "bg-white text-site-ink border border-site-ink/25 hover:border-site-brand hover:text-site-brand hover:bg-brand-50/60 shadow-2xs",
  ghost: "bg-transparent text-site-ink border border-transparent hover:bg-site-tint",
  danger: "bg-status-danger-strong text-white hover:bg-status-danger border border-transparent",
};

/** Comfortable sizes — scale comes from styles/tokens/type.css */
const sizeClass: Record<LegacySize, string> = {
  sm: "min-h-11 px-3.5 py-1.5 text-sm rounded-lg gap-1.5",
  md: "min-h-11 px-5 py-2.5 text-base rounded-lg gap-2",
  lg: "min-h-12 px-6 py-3 text-base rounded-lg gap-2",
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
    "inline-flex cursor-pointer items-center justify-center font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan/60 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none",
    variantClass[variant],
    sizeClass[size],
    className,
  );

  const busy = Boolean(disabled || loading);
  const content = loading ? (
    <>
      <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
      {loadingLabel}
    </>
  ) : (
    children
  );

  if (href) {
    // A disabled link must not navigate: render an inert span instead of
    // an <a aria-disabled> that still follows clicks and keyboard activation.
    if (busy) {
      return (
        <span className={classes} aria-disabled="true" aria-busy={loading || undefined}>
          {content}
        </span>
      );
    }
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      onClick={onClick}
      {...rest}
    >
      {content}
    </button>
  );
}
