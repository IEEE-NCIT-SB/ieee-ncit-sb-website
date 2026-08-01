"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Menu, X, LogIn, LogOut, LayoutDashboard, User } from "lucide-react";
import { clubConfig } from "@/config/club.config";
import IEEELogo from "@/components/branding/IEEELogo";
import { Button } from "@/components/ui/button";
import { TextRoll } from "@/components/ui/skiper-ui/skiper58";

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

  return (
    <header className="fixed left-0 top-0 z-50 w-full border-b border-stone-200/60 bg-surface shadow-sm">
      <div className="hidden select-none border-b border-stone-200 bg-surface py-1.5 font-sans text-[10px] font-semibold text-stone-600 md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-3.5 tracking-wider uppercase">
            <a href="https://www.ieee.org" className="text-ieee-navy transition-colors hover:text-ieee-blue">IEEE.org</a>
            <span className="text-stone-300">|</span>
            <a href="https://ieeexplore.ieee.org" className="transition-colors hover:text-ieee-blue">IEEE Xplore</a>
            <span className="text-stone-300">|</span>
            <a href="https://standards.ieee.org" className="transition-colors hover:text-ieee-blue">Standards</a>
            <span className="text-stone-300">|</span>
            <a href="https://spectrum.ieee.org" className="transition-colors hover:text-ieee-blue">Spectrum</a>
          </div>
          <div className="font-mono text-[9px] tracking-tight text-stone-500">
            STB CODE: {clubConfig.branch.code} · {clubConfig.branch.region}
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between bg-surface px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex select-none items-center space-x-3">
          <IEEELogo className="h-9 text-ieee-blue" />
          <div className="border-l border-stone-200 pl-3">
            <span className="text-xs font-bold tracking-wide text-ieee-blue">STUDENT BRANCH</span>
            <p className="mt-0.5 font-mono text-[10px] leading-tight text-secondary">
              {clubConfig.college.fullName}
            </p>
          </div>
        </Link>

        <div className="hidden items-center space-x-3 lg:flex">
          {session ? (
            <div className="flex items-center space-x-2">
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

          <div className="h-6 w-px bg-stone-200" />

          <a href="https://www.ieee.org" className="opacity-90 transition-opacity hover:opacity-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/logo-ieee.svg" alt="IEEE" className="h-5 w-auto" />
          </a>
        </div>

        <div className="flex items-center space-x-2 lg:hidden">
          {session && canAccessDashboard && (
            <Link href="/dashboard" className="rounded-lg bg-muted p-1.5 text-secondary hover:bg-brand-50 hover:text-ieee-blue">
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

      <div className="hidden border-t border-stone-100 bg-muted/80 py-2 backdrop-blur-sm lg:block">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav className="flex justify-start gap-1">
            {items.map((item) => {
              const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href + item.label}
                  href={item.href}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? "bg-surface font-bold text-ieee-blue shadow-sm ring-1 ring-stone-200"
                      : "text-stone-600 hover:bg-surface/70 hover:text-ieee-blue"
                  }`}
                >
                  <TextRoll className="text-xs font-semibold uppercase tracking-wide">
                    {item.label}
                  </TextRoll>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {isOpen && (
        <div className="space-y-1 border-t border-slate-100 bg-white px-4 pb-4 pt-2 shadow-lg lg:hidden">
          {items.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href + item.label}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`block w-full rounded-lg px-4 py-2.5 text-left text-sm font-semibold transition-colors ${
                  isActive
                    ? "border-l-4 border-ieee-blue bg-blue-50 font-bold text-ieee-blue"
                    : "text-slate-600 hover:bg-slate-50 hover:text-ieee-blue"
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
