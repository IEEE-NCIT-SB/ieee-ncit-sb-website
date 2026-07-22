"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Menu, X, ShieldAlert, LogIn, LogOut, LayoutDashboard } from "lucide-react";
import { clubConfig } from "@/config/club.config";
import IEEELogo from "@/components/branding/IEEELogo";

export function Header() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const userRole = session?.user?.role as "member" | "officer" | "admin" | undefined;
  const canAccessDashboard = userRole === "admin" || userRole === "officer";

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems = [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    { label: "Events", href: "/events" },
    { label: "Team", href: "/team" },
    { label: "Achievements", href: "/achievements" },
    { label: "Membership", href: "/membership" },
    { label: "Gallery", href: "/gallery" },
    { label: "Blog", href: "/blog" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <header className="fixed top-0 left-0 w-full z-50 shadow-sm border-b border-slate-200/50 bg-white">
      {/* 1. Top Meta Navigation Bar - IEEE Corporate Standard */}
      <div className="bg-slate-900 text-slate-300 py-1.5 border-b border-slate-800 text-[10px] font-semibold hidden md:block select-none font-sans">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <div className="flex items-center space-x-3.5 tracking-wider uppercase">
            <a href="https://www.ieee.org" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">IEEE.org</a>
            <span className="text-slate-700">|</span>
            <a href="https://ieeexplore.ieee.org" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">IEEE Xplore Digital Library</a>
            <span className="text-slate-700">|</span>
            <a href="https://standards.ieee.org" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">IEEE Standards</a>
            <span className="text-slate-700">|</span>
            <a href="https://spectrum.ieee.org" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">IEEE Spectrum</a>
            <span className="text-slate-700">|</span>
            <a href="https://www.ieee.org/sitemap.html" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">More Sites</a>
          </div>
          <div className="flex items-center space-x-2 text-slate-400 font-mono tracking-tight text-[9px]">
            <span>STB CODE: STB98471</span>
            <span className="text-slate-700">•</span>
            <span>REGION 10</span>
          </div>
        </div>
      </div>

      {/* 2. Main Logo & Brand Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex justify-between items-center bg-white">
        {/* Left: Organization Unit Branding */}
        <Link href="/" className="flex items-center space-x-3 select-none">
          <IEEELogo className="h-9 text-ieee-blue" />
          <div className="border-l border-slate-200 pl-3">
            <div className="flex items-baseline">
              <span className="text-xs font-bold text-ieee-blue tracking-wide">STUDENT BRANCH</span>
            </div>
            <p className="text-[10px] text-slate-500 font-mono mt-0.5 leading-tight">
              {clubConfig.college.fullName}
            </p>
          </div>
        </Link>

        {/* Right: Quick Actions & Corporate Logo (Desktop) */}
        <div className="hidden lg:flex items-center space-x-4">
          {session ? (
            <div className="flex items-center space-x-3">
              {canAccessDashboard && (
                <Link
                  href="/dashboard"
                  className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-ieee-blue/10 text-ieee-blue hover:bg-ieee-blue hover:text-white transition-all border border-ieee-blue/20"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span>Dashboard</span>
                </Link>
              )}
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <Link
              href="/api/auth/signin"
              className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-ieee-blue text-white hover:bg-ieee-navy transition-all cursor-pointer"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign In</span>
            </Link>
          )}

          <div className="h-6 w-px bg-slate-200"></div>

          <a href="https://www.ieee.org" target="_blank" rel="noopener noreferrer" className="opacity-90 hover:opacity-100 transition-opacity">
            <img src="/images/logo-ieee.svg" alt="IEEE Corporate" className="h-5 w-auto" />
          </a>
        </div>

        {/* Mobile menu and admin actions */}
        <div className="flex lg:hidden items-center space-x-2">
          {session && canAccessDashboard && (
            <Link
              href="/dashboard"
              className="p-1.5 rounded-lg text-slate-600 bg-slate-100 hover:text-ieee-blue hover:bg-blue-50"
              title="Dashboard"
            >
              <LayoutDashboard className="h-4.5 w-4.5" />
            </Link>
          )}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="inline-flex items-center justify-center p-1.5 rounded-lg text-slate-600 hover:text-ieee-blue hover:bg-slate-100 focus:outline-none"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* 3. Desktop Primary Navigation Links Bar */}
      <div className="hidden lg:block border-t border-slate-100 bg-slate-50/70 backdrop-blur-sm py-2">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-start space-x-1.5">
            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all duration-150 cursor-pointer ${
                    isActive
                      ? "text-ieee-blue bg-white shadow-sm ring-1 ring-black/5 font-bold"
                      : "text-slate-600 hover:text-ieee-blue hover:bg-white/50"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Mobile Slide-out Menu */}
      {isOpen && (
        <div className="lg:hidden bg-white border-t border-slate-100 px-4 pt-2 pb-4 space-y-1 shadow-lg animate-fadeIn">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`block w-full text-left px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  isActive
                    ? "text-ieee-blue bg-blue-50 font-bold border-l-4 border-ieee-blue"
                    : "text-slate-600 hover:text-ieee-blue hover:bg-slate-50/50"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <div className="border-t border-slate-100 my-2 pt-2">
            {session ? (
              <button
                onClick={() => {
                  setIsOpen(false);
                  signOut({ callbackUrl: "/" });
                }}
                className="flex items-center justify-center space-x-2 w-full px-4 py-3 rounded-lg text-sm font-semibold bg-red-50 text-red-600 hover:bg-red-100"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            ) : (
              <Link
                href="/api/auth/signin"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center space-x-2 w-full px-4 py-3 rounded-lg text-sm font-semibold bg-ieee-blue text-white hover:bg-ieee-navy"
              >
                <LogIn className="h-4 w-4" />
                <span>Sign In</span>
              </Link>
            )}
          </div>

          {/* Mobile Corporate Logo Link */}
          <div className="flex justify-center border-t border-slate-100 pt-4 mt-3">
            <a href="https://www.ieee.org" target="_blank" rel="noopener noreferrer" className="opacity-80 hover:opacity-100 transition-opacity">
              <img src="/images/logo-ieee.svg" alt="IEEE Corporate" className="h-4 w-auto" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
