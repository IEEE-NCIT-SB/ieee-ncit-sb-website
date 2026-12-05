"use client";

/**
 * MobileNav — mobile accordion navigation (design §2.4 / T12).
 * ------------------------------------------------------------------
 * Replaces the old flat list with a group accordion built on
 * `components/ui/accordion.tsx`. Groups with `items` become accordion sections;
 * a group with only an `href` renders as a plain link. Order is preserved.
 *
 * The accordion itself owns its open/closed state; the surrounding mobile menu
 * (hamburger + Escape + focus-return) is owned by `Header`. Every item emits
 * `nav_click` and closes the menu via `onNavigate`.
 */

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Accordion, type AccordionItem } from "@/components/ui/accordion";
import { useTrack } from "@/lib/analytics";
import { navGroupId, type NavGroup, type NavLink } from "@/config/navigation.config";
import { cn } from "@/lib/utils";

function isActiveHref(pathname: string, href: string): boolean {
  const path = href.split("?")[0];
  if (path === "/" || path === "") return pathname === "/";
  return pathname === path || pathname.startsWith(`${path}/`);
}

const ITEM_CLASS =
  "block min-h-11 w-full rounded-md px-4 py-3 text-left text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan";

export function MobileNav({
  groups,
  onNavigate,
}: {
  groups: NavGroup[];
  onNavigate?: () => void;
}) {
  const track = useTrack();
  const pathname = usePathname();

  const renderLink = (item: NavLink) => {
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
          ITEM_CLASS,
          active
            ? "border-l-4 border-site-brand bg-site-tint font-bold text-site-brand"
            : "text-site-muted hover:bg-site-tint hover:text-site-brand",
        )}
      >
        {item.label}
      </Link>
    );
  };

  // Preserve group order while batching consecutive dropdown groups into a
  // single Accordion instance.
  const blocks: React.ReactNode[] = [];
  let pending: AccordionItem[] = [];

  const flush = () => {
    if (pending.length === 0) return;
    const batch = pending;
    pending = [];
    blocks.push(
      <Accordion
        key={`acc-${batch.map((b) => b.value).join("-")}`}
        items={batch}
        type="multiple"
        className="bg-transparent"
      />,
    );
  };

  for (const group of groups) {
    if (group.items && group.items.length > 0) {
      pending.push({
        value: navGroupId(group.label),
        title: <span className="text-site-ink">{group.label}</span>,
        content: (
          <div className="space-y-1 px-1">
            {group.items.map((item) => renderLink(item))}
          </div>
        ),
      });
    } else if (group.href) {
      flush();
      const active = isActiveHref(pathname, group.href);
      blocks.push(
        <Link
          key={`link-${group.label}`}
          href={group.href}
          aria-current={active ? "page" : undefined}
          onClick={() => {
            track({ name: "nav_click", props: { item: group.label } });
            onNavigate?.();
          }}
          className={cn(
            ITEM_CLASS,
            active
              ? "border-l-4 border-site-brand bg-site-tint font-bold text-site-brand"
              : "text-site-muted hover:bg-site-tint hover:text-site-brand",
          )}
        >
          {group.label}
        </Link>,
      );
    }
  }
  flush();

  return <div className="space-y-2">{blocks}</div>;
}
