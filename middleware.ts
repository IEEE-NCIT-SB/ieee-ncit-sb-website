import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { edgeAuthConfig } from "@/lib/auth/edge";

type AppRole = "member" | "officer" | "admin";

/**
 * Edge middleware — JWT-only config (no Drizzle / Postgres).
 * Protects /dashboard* (officers + admins only) and /profile (any signed-in user).
 * Unauthenticated users on protected routes are redirected to /login
 * with a `callbackUrl` so they can return after signing in.
 */
const { auth } = NextAuth(edgeAuthConfig);

export default auth((req) => {
  const { nextUrl } = req;
  const path = nextUrl.pathname;

  const isDashboard = path.startsWith("/dashboard");
  const isProfile = path === "/profile";

  if (!isDashboard && !isProfile) {
    return NextResponse.next();
  }

  const role = req.auth?.user?.role as AppRole | undefined;

  if (isDashboard) {
    // Officers + admins only — members with a session stay out of the CMS
    if (role === "officer" || role === "admin") {
      return NextResponse.next();
    }
  } else if (isProfile && req.auth) {
    return NextResponse.next();
  }

  // Not authorized — redirect to login with callbackUrl preserved
  const loginUrl = new URL("/login", nextUrl.origin);
  loginUrl.searchParams.set("callbackUrl", path + nextUrl.search);
  return NextResponse.redirect(loginUrl);
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|logo.svg|parent-logo.svg|api/health).*)"],
};
