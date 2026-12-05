"use client";

import Link from "next/link";
import type { LinkProps } from "next/link";
import { track } from "@/lib/analytics";
import type { AnalyticsEvent } from "@/lib/analytics";
import { type ReactNode } from "react";

interface TrackedLinkProps extends LinkProps {
  href: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  event: AnalyticsEvent;
}

/**
 * Tiny client component that wraps `next/link` and calls `track(event)`
 * on click before navigating. Used in server-rendered footers for nav_click
 * tracking without shipping the whole footer to the client bundle.
 */
export function TrackedLink({
  href,
  children,
  className,
  onClick,
  event,
  ...linkProps
}: TrackedLinkProps) {
  return (
    <Link
      href={href}
      className={className}
      onClick={() => {
        track(event);
        onClick?.();
      }}
      {...linkProps}
    >
      {children}
    </Link>
  );
}
