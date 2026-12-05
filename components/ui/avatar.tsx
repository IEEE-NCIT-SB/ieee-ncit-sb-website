"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
type AvatarStatus = "online" | "away" | "busy" | "offline";

const sizeStyles: Record<AvatarSize, string> = {
  xs: "h-7 w-7 text-xs",
  sm: "h-9 w-9 text-sm",
  md: "h-11 w-11 text-base",
  lg: "h-14 w-14 text-lg",
  xl: "h-20 w-20 text-2xl",
};

const statusColor: Record<AvatarStatus, string> = {
  online: "bg-status-success",
  away: "bg-status-warning",
  busy: "bg-status-danger",
  offline: "bg-site-muted",
};

const statusRing: Record<AvatarSize, string> = {
  xs: "h-2 w-2 ring-1",
  sm: "h-2.5 w-2.5 ring-2",
  md: "h-3 w-3 ring-2",
  lg: "h-3.5 w-3.5 ring-2",
  xl: "h-4 w-4 ring-2",
};

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export interface AvatarProps {
  src?: string;
  alt?: string;
  name?: string;
  size?: AvatarSize;
  status?: AvatarStatus;
  className?: string;
}

/** Image avatar with initials fallback. Pass `name` when no image is available. */
export function Avatar({ src, alt, name = "", size = "md", status, className }: AvatarProps) {
  const [errored, setErrored] = useState(false);
  const showImage = src && !errored;
  return (
    <span className={cn("relative inline-flex shrink-0", className)}>
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt ?? name}
          className={cn(
            "rounded-full object-cover bg-site-tint text-site-ink ring-1 ring-site-line",
            sizeStyles[size],
          )}
          onError={() => setErrored(true)}
        />
      ) : (
        <span
          aria-label={alt ?? name}
          className={cn(
            "inline-flex items-center justify-center rounded-full bg-brand-50 font-semibold text-ieee-blue ring-1 ring-brand-200",
            sizeStyles[size],
          )}
        >
          {initials(name) || "?"}
        </span>
      )}
      {status ? (
        <span
          className={cn(
            "absolute bottom-0 right-0 rounded-full ring-white",
            statusColor[status],
            statusRing[size],
          )}
          aria-label={status}
        />
      ) : null}
    </span>
  );
}

export interface AvatarGroupProps {
  children: React.ReactNode;
  max?: number;
  className?: string;
}

/** Stacked avatar list with overflow count. */
export function AvatarGroup({ children, max = 4, className }: AvatarGroupProps) {
  const items = Array.isArray(children) ? children : [children];
  const visible = items.slice(0, max);
  const extra = items.length - visible.length;
  return (
    <div className={cn("flex items-center -space-x-2", className)}>
      {visible}
      {extra > 0 ? (
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-site-tint text-sm font-semibold text-site-muted ring-2 ring-white">
          +{extra}
        </span>
      ) : null}
    </div>
  );
}
