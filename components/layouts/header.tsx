import { clubConfig } from "@/config/club.config";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { canAccessDashboard } from "@/lib/rbac";

export async function Header() {
  const session = await auth();
  const userRole = session?.user?.role as "member" | "officer" | "admin" | undefined;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold text-primary-500">{clubConfig.shortName}</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {clubConfig.navigation.header.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-gray-600 transition-colors hover:text-primary-500"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          {session?.user ? (
            <>
              {canAccessDashboard(userRole) && (
                <Link
                  href="/dashboard"
                  className="rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-600"
                >
                  Dashboard
                </Link>
              )}
              <Link
                href="/api/auth/signout"
                className="text-sm font-medium text-gray-600 hover:text-gray-900"
              >
                Sign Out
              </Link>
            </>
          ) : (
            <Link
              href="/api/auth/signin"
              className="rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-600"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
