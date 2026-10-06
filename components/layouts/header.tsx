"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Menu, X, LogIn, LogOut, LayoutDashboard, User, Search } from "lucide-react";
import { clubConfig } from "@/config/club.config";
import BranchLogo from "@/components/branding/BranchLogo";
import IEEELogo from "@/components/branding/IEEELogo";
import { Button } from "@/components/ui/button";

type NavItem = { label: string; href: string };

export function Header({ navItems }: { navItems?: NavItem[] }) {
  const { data: session } = useSession();
  const pathname = usePathname();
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

  const userRole = session?.user?.role as "member" | "officer" | "admin" | undefined;
  const canAccessDashboard = userRole === "admin" || userRole === "officer";

  const items: NavItem[] =
    navItems && navItems.length > 0
      ? navItems
      : clubConfig.navigation.header.map((i) => ({ label: i.label, href: i.href }));

  const branchTitle = `${clubConfig.parentOrg.name} ${clubConfig.college.fullName} Student Branch`;

  return (
    <header className="sticky top-0 z-50 w-full bg-surface shadow-sm">
      {/* IEEE network bar */}
      <div className="hidden select-none border-b border-site-line bg-site-tint py-1.5 text-xs font-medium text-site-ink md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <a href="https://www.ieee.org" className="hover:text-site-brand">
              IEEE.org
            </a>
            <span className="text-site-brand/60">|</span>
            <a href="https://ieeexplore.ieee.org" className="hover:text-site-brand">
              IEEE Xplore Digital Library
            </a>
            <span className="text-site-brand/60">|</span>
            <a href="https://standards.ieee.org" className="hover:text-site-brand">
              IEEE Standards
            </a>
            <span className="text-site-brand/60">|</span>
            <a href="https://spectrum.ieee.org" className="hover:text-site-brand">
              IEEE Spectrum
            </a>
            <span className="text-site-brand/60">|</span>
            <a href="https://www.ieee.org/sitemap.html" className="hover:text-site-brand">
              More Sites
            </a>
          </div>
          <Link
            href="/search"
            className="flex items-center gap-1.5 font-semibold text-site-ink transition-colors hover:text-site-brand"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Search</span>
          </Link>
        </div>
      </div>

      {/* Brand band — fills width so the header doesn’t feel sparse */}
      <div className="border-b border-site-line bg-site-canvas">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
          <Link href="/" aria-label={branchTitle} className="flex min-w-0 items-center gap-3.5 sm:gap-4">
            <BranchLogo className="h-12 w-12 shrink-0 sm:h-14 sm:w-14" />
            <span aria-hidden="true" className="font-display text-base font-bold leading-snug tracking-tight text-site-ink sm:text-xl lg:leading-tight">
              <span className="sm:hidden">{clubConfig.shortName}</span>
              <span className="hidden sm:inline">{branchTitle}</span>
            </span>
          </Link>

          <div className="hidden shrink-0 items-center gap-4 lg:flex">
            <Link
              href="/search"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-site-line text-site-muted transition-colors hover:border-site-brand hover:bg-site-tint hover:text-site-brand"
              title="Search IEEE NCIT"
              aria-label="Search IEEE NCIT"
            >
              <Search className="h-4 w-4" />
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
            ) : (
              <Button href="/login" variant="primary" size="sm">
                Sign In
              </Button>
            )}
            <div className="h-8 w-px bg-site-line" />
            <a
              href="https://www.ieee.org"
              className="opacity-90 transition-opacity hover:opacity-100"
              aria-label="IEEE"
            >
              <IEEELogo className="h-8 w-auto" />
            </a>
          </div>

          <div className="flex shrink-0 items-center gap-2 lg:hidden">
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

      {/* Solid IEEE blue nav — full visual weight */}
      <nav className="hidden bg-ieee-blue lg:block">
        <div className="mx-auto flex max-w-7xl items-stretch justify-between px-2 sm:px-4 lg:px-6">
          {items.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href + item.label}
                href={item.href}
                className={`relative flex flex-1 items-center justify-center whitespace-nowrap px-2 py-3.5 text-center text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-white/10 xl:px-4 xl:py-4 xl:text-sm xl:tracking-[0.12em] ${
                  isActive ? "bg-white/10" : ""
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden
                    className="absolute inset-x-3 bottom-0 h-0.5 bg-ieee-cyan xl:inset-x-5"
                  />
                )}
              </Link>
            );
          })}
        </div>
      </nav>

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
          {items.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href + item.label}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`block min-h-11 w-full rounded-md px-4 py-3 text-left text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan ${
                  isActive
                    ? "border-l-4 border-site-brand bg-site-tint font-bold text-site-brand"
                    : "text-site-muted hover:bg-site-tint hover:text-site-brand"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="my-2 border-t border-site-line pt-2">
            {session ? (
              <>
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
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setIsOpen(false)}
                className="flex w-full items-center justify-center space-x-2 rounded-lg bg-ieee-blue px-4 py-3 text-sm font-semibold text-white hover:bg-ieee-navy"
              >
                <LogIn className="h-4 w-4" />
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
