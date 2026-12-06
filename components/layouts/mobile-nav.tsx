"use client";

/**
 * MobileNav — unified mobile drawer navigation.
 * ------------------------------------------------------------------
 * Renders plain top-level links and expandable dropdown groups inside a single
 * cohesive bordered list so every row shares identical alignment, touch height,
 * and visual hierarchy on mobile screens.
 */

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { useTrack } from "@/lib/analytics";
import { navGroupId, type NavGroup } from "@/config/navigation.config";
import { cn } from "@/lib/utils";

function isActiveHref(pathname: string, href: string): boolean {
  const path = href.split("?")[0];
  if (path === "/" || path === "") return pathname === "/";
  return pathname === path || pathname.startsWith(`${path}/`);
}

export function MobileNav({
  groups,
  onNavigate,
}: {
  groups: NavGroup[];
  onNavigate?: () => void;
}) {
  const track = useTrack();
  const pathname = usePathname();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const toggleGroup = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="divide-y divide-site-line overflow-hidden rounded-xl border border-site-line bg-white">
      {groups.map((group) => {
        if (group.items && group.items.length > 0) {
          const panelId = `mobile-${navGroupId(group.label)}`;
          const groupActive = group.items.some((item) => isActiveHref(pathname, item.href));
          const isOpen = expanded[panelId] ?? groupActive;

          return (
            <div key={group.label}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggleGroup(panelId)}
                className={cn(
                  "flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ieee-cyan",
                  groupActive
                    ? "bg-brand-50/70 text-ieee-blue"
                    : "text-site-ink hover:bg-site-tint",
                )}
              >
                <span>{group.label}</span>
                <ChevronDown
                  aria-hidden="true"
                  className={cn(
                    "h-4 w-4 shrink-0 text-site-muted transition-transform duration-200",
                    isOpen && "rotate-180 text-ieee-blue",
                  )}
                />
              </button>

              <div
                id={panelId}
                hidden={!isOpen}
                className="border-t border-site-line/70 bg-site-tint/40 px-2 py-1.5"
              >
                {group.items.map((item) => {
                  const active = isActiveHref(pathname, item.href);
                  return (
                    <Link
                      key={item.href + item.label}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => {
                        track({ name: "nav_click", props: { item: item.label } });
                        onNavigate?.();
                      }}
                      className={cn(
                        "block rounded-lg px-3 py-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ieee-cyan",
                        active
                          ? "bg-white font-semibold text-ieee-blue shadow-2xs"
                          : "text-site-ink hover:bg-white hover:text-ieee-blue",
                      )}
                    >
                      <span className="block text-sm font-semibold">{item.label}</span>
                      {item.description ? (
                        <span className="mt-0.5 block text-xs text-site-muted">
                          {item.description}
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        }

        const href = group.href ?? "/";
        const active = isActiveHref(pathname, href);
        return (
          <Link
            key={group.label}
            href={href}
            aria-current={active ? "page" : undefined}
            onClick={() => {
              track({ name: "nav_click", props: { item: group.label } });
              onNavigate?.();
            }}
            className={cn(
              "flex min-h-12 w-full items-center justify-between px-4 py-3 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ieee-cyan",
              active
                ? "border-l-4 border-l-ieee-blue bg-brand-50/70 pl-3 text-ieee-blue"
                : "text-site-ink hover:bg-site-tint hover:text-ieee-blue",
            )}
          >
            <span>{group.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
