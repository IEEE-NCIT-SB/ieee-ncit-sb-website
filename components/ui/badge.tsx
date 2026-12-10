import { Badge as AstryxBadge } from "@astryxdesign/core/Badge";
import type { ReactNode } from "react";

type LegacyVariant = "default" | "success" | "warning" | "error" | "info";

const variantMap: Record<LegacyVariant, "neutral" | "success" | "warning" | "error" | "info"> = {
  default: "neutral",
  success: "success",
  warning: "warning",
  error: "error",
  info: "info",
};

export function Badge({
  children,
  variant = "default",
  className,
}: {
  children: ReactNode;
  variant?: LegacyVariant;
  className?: string;
}) {
  return (
    <AstryxBadge
      label={children}
      variant={variantMap[variant]}
      className={`max-w-full whitespace-normal [overflow-wrap:anywhere] ${className ?? ""}`.trim()}
    />
  );
}
