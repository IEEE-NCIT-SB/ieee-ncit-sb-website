"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Menu, X, LogOut, LayoutDashboard, User, Search } from "lucide-react";
import { clubConfig } from "@/config/club.config";
import { resolveSite } from "@/lib/tenant/resolve";
import {
  navigationConfig,
  resolveNavigationGroups,
  type NavGroup,
} from "@/config/navigation.config";
import BranchLogo from "@/components/branding/BranchLogo";
import IEEELogo from "@/components/branding/IEEELogo";
import { Button } from "@/components/ui/button";
import { PrimaryNav } from "@/components/layouts/primary-nav";
import { MobileNav } from "@/components/layouts/mobile-nav";

export function Header({ navGroups }: { navGroups?: NavGroup[] }) {
  const site = resolveSite();
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      menuButtonRef.current?.focus();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isOpen]);

  // CmdOrCtrl+K jumps to search from anywhere (the search page focuses the
  // input on arrival; on /search itself that page handles the shortcut).
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (pathname !== "/search") router.push("/search?focus=1");
      }
    };
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, [pathname, router]);

  const userRole = session?.user?.role as "member" | "officer" | "admin" | undefined;
  const canAccessDashboard = userRole === "admin" || userRole === "officer";

  const groups: NavGroup[] =
    navGroups && navGroups.length > 0
      ? navGroups
      : resolveNavigationGroups(navigationConfig, clubConfig.features);

  const branchTitle = site.strings.branchTitle;

  return (
    <>
      {/* IEEE network utility strip — scrolls naturally above the sticky header */}
      <div className="hidden select-none border-b border-site-line bg-site-tint py-1.5 text-xs font-medium text-site-ink md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            {site.chrome.utility.map((link, i) => (
              <span key={link.href} className="flex items-center gap-2">
                {i > 0 ? (
                  <span aria-hidden="true" className="text-site-brand/60">
                    |
                  </span>
                ) : null}
                <a href={link.href} className="transition-colors hover:text-site-brand">
                  {link.label}
                </a>
              </span>
            ))}
          </div>
          <Link
            href="/search"
            className="flex items-center gap-1.5 font-semibold text-site-ink transition-colors hover:text-site-brand"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Search</span>
          </Link>
        </div>
      </div>

      <header className="sticky top-0 z-50 w-full bg-surface shadow-xs">
        {/* Brand band */}
        <div className="border-b border-site-line bg-site-canvas">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 sm:py-3.5 lg:px-8">
            <Link href="/" aria-label={branchTitle} className="flex min-w-0 items-center gap-3 sm:gap-3.5">
              <BranchLogo className="h-10 w-10 shrink-0 sm:h-11 sm:w-11" />
              <span aria-hidden="true" className="truncate font-display text-base font-bold leading-snug tracking-tight text-site-ink sm:text-lg lg:text-xl">
                <span className="sm:hidden">{site.identity.shortName}</span>
                <span className="hidden sm:inline">{branchTitle}</span>
              </span>
            </Link>

            <div className="hidden shrink-0 items-center gap-3 lg:flex">
              <Link
                href="/search"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-site-line text-site-muted transition-colors hover:border-site-brand hover:bg-site-tint hover:text-site-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan"
                title={`${site.strings.searchLabel} (Ctrl+K)`}
                aria-label={site.strings.searchLabel}
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </Link>
              {session ? (
                <div className="flex items-center gap-2">
                  <Button href="/profile" variant="outline" size="sm">
                    Profile
                  </Button>
                  {canAccessDashboard && (
                    <Button href="/dashboard" variant="secondary" size="sm">
                      Dashboard
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => signOut({ callbackUrl: "/" })}
                  >
                    Sign Out
                  </Button>
                </div>
              ) : null}
              <div className="h-7 w-px bg-site-line" />
              <a
                href="https://www.ieee.org"
                className="opacity-90 transition-opacity hover:opacity-100"
                aria-label="IEEE"
              >
                <IEEELogo className="h-7 w-auto" />
              </a>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 lg:hidden">
              <Link
                href="/search"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-site-muted hover:bg-site-tint hover:text-site-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan"
                aria-label="Search"
              >
                <Search className="h-5 w-5" />
              </Link>
              {session && canAccessDashboard && (
                <Link
                  href="/dashboard"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-site-tint text-site-muted hover:text-site-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan"
                  aria-label="Dashboard"
                >
                  <LayoutDashboard className="h-4 w-4" />
                </Link>
              )}
              <button
                ref={menuButtonRef}
                onClick={() => setIsOpen(!isOpen)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-site-muted hover:bg-site-tint hover:text-site-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan"
                aria-label={isOpen ? "Close main menu" : "Open main menu"}
                aria-expanded={isOpen}
                aria-controls="primary-mobile-navigation"
                type="button"
              >
                {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Solid IEEE blue grouped nav */}
        <PrimaryNav groups={groups} />

        <nav
          id="primary-mobile-navigation"
          aria-label="Main navigation"
          hidden={!isOpen}
          className="max-h-[calc(100svh-5rem)] overflow-y-auto overscroll-contain border-t border-site-line bg-site-canvas px-4 pt-3 shadow-xl lg:hidden"
        >
          <div className="space-y-1 pb-5">
            <Link
              href="/search"
              onClick={() => setIsOpen(false)}
              className="mb-2 flex w-full items-center gap-2.5 rounded-xl border border-site-line bg-site-tint px-4 py-2.5 text-sm font-semibold text-site-muted transition-colors hover:border-site-brand hover:text-site-brand"
            >
              <Search className="h-4 w-4 text-site-brand" />
              <span>Search events, articles, team...</span>
            </Link>

            <MobileNav groups={groups} onNavigate={() => setIsOpen(false)} />

            {session ? (
              <div className="my-2 border-t border-site-line pt-2">
                <Link
                  href="/profile"
                  onClick={() => setIsOpen(false)}
                  className="mb-2 flex w-full items-center justify-center space-x-2 rounded-lg bg-site-tint px-4 py-3 text-sm font-semibold text-site-muted"
                >
                  <User className="h-4 w-4" />
                  <span>Profile</span>
                </Link>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    signOut({ callbackUrl: "/" });
                  }}
                  className="flex w-full items-center justify-center space-x-2 rounded-lg bg-site-tint px-4 py-3 text-sm font-semibold text-site-ink hover:text-site-brand"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : null}
          </div>
        </nav>
      </header>
    </>
  );
}
