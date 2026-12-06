import Credentials from "next-auth/providers/credentials";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { eq } from "drizzle-orm";
import type { NextAuthConfig } from "next-auth";
import { db } from "@/lib/db";
import { accounts, sessions, users, verificationTokens } from "@/lib/db/schema";
import { verifyPassword } from "@/lib/auth/password";
import { edgeAuthConfig } from "@/lib/auth/edge";
import { rateLimit } from "@/lib/rate-limit";

type AppRole = "member" | "officer" | "admin";

/**
 * Full Auth.js config for Node (API routes + server components).
 * Email/password Credentials for now — magic-link/Resend parked.
 * JWT sessions so Edge middleware can authorize without Postgres.
 */
export const authConfig = {
  ...edgeAuthConfig,
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
  }),
  providers: [
    Credentials({
      id: "credentials",
      name: "Email and Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = String(credentials?.email ?? "")
          .trim()
          .toLowerCase();
        const password = String(credentials?.password ?? "");
        if (!email || !password) return null;

        const limited = rateLimit(`login:${email}`, 10, 15 * 60_000);
        if (!limited.ok) return null;

        const user = await db.query.users.findFirst({
          where: (u, { eq: e }) => e(u.email, email),
        });
        if (!user?.passwordHash || !user.isActive) return null;
        if (!verifyPassword(password, user.passwordHash)) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    ...edgeAuthConfig.callbacks,
    async signIn({ account }) {
      return account?.provider === "credentials";
    },
    async jwt({ token, user }) {
      if (user?.id) {
        token.sub = user.id;
        token.role = (user.role as AppRole) ?? "member";
        token.name = user.name || token.name;
        token.email = user.email || token.email;
        token.picture = user.image || token.picture;
        return token;
      }

      // Refresh role from DB so admin role changes apply without waiting for re-login
      if (token.sub) {
        const dbUser = await db.query.users.findFirst({
          where: (u, { eq: e }) => e(u.id, token.sub!),
          columns: { role: true, name: true, email: true, image: true, isActive: true },
        });
        if (!dbUser || !dbUser.isActive) {
          return null;
        }
        token.role = dbUser.role as AppRole;
        token.name = dbUser.name || token.name;
        token.email = dbUser.email || token.email;
        token.picture = dbUser.image || token.picture;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "";
        session.user.role = (token.role as AppRole) ?? "member";
        if (token.name) session.user.name = token.name as string;
        if (token.email) session.user.email = token.email as string;
        if (token.picture) session.user.image = token.picture as string;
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
} satisfies NextAuthConfig;
