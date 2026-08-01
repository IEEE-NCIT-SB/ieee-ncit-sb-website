"use client";

import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { AppShell } from "@astryxdesign/core/AppShell";
import { SideNav } from "@astryxdesign/core/SideNav";
import { SideNavHeading } from "@astryxdesign/core/SideNav";
import { SideNavItem } from "@astryxdesign/core/SideNav";
import { SideNavSection } from "@astryxdesign/core/SideNav";
import { canAccessDashboard, isAdmin } from "@/lib/rbac";

const links = [
  { href: "/dashboard", label: "Overview", roles: ["officer", "admin"] as const },
  { href: "/dashboard/pages", label: "Pages", roles: ["officer", "admin"] as const },
  { href: "/dashboard/posts", label: "Blog Posts", roles: ["officer", "admin"] as const },
  { href: "/dashboard/events", label: "Events", roles: ["officer", "admin"] as const },
  { href: "/dashboard/team", label: "Team", roles: ["officer", "admin"] as const },
  { href: "/dashboard/media", label: "Media", roles: ["officer", "admin"] as const },
  { href: "/dashboard/gallery", label: "Gallery", roles: ["officer", "admin"] as const },
  { href: "/dashboard/menus", label: "Menus", roles: ["officer", "admin"] as const },
  { href: "/dashboard/homepage", label: "Homepage", roles: ["officer", "admin"] as const },
  { href: "/dashboard/messages", label: "Messages", roles: ["officer", "admin"] as const },
  { href: "/dashboard/members", label: "Members", roles: ["officer", "admin"] as const },
  { href: "/dashboard/settings", label: "Settings", roles: ["admin"] as const },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = session?.user?.role as "member" | "officer" | "admin" | undefined;

  const visible = links.filter((link) => {
    if (link.roles.includes("admin") && link.roles.length === 1) return isAdmin(role);
    return canAccessDashboard(role);
  });

  const contentLinks = visible.filter((l) =>
    ["/dashboard/pages", "/dashboard/posts", "/dashboard/events", "/dashboard/team", "/dashboard/media", "/dashboard/gallery", "/dashboard/menus", "/dashboard/homepage"].includes(l.href),
  );
  const manageLinks = visible.filter((l) =>
    ["/dashboard/messages", "/dashboard/members", "/dashboard/settings"].includes(l.href),
  );

  const sideNav = (
    <SideNav
      header={<SideNavHeading heading="CMS Admin" />}
      resizable={{ defaultWidth: 240, minWidth: 200, maxWidth: 320, autoSaveId: "ieee-cms-nav" }}
    >
      <SideNavSection title="Overview">
        <SideNavItem
          label="Dashboard"
          href="/dashboard"
          isSelected={pathname === "/dashboard"}
        />
      </SideNavSection>

      {contentLinks.length > 0 && (
        <SideNavSection title="Content">
          {contentLinks.map((link) => (
            <SideNavItem
              key={link.href}
              label={link.label}
              href={link.href}
              isSelected={pathname === link.href || pathname.startsWith(link.href + "/")}
            />
          ))}
        </SideNavSection>
      )}

      {manageLinks.length > 0 && (
        <SideNavSection title="Manage">
          {manageLinks.map((link) => (
            <SideNavItem
              key={link.href}
              label={link.label}
              href={link.href}
              isSelected={pathname === link.href || pathname.startsWith(link.href + "/")}
            />
          ))}
        </SideNavSection>
      )}
    </SideNav>
  );

  return (
    <div className="min-h-[calc(100vh-10.75rem)]">
      <AppShell variant="section" sideNav={sideNav} contentPadding={4} height="fill">
        {children}
      </AppShell>
    </div>
  );
}

/** @deprecated Prefer DashboardShell */
export function DashboardSidebar() {
  return null;
}
