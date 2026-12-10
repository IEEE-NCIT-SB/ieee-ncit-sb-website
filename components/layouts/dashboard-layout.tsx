"use client";

import { useEffect, useState } from "react";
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
  Menu,
  Home,
  Mail,
  MailPlus,
  Users,
  Settings,
  ExternalLink,
  LogOut,
  User,
  ChevronDown,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import BranchLogo from "@/components/branding/BranchLogo";
import { cn } from "@/lib/utils";
import { canAccessDashboard, isAdmin } from "@/lib/rbac";
import { resolveSite } from "@/lib/tenant/resolve";
import { DashboardFeedbackProvider } from "@/components/dashboard";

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
  { href: "/dashboard/menus", label: "Menus", roles: ["officer", "admin"], icon: Menu, section: "content" },
  { href: "/dashboard/homepage", label: "Homepage", roles: ["officer", "admin"], icon: Home, section: "content" },
  { href: "/dashboard/messages", label: "Messages", roles: ["officer", "admin"], icon: Mail, section: "manage" },
  { href: "/dashboard/mailing-list", label: "Mailing List", roles: ["officer", "admin"], icon: MailPlus, section: "manage" },
  { href: "/dashboard/members", label: "Members", roles: ["officer", "admin"], icon: Users, section: "manage" },
  { href: "/dashboard/settings", label: "Settings", roles: ["admin"], icon: Settings, section: "manage" },
];

const topActionClass =
  "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan/60 focus-visible:ring-offset-1";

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
  onClick,
  compact = false,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
  onClick?: () => void;
  compact?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      aria-label={compact ? label : undefined}
      title={compact ? label : undefined}
      onClick={onClick}
      className={cn(
        "relative z-10 flex cursor-pointer items-center rounded-lg py-2.5 text-base font-medium transition-colors duration-150",
        compact ? "justify-center gap-0 px-2" : "gap-3 px-3",
        navFocusClass,
        active
          ? "bg-brand-50 font-semibold text-ieee-blue shadow-[inset_3px_0_0_0_var(--ieee-cyan)]"
          : "text-site-muted hover:bg-dash-muted hover:text-ieee-navy",
      )}
    >
      <Icon
        className={cn("h-5 w-5 shrink-0", active ? "text-ieee-cyan" : "text-site-muted")}
        aria-hidden
      />
      <span className={cn("truncate", compact && "md:hidden")}>{label}</span>
    </Link>
  );
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const site = resolveSite();
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarPreferenceLoaded, setSidebarPreferenceLoaded] = useState(false);
  const role = session?.user?.role as "member" | "officer" | "admin" | undefined;
  const displayName = session?.user?.name ?? "Account";

  const visible = links.filter((link) => {
    if (link.roles.includes("admin") && link.roles.length === 1) return isAdmin(role);
    return canAccessDashboard(role);
  });

  const overview = visible.filter((l) => l.section === "overview");
  const content = visible.filter((l) => l.section === "content");
  const manage = visible.filter((l) => l.section === "manage");
  const activeLink = visible.find((link) => isActive(pathname, link.href));

  useEffect(() => setMobileMenuOpen(false), [pathname]);
  useEffect(() => {
    if (!mobileMenuOpen) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileMenuOpen(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mobileMenuOpen]);
  useEffect(() => {
    setSidebarCollapsed(window.localStorage.getItem("ieee-ncit-admin-sidebar-collapsed") === "true");
    setSidebarPreferenceLoaded(true);
  }, []);
  useEffect(() => {
    if (sidebarPreferenceLoaded) {
      window.localStorage.setItem("ieee-ncit-admin-sidebar-collapsed", String(sidebarCollapsed));
    }
  }, [sidebarCollapsed, sidebarPreferenceLoaded]);

  return (
    <DashboardFeedbackProvider>
      <div className="dash dash-canvas isolate">
        <header className="relative z-40 flex h-16 shrink-0 items-center justify-between gap-2 border-b border-dash-border bg-white px-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <BranchLogo className="h-9 w-9 shrink-0" />
            <div className="min-w-0 leading-tight">
              <p className="truncate font-display text-base font-bold text-ieee-navy sm:text-lg">
                <span className="sm:hidden">{site.identity.shortName}</span>
                <span className="hidden sm:inline">{site.identity.shortName} Admin</span>
              </p>
              <p className="hidden text-xs font-medium text-site-muted sm:block">{roleLabel(role)} workspace</p>
            </div>
          </div>
          <div className="relative flex shrink-0 items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-controls="dashboard-mobile-navigation"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className={cn(
                topActionClass,
                "max-w-44 text-ieee-blue hover:bg-brand-50 md:hidden",
              )}
            >
              {mobileMenuOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
              <span className="truncate">{activeLink?.label ?? "Menu"}</span>
              <ChevronDown className={cn("h-4 w-4 shrink-0 transition-transform", mobileMenuOpen && "rotate-180")} aria-hidden="true" />
            </button>
            <Link
              href="/"
              className={cn(topActionClass, "hidden text-ieee-blue hover:bg-brand-50 md:inline-flex")}
              aria-label="View public site"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">View site</span>
            </Link>
            <Link
              href="/profile"
              className={cn(
                topActionClass,
                "hidden max-w-[12rem] text-site-muted hover:bg-dash-muted hover:text-ieee-navy md:inline-flex",
              )}
              aria-label={`Account profile: ${displayName}`}
            >
              <User className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden min-w-0 truncate sm:inline">{displayName}</span>
            </Link>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              className={cn(
                topActionClass,
                "hidden text-site-muted hover:bg-dash-muted hover:text-ieee-navy md:inline-flex",
              )}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>

          {mobileMenuOpen ? (
            <div
              id="dashboard-mobile-navigation"
              className="absolute left-3 right-3 top-full z-50 rounded-xl border border-dash-border bg-white p-3 shadow-lg md:hidden"
            >
              <nav className="max-h-[min(70dvh,34rem)] space-y-5 overflow-y-auto" aria-label="Dashboard">
                {([
                  { title: "Overview", links: overview },
                  { title: "Content", links: content },
                  { title: "Manage", links: manage },
                ] as const).map(({ title, links: linksInSection }) => {
                  if (linksInSection.length === 0) return null;
                  return (
                    <div key={title} className="space-y-1">
                      <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-[0.08em] text-site-muted">
                        {title}
                      </p>
                      {linksInSection.map((link) => (
                        <NavLink
                          key={link.href}
                          href={link.href}
                          label={link.label}
                          icon={link.icon}
                          active={isActive(pathname, link.href)}
                          onClick={() => setMobileMenuOpen(false)}
                        />
                      ))}
                    </div>
                  );
                })}
                <div className="grid grid-cols-2 gap-2 border-t border-dash-border pt-3">
                  <Link
                    href="/"
                    className={cn(topActionClass, "justify-center text-ieee-blue hover:bg-brand-50")}
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    View site
                  </Link>
                  <Link
                    href="/profile"
                    className={cn(topActionClass, "justify-center text-site-muted hover:bg-dash-muted hover:text-ieee-navy")}
                  >
                    <User className="h-4 w-4" aria-hidden="true" />
                    Profile
                  </Link>
                  <button
                    type="button"
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className={cn(topActionClass, "col-span-2 justify-center text-site-muted hover:bg-dash-muted hover:text-ieee-navy")}
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Sign out
                  </button>
                </div>
              </nav>
            </div>
          ) : null}
        </header>

        <div className="dash-shell-body relative z-0 flex min-h-0 flex-1">
          <aside
            className={cn(
              "relative z-10 hidden shrink-0 flex-col overflow-y-auto border-r border-dash-border bg-white transition-[width] duration-200 md:flex",
              sidebarCollapsed ? "w-[76px]" : "w-[var(--dash-rail)]",
            )}
          >
            <div className={cn("flex border-b border-dash-border p-3", sidebarCollapsed ? "justify-center" : "justify-end")}>
              <button
                type="button"
                aria-expanded={!sidebarCollapsed}
                aria-controls="dashboard-desktop-navigation"
                aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-site-muted transition-colors hover:bg-dash-muted hover:text-ieee-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan"
              >
                {sidebarCollapsed ? (
                  <PanelLeftOpen className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <PanelLeftClose className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
            <nav id="dashboard-desktop-navigation" className="flex flex-col gap-6 p-3" aria-label="Dashboard">
              {overview.length > 0 && (
                <div className="space-y-1">
                  {!sidebarCollapsed ? (
                    <p className="px-3 pb-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-site-muted">
                      Overview
                    </p>
                  ) : null}
                  {overview.map((link) => (
                    <NavLink
                      key={link.href}
                      href={link.href}
                      label={link.label}
                      icon={link.icon}
                      active={isActive(pathname, link.href)}
                      compact={sidebarCollapsed}
                    />
                  ))}
                </div>
              )}
              {content.length > 0 && (
                <div className="space-y-1">
                  {!sidebarCollapsed ? (
                    <p className="px-3 pb-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-site-muted">
                      Content
                    </p>
                  ) : null}
                  {content.map((link) => (
                    <NavLink
                      key={link.href}
                      href={link.href}
                      label={link.label}
                      icon={link.icon}
                      active={isActive(pathname, link.href)}
                      compact={sidebarCollapsed}
                    />
                  ))}
                </div>
              )}
              {manage.length > 0 && (
                <div className="space-y-1">
                  {!sidebarCollapsed ? (
                    <p className="px-3 pb-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-site-muted">
                      Manage
                    </p>
                  ) : null}
                  {manage.map((link) => (
                    <NavLink
                      key={link.href}
                      href={link.href}
                      label={link.label}
                      icon={link.icon}
                      active={isActive(pathname, link.href)}
                      compact={sidebarCollapsed}
                    />
                  ))}
                </div>
              )}
            </nav>
          </aside>

          <main className="relative z-0 min-h-0 min-w-0 flex-1 overflow-y-auto bg-dash-bg">
            <div className="px-4 py-5 sm:px-8 sm:py-8">{children}</div>
          </main>
        </div>
      </div>
    </DashboardFeedbackProvider>
  );
}

/** @deprecated Prefer DashboardShell */
export function DashboardSidebar() {
  return null;
}
