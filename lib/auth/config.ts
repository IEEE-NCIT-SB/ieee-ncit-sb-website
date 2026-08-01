import Resend from "next-auth/providers/resend";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { eq } from "drizzle-orm";
import type { NextAuthConfig } from "next-auth";
import { db } from "@/lib/db";
import { accounts, sessions, users, verificationTokens } from "@/lib/db/schema";
import { isAllowedEmail } from "@/lib/auth/allowed-email";
import { sendMagicLinkEmail } from "@/lib/auth/magic-link";

/**
 * Auth.js config — email magic link only (Resend provider).
 * Domain allowlist: `config/club.config.ts` → `auth.allowedDomains`.
 */
export const authConfig: NextAuthConfig = {
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
  }),
  session: { strategy: "database" },
  providers: [
    Resend({
      apiKey: process.env.RESEND_API_KEY || process.env.AUTH_RESEND_KEY || "dev-no-resend-key",
      from: process.env.EMAIL_FROM || "IEEE NCIT <noreply@ncit.edu.np>",
      sendVerificationRequest: sendMagicLinkEmail,
    }),
  ],
  callbacks: {
    async signIn({ account, user }) {
      if (account?.provider === "resend") {
        return isAllowedEmail(user.email);
      }
      return false;
    },
    async session({ session, user }) {
      const dbUser = await db.query.users.findFirst({
        where: (u, { eq: e }) => e(u.id, user.id),
      });
      if (session.user && dbUser) {
        session.user.id = dbUser.id;
        session.user.role = dbUser.role;
        if (!session.user.name) {
          session.user.name = dbUser.name || dbUser.email.split("@")[0];
        }
      }
      return session;
    },
  },
  events: {
    async createUser({ user }) {
      if (user.id && user.email && !user.name) {
        await db
          .update(users)
          .set({ name: user.email.split("@")[0] || user.email })
          .where(eq(users.id, user.id));
      }
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
    verifyRequest: "/login?verify=1",
  },
};
