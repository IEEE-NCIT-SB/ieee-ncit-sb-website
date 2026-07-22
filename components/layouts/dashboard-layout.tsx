"use client";

import { clsx } from "clsx";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { canAccessDashboard } from "@/lib/rbac";
import { useSession } from "next-auth/react";

export function DashboardSidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = session?.user?.role as "member" | "officer" | "admin" | undefined;

  const links = [
    { href: "/dashboard", label: "Overview", roles: ["officer", "admin"] },
    { href: "/dashboard/events", label: "Events", roles: ["officer", "admin"] },
    { href: "/dashboard/posts", label: "Blog Posts", roles: ["officer", "admin"] },
    { href: "/dashboard/members", label: "Members", roles: ["officer", "admin"] },
    { href: "/dashboard/settings", label: "Settings", roles: ["admin"] },
  ];

  return (
    <aside className="w-64 border-r border-gray-200 bg-white">
      <nav className="space-y-1 p-4">
        {links
          .filter((link) => link.roles.some((r) => canAccessDashboard(r as "officer" | "admin")))
          .map((link) => {
            const isActive = pathname === link.href || (link.href !== "/dashboard" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={clsx(
                  "flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary-50 text-primary-700"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
                )}
              >
                {link.label}
              </Link>
            );
          })}
      </nav>
    </aside>
  );
}
