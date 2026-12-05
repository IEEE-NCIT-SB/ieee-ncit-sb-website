"use client";

import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type SpinnerSize = "sm" | "md" | "lg";

const sizeMap: Record<SpinnerSize, string> = {
  sm: "h-4 w-4",
  md: "h-6 w-6",
  lg: "h-9 w-9",
};

export interface SpinnerProps {
  size?: SpinnerSize;
  label?: string;
  className?: string;
}

/** Indeterminate loading indicator. Inherits color via currentColor. */
export function Spinner({ size = "md", label = "Loading", className }: SpinnerProps) {
  return (
    <Loader2
      className={cn("animate-spin text-current", sizeMap[size], className)}
      role="status"
      aria-label={label}
    />
  );
}
