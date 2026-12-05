"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Crumb {
  label: ReactNode;
  href?: string;
}

export interface BreadcrumbProps {
  items: Crumb[];
  className?: string;
}

/** Hierarchical page trail. The last item is marked aria-current="page". */
export function Breadcrumb({ items, className }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={cn("text-sm", className)}>
      <ol className="flex flex-wrap items-center gap-1.5 text-site-muted">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={i} className="flex items-center gap-1.5">
              {item.href && !isLast ? (
                <Link href={item.href} className="rounded transition-colors hover:text-ieee-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan">
                  {item.label}
                </Link>
              ) : (
                <span className={isLast ? "font-medium text-site-ink" : undefined} aria-current={isLast ? "page" : undefined}>
                  {item.label}
                </span>
              )}
              {!isLast ? <ChevronRight size={14} className="text-site-line" aria-hidden /> : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
