import NextAuth from "next-auth";
import { edgeAuthConfig } from "@/lib/auth/edge";

/**
 * Edge middleware — JWT-only config (no Drizzle / Postgres).
 * Protects /dashboard*; everything else passes through.
 */
export const { auth: middleware } = NextAuth(edgeAuthConfig);

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|logo.svg|parent-logo.svg|api/health).*)"],
};
