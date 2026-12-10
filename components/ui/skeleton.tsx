"use client";

import { cn } from "@/lib/utils";

export interface SkeletonProps {
  className?: string;
}

/** Loading placeholder block. Use to reserve layout while content loads. */
export function Skeleton({ className }: SkeletonProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "block animate-pulse rounded-[var(--radius-md)] bg-site-tint motion-reduce:animate-none",
        className,
      )}
    />
  );
}

/** Common composition: stacked text lines + media block. */
export function SkeletonText({
  lines = 3,
  className,
}: {
  lines?: number;
  className?: string;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className={cn("h-4", i === lines - 1 ? "w-2/3" : "w-full")}
        />
      ))}
    </div>
  );
}
