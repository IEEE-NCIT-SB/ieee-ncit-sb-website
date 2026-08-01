"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import {
  LayoutDashboard,
  FileText,
  PenSquare,
  Calendar,
  UsersRound,
  Image,
  Images,
  Menu,
  Home,
  Mail,
  Users,
  Settings,
  ExternalLink,
  LogOut,
  User,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import BranchLogo from "@/components/branding/BranchLogo";
import { cn } from "@/lib/utils";
import { canAccessDashboard, isAdmin } from "@/lib/rbac";

const links: {
  href: string;
  label: string;
  roles: readonly ("officer" | "admin")[];
  icon: LucideIcon;
  section: "overview" | "content" | "manage";
}[] = [
  { href: "/dashboard", label: "Overview", roles: ["officer", "admin"], icon: LayoutDashboard, section: "overview" },
  { href: "/dashboard/pages", label: "Pages", roles: ["officer", "admin"], icon: FileText, section: "content" },
  { href: "/dashboard/posts", label: "Blog Posts", roles: ["officer", "admin"], icon: PenSquare, section: "content" },
  { href: "/dashboard/events", label: "Events", roles: ["officer", "admin"], icon: Calendar, section: "content" },
  { href: "/dashboard/team", label: "Team", roles: ["officer", "admin"], icon: UsersRound, section: "content" },
  { href: "/dashboard/media", label: "Media", roles: ["officer", "admin"], icon: Image, section: "content" },
  { href: "/dashboard/gallery", label: "Gallery", roles: ["officer", "admin"], icon: Images, section: "content" },
  { href: "/dashboard/menus", label: "Menus", roles: ["officer", "admin"], icon: Menu, section: "content" },
  { href: "/dashboard/homepage", label: "Homepage", roles: ["officer", "admin"], icon: Home, section: "content" },
  { href: "/dashboard/messages", label: "Messages", roles: ["officer", "admin"], icon: Mail, section: "manage" },
  { href: "/dashboard/members", label: "Members", roles: ["officer", "admin"], icon: Users, section: "manage" },
  { href: "/dashboard/settings", label: "Settings", roles: ["admin"], icon: Settings, section: "manage" },
];

const topActionClass =
  "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan/60 focus-visible:ring-offset-1";

const navFocusClass =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan/60 focus-visible:ring-offset-1";

function roleLabel(role: string | undefined) {
  if (role === "admin") return "Admin";
  if (role === "officer") return "Officer";
  return role ?? "";
}

function isActive(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLink({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative z-10 flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors duration-150",
        navFocusClass,
        active
          ? "bg-brand-50 font-semibold text-ieee-blue shadow-[inset_3px_0_0_0_var(--color-ieee-cyan,#00B5E2)]"
          : "text-slate-600 hover:bg-[var(--dash-muted,#eef2f6)] hover:text-ieee-navy",
      )}
    >
      <Icon
        className={cn("h-4 w-4 shrink-0", active ? "text-ieee-cyan" : "text-slate-500")}
        aria-hidden
      />
      <span className="truncate">{label}</span>
    </Link>
  );
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = session?.user?.role as "member" | "officer" | "admin" | undefined;
  const displayName = session?.user?.name ?? "Account";

  const visible = links.filter((link) => {
    if (link.roles.includes("admin") && link.roles.length === 1) return isAdmin(role);
    return canAccessDashboard(role);
  });

  const overview = visible.filter((l) => l.section === "overview");
  const content = visible.filter((l) => l.section === "content");
  const manage = visible.filter((l) => l.section === "manage");

  return (
    <div className="dash dash-canvas isolate">
      <header className="relative z-30 flex h-12 shrink-0 items-center justify-between gap-3 border-b border-[var(--dash-border,#d8dee6)] bg-white px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <BranchLogo className="h-7 w-7 shrink-0" />
          <div className="min-w-0 leading-tight">
            <p className="truncate font-display text-sm font-bold text-ieee-navy">
              IEEE NCIT Admin
            </p>
            <p className="text-[11px] font-medium text-slate-500">{roleLabel(role)}</p>
          </div>
        </div>
        <div className="relative z-30 flex shrink-0 items-center gap-0.5 sm:gap-1">
          <Link
            href="/"
            className={cn(
              topActionClass,
              "text-ieee-blue hover:bg-brand-50",
            )}
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            <span className="hidden sm:inline">View site</span>
          </Link>
          <Link
            href="/profile"
            className={cn(
              topActionClass,
              "max-w-[11rem] text-slate-600 hover:bg-[var(--dash-muted,#eef2f6)] hover:text-ieee-navy",
            )}
          >
            <User className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="hidden min-w-0 truncate sm:inline">{displayName}</span>
          </Link>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className={cn(
              topActionClass,
              "text-slate-600 hover:bg-[var(--dash-muted,#eef2f6)] hover:text-ieee-navy",
            )}
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </header>

      <div className="dash-shell-body relative z-0 flex min-h-0 flex-1">
        <aside className="relative z-10 hidden w-[var(--dash-rail,240px)] shrink-0 flex-col overflow-y-auto border-r border-[var(--dash-border,#d8dee6)] bg-white md:flex">
          <nav className="flex flex-col gap-5 p-3" aria-label="Dashboard">
            {overview.length > 0 && (
              <div className="space-y-0.5">
                <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                  Overview
                </p>
                {overview.map((link) => (
                  <NavLink
                    key={link.href}
                    href={link.href}
                    label={link.label}
                    icon={link.icon}
                    active={isActive(pathname, link.href)}
                  />
                ))}
              </div>
            )}
            {content.length > 0 && (
              <div className="space-y-0.5">
                <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                  Content
                </p>
                {content.map((link) => (
                  <NavLink
                    key={link.href}
                    href={link.href}
                    label={link.label}
                    icon={link.icon}
                    active={isActive(pathname, link.href)}
                  />
                ))}
              </div>
            )}
            {manage.length > 0 && (
              <div className="space-y-0.5">
                <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                  Manage
                </p>
                {manage.map((link) => (
                  <NavLink
                    key={link.href}
                    href={link.href}
                    label={link.label}
                    icon={link.icon}
                    active={isActive(pathname, link.href)}
                  />
                ))}
              </div>
            )}
          </nav>
        </aside>

        <div className="relative z-0 flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto bg-[var(--dash-bg,#f4f6f8)]">
          <nav
            className="dash-mobile-nav flex shrink-0 gap-1 overflow-x-auto border-b border-[var(--dash-border,#d8dee6)] bg-white px-2 py-1.5 md:hidden"
            aria-label="Dashboard"
          >
            {visible.map((link) => {
              const Icon = link.icon;
              const active = isActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors duration-150",
                    navFocusClass,
                    active
                      ? "bg-brand-50 text-ieee-blue shadow-[inset_0_-2px_0_0_var(--color-ieee-cyan,#00B5E2)]"
                      : "text-slate-600 hover:bg-[var(--dash-muted,#eef2f6)] hover:text-ieee-navy",
                  )}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <div className="px-4 py-5 sm:px-6 sm:py-6">{children}</div>
        </div>
      </div>
    </div>
  );
}

/** @deprecated Prefer DashboardShell */
export function DashboardSidebar() {
  return null;
}
