import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe Auth.js config (no DB / adapter / Node-only modules).
 * Used by middleware so session checks don't hit Postgres on the Edge runtime.
 */
export const edgeAuthConfig = {
  providers: [],
  trustHost: true,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
    error: "/login",
    verifyRequest: "/login?verify=1",
  },
  callbacks: {
    authorized({ auth, request }) {
      const path = request.nextUrl.pathname;
      if (path.startsWith("/dashboard")) {
        return !!auth?.user;
      }
      return true;
    },
  },
} satisfies NextAuthConfig;
