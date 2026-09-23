import type { NextAuthConfig } from "next-auth";

type AppRole = "member" | "officer" | "admin";

function roleFromToken(token: unknown): AppRole {
  const role =
    token && typeof token === "object" && "role" in token
      ? (token as { role?: unknown }).role
      : undefined;
  if (role === "admin" || role === "officer" || role === "member") return role;
  return "member";
}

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
    /** Copy custom JWT claims into the session shape middleware/UI expect. */
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "";
        session.user.role = roleFromToken(token);
      }
      return session;
    },
    authorized({ auth, request }) {
      const path = request.nextUrl.pathname;
      if (path.startsWith("/dashboard")) {
        const role = auth?.user?.role as AppRole | undefined;
        // Officers + admins only — members with a session stay out of the CMS
        return role === "officer" || role === "admin";
      }
      return true;
    },
  },
} satisfies NextAuthConfig;
