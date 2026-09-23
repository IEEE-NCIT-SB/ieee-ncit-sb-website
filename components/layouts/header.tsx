"use client";

import React, { useState } from "react";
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
      <div className="hidden select-none border-b border-stone-200 bg-[#f0f5f9] py-1.5 text-xs font-medium text-ieee-navy md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <a href="https://www.ieee.org" className="hover:text-ieee-blue">
              IEEE.org
            </a>
            <span className="text-stone-300">|</span>
            <a href="https://ieeexplore.ieee.org" className="hover:text-ieee-blue">
              IEEE Xplore Digital Library
            </a>
            <span className="text-stone-300">|</span>
            <a href="https://standards.ieee.org" className="hover:text-ieee-blue">
              IEEE Standards
            </a>
            <span className="text-stone-300">|</span>
            <a href="https://spectrum.ieee.org" className="hover:text-ieee-blue">
              IEEE Spectrum
            </a>
            <span className="text-stone-300">|</span>
            <a href="https://www.ieee.org/sitemap.html" className="hover:text-ieee-blue">
              More Sites
            </a>
          </div>
          <Link
            href="/search"
            className="flex items-center gap-1.5 font-semibold text-ieee-navy transition-colors hover:text-ieee-blue"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Search</span>
          </Link>
        </div>
      </div>

      {/* Brand band — fills width so the header doesn’t feel sparse */}
      <div className="relative overflow-hidden border-b border-stone-200 bg-surface">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 92% 40%, rgba(0,98,155,0.55) 0%, transparent 42%), radial-gradient(circle at 88% 55%, transparent 28%, rgba(0,181,226,0.35) 29%, transparent 30%), linear-gradient(115deg, transparent 55%, rgba(0,98,155,0.12) 100%)",
          }}
        />
        <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
          <Link href="/" className="flex min-w-0 items-center gap-3.5 sm:gap-4">
            <BranchLogo className="h-12 w-12 shrink-0 sm:h-14 sm:w-14" />
            <span className="font-display text-base font-bold leading-snug tracking-tight text-ieee-navy sm:text-xl lg:text-[1.35rem] lg:leading-tight">
              {branchTitle}
            </span>
          </Link>

          <div className="hidden shrink-0 items-center gap-4 lg:flex">
            <Link
              href="/search"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 text-slate-600 transition-colors hover:border-ieee-blue hover:bg-brand-50 hover:text-ieee-blue"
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
            <div className="h-8 w-px bg-stone-200" />
            <a
              href="https://www.ieee.org"
              className="opacity-90 transition-opacity hover:opacity-100"
              aria-label="IEEE"
            >
              <IEEELogo className="h-6 w-auto" />
            </a>
          </div>

          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <Link
              href="/search"
              className="rounded-lg p-2 text-secondary hover:bg-brand-50 hover:text-ieee-blue"
              aria-label="Search"
            >
              <Search className="h-5 w-5" />
            </Link>
            {session && canAccessDashboard && (
              <Link
                href="/dashboard"
                className="rounded-lg bg-muted p-1.5 text-secondary hover:bg-brand-50 hover:text-ieee-blue"
              >
                <LayoutDashboard className="h-4 w-4" />
              </Link>
            )}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center rounded-lg p-1.5 text-secondary hover:bg-muted hover:text-ieee-blue"
              aria-label="Toggle menu"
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
                className={`relative flex flex-1 items-center justify-center whitespace-nowrap px-2 py-3.5 text-center text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-white/10 lg:text-[13px] xl:px-4 xl:py-4 xl:text-sm xl:tracking-[0.12em] ${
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

      {isOpen && (
        <div className="space-y-1 border-t border-slate-100 bg-white px-4 pb-5 pt-3 shadow-xl lg:hidden">
          <Link
            href="/search"
            onClick={() => setIsOpen(false)}
            className="mb-2 flex w-full items-center gap-2.5 rounded-xl border border-stone-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:border-ieee-blue hover:bg-brand-50 hover:text-ieee-blue"
          >
            <Search className="h-4 w-4 text-ieee-blue" />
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
                className={`block w-full rounded-md px-4 py-3 text-left text-base font-semibold transition-colors ${
                  isActive
                    ? "border-l-4 border-ieee-blue bg-brand-50/70 font-bold text-ieee-blue"
                    : "text-slate-700 hover:bg-slate-50 hover:text-ieee-blue"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="my-2 border-t border-slate-100 pt-2">
            {session ? (
              <>
                <Link
                  href="/profile"
                  onClick={() => setIsOpen(false)}
                  className="mb-2 flex w-full items-center justify-center space-x-2 rounded-lg bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700"
                >
                  <User className="h-4 w-4" />
                  <span>Profile</span>
                </Link>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    signOut({ callbackUrl: "/" });
                  }}
                  className="flex w-full items-center justify-center space-x-2 rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-100"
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
      )}
    </header>
  );
}
