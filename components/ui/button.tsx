"use client";

import { Button as AstryxButton } from "@astryxdesign/core/Button";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type LegacyVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type LegacySize = "sm" | "md" | "lg";

const variantMap: Record<LegacyVariant, "primary" | "secondary" | "ghost" | "destructive"> = {
  primary: "primary",
  secondary: "secondary",
  outline: "secondary",
  ghost: "ghost",
  danger: "destructive",
};

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color"> {
  variant?: LegacyVariant;
  size?: LegacySize;
  loading?: boolean;
  children?: ReactNode;
  href?: string;
}

/**
 * App Button — Astryx Button with legacy-friendly props used across the codebase.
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
  const label =
    typeof children === "string" || typeof children === "number"
      ? String(children)
      : "Action";

  return (
    <AstryxButton
      label={label}
      variant={variantMap[variant]}
      size={size}
      isLoading={loading}
      isDisabled={disabled || loading}
      type={type}
      href={href}
      className={className}
      onClick={onClick as never}
      {...(typeof children !== "string" && typeof children !== "number"
        ? { children }
        : {})}
      {...(rest as object)}
    />
  );
}
