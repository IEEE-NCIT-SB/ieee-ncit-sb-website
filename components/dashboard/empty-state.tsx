import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center px-8 py-14 text-center", className)}>
      <p className="font-display text-lg font-semibold text-ieee-navy">{title}</p>
      {description ? (
        <p className="mt-2 max-w-md text-base leading-relaxed text-site-muted">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
