"use client";

/**
 * PrimaryNav — desktop grouped navigation (design §2.4 / T12).
 * ------------------------------------------------------------------
 * Five groups. Groups with `items` render a keyboard-accessible dropdown:
 *   - trigger is a real <button> with `aria-expanded` + `aria-controls`
 *     (stable id from the label slug — design risk R8);
 *   - Enter/Space/ArrowDown opens, Escape closes **and returns focus to the
 *     trigger**, ArrowUp/ArrowDown/Home/End move between items, click-outside
 *     closes;
 *   - fully operable with the keyboard alone.
 * Groups with only an `href` render a plain top-level link.
 *
 * Emits `nav_click` (per item) via `track()`.
 */

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { useTrack } from "@/lib/analytics";
import { navGroupId, type NavGroup } from "@/config/navigation.config";
import { cn } from "@/lib/utils";

const TOP_ITEM_CLASS =
  "relative inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap px-4 py-3 text-sm font-semibold text-white/95 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ieee-cyan";

function isActiveHref(pathname: string, href: string): boolean {
  const path = href.split("?")[0];
  if (path === "/" || path === "") return pathname === "/";
  return pathname === path || pathname.startsWith(`${path}/`);
}

export function PrimaryNav({ groups }: { groups: NavGroup[] }) {
  return (
    <nav aria-label="Main navigation" className="hidden bg-ieee-blue lg:block">
      <div className="mx-auto flex max-w-7xl items-stretch gap-1 px-4 sm:px-6 lg:px-8">
        {groups.map((group) =>
          group.items && group.items.length > 0 ? (
            <NavDropdown key={group.label} group={group} />
          ) : (
            <NavTopLink key={group.label} label={group.label} href={group.href ?? "/"} />
          ),
        )}
      </div>
    </nav>
  );
}

function NavTopLink({ label, href }: { label: string; href: string }) {
  const track = useTrack();
  const pathname = usePathname();
  const active = isActiveHref(pathname, href);

  return (
    <Link
      href={href}
      onClick={() => track({ name: "nav_click", props: { item: label } })}
      aria-current={active ? "page" : undefined}
      className={cn(TOP_ITEM_CLASS, active && "bg-white/12 text-white")}
    >
      {label}
      {active && (
        <span aria-hidden className="absolute inset-x-3 bottom-0 h-0.5 bg-ieee-cyan" />
      )}
    </Link>
  );
}

function NavDropdown({ group }: { group: NavGroup }) {
  const track = useTrack();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef<number | null>(null);

  const items = group.items ?? [];
  const panelId = navGroupId(group.label);
  const active = items.some((item) => isActiveHref(pathname, item.href));

  const focusItem = (index: number) => {
    const panel = document.getElementById(panelId);
    if (!panel) return;
    const links = Array.from(
      panel.querySelectorAll<HTMLAnchorElement>("a[data-nav-item]"),
    );
    if (links.length === 0) return;
    const bounded = ((index % links.length) + links.length) % links.length;
    links[bounded]?.focus();
  };

  // Focus the intended item once the panel is visible.
  useEffect(() => {
    if (open && pendingFocus.current !== null) {
      focusItem(pendingFocus.current);
      pendingFocus.current = null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Escape closes + returns focus; click-outside closes.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    const onPointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open]);

  const openAndFocus = (index: number) => {
    pendingFocus.current = index;
    setOpen(true);
  };

  return (
    <div ref={containerRef} className="relative flex items-stretch">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="true"
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            openAndFocus(0);
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            openAndFocus(-1);
          } else if (event.key === "Escape" && open) {
            event.preventDefault();
            setOpen(false);
          }
        }}
        className={cn(TOP_ITEM_CLASS, (active || open) && "bg-white/12 text-white")}
      >
        {group.label}
        <ChevronDown
          aria-hidden
          className={cn("h-3.5 w-3.5 transition-transform duration-200", open && "rotate-180")}
        />
        {active && (
          <span aria-hidden className="absolute inset-x-3 bottom-0 h-0.5 bg-ieee-cyan" />
        )}
      </button>

      <ul
        id={panelId}
        hidden={!open}
        className="absolute left-0 top-full z-50 mt-1 min-w-[17rem] rounded-xl border border-site-line bg-white p-1.5 shadow-xl"
      >
        {items.map((item, index) => {
          const itemActive = isActiveHref(pathname, item.href);
          return (
            <li key={item.href + item.label}>
              <Link
                href={item.href}
                data-nav-item
                aria-current={itemActive ? "page" : undefined}
                onClick={() => {
                  track({ name: "nav_click", props: { item: item.label } });
                  setOpen(false);
                }}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    focusItem(index + 1);
                  } else if (event.key === "ArrowUp") {
                    event.preventDefault();
                    focusItem(index - 1);
                  } else if (event.key === "Home") {
                    event.preventDefault();
                    focusItem(0);
                  } else if (event.key === "End") {
                    event.preventDefault();
                    focusItem(items.length - 1);
                  } else if (event.key === "Escape") {
                    event.preventDefault();
                    setOpen(false);
                    triggerRef.current?.focus();
                  } else if (event.key === "Tab") {
                    setOpen(false);
                  }
                }}
                className={cn(
                  "block rounded-lg px-3.5 py-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ieee-cyan",
                  itemActive
                    ? "bg-brand-50 text-ieee-blue"
                    : "text-site-ink hover:bg-site-tint hover:text-ieee-blue",
                )}
              >
                <span className="block text-sm font-semibold">{item.label}</span>
                {item.description ? (
                  <span className="mt-0.5 block text-xs text-site-muted">{item.description}</span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
