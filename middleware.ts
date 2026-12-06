import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { edgeAuthConfig } from "@/lib/auth/edge";

type AppRole = "member" | "officer" | "admin";

/**
 * Edge middleware — JWT-only config (no Drizzle / Postgres).
 * Protects /dashboard* (officers + admins only) and /profile (any signed-in user).
 * Unauthenticated users on protected routes are redirected to /login
 * with a `callbackUrl` so they can return after signing in.
 * Authenticated members hitting /dashboard are redirected to /profile (avoiding a login loop).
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

  const userId = req.auth?.user?.id;
  const role = req.auth?.user?.role as AppRole | undefined;

  if (isDashboard) {
    // Officers + admins only — members with a session stay out of the CMS
    if (userId && (role === "officer" || role === "admin")) {
      return NextResponse.next();
    }
    if (userId) {
      return NextResponse.redirect(new URL("/profile", nextUrl.origin));
    }
  } else if (isProfile && userId) {
    return NextResponse.next();
  }

  // Not authenticated — redirect to login with callbackUrl preserved
  const loginUrl = new URL("/login", nextUrl.origin);
  loginUrl.searchParams.set("callbackUrl", path + nextUrl.search);
  return NextResponse.redirect(loginUrl);
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|logo.svg|parent-logo.svg|api/health).*)"],
};
