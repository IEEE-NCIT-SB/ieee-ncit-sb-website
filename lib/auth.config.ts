import Google from "next-auth/providers/google";
import Resend from "next-auth/providers/resend";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { accounts, sessions, users, verificationTokens } from "@/lib/db/schema";
import { clubConfig } from "@/config/club.config";
import { sendEmail } from "@/lib/email";
import type { NextAuthConfig } from "next-auth";
import type { Provider } from "next-auth/providers";

function isAllowedEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const domains = clubConfig.auth.allowedDomains;
  if (!domains.length) return true;
  const domain = email.split("@")[1]?.toLowerCase();
  return !!domain && (domains as readonly string[]).includes(domain);
}

const providers: Provider[] = [
  Resend({
    // Placeholder allowed when unset — sendVerificationRequest logs the link locally
    apiKey: process.env.RESEND_API_KEY || process.env.AUTH_RESEND_KEY || "dev-no-resend-key",
    from: process.env.EMAIL_FROM || "IEEE NCIT <noreply@ncit.edu.np>",
    async sendVerificationRequest({ identifier, url }) {
      const email = identifier.toLowerCase().trim();
      if (!isAllowedEmail(email)) {
        throw new Error("Email domain is not allowed");
      }

      const html = `
        <div style="font-family: Figtree, Helvetica, Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #1c1917;">
          <p style="font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: #00629B; font-weight: 700;">IEEE NCIT</p>
          <h1 style="font-size: 22px; color: #002855; margin: 8px 0 16px;">Sign in to your account</h1>
          <p style="font-size: 14px; line-height: 1.5; color: #57534e;">
            Click the button below to finish signing in. This link expires shortly and can only be used once.
          </p>
          <p style="margin: 28px 0;">
            <a href="${url}" style="display:inline-block;background:#00629B;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:10px;font-weight:600;font-size:14px;">
              Sign in with email
            </a>
          </p>
          <p style="font-size: 12px; color: #78716c; line-height: 1.5;">
            If you did not request this email, you can ignore it.<br/>
            Or open this URL:<br/>
            <span style="word-break: break-all;">${url}</span>
          </p>
        </div>
      `;

      if (!process.env.RESEND_API_KEY && !process.env.AUTH_RESEND_KEY) {
        console.info("\n[auth] Magic link for", email, "\n", url, "\n");
        return;
      }

      await sendEmail({
        to: email,
        subject: "Sign in to IEEE NCIT",
        html,
      });
    },
  }),
];

if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
  providers.push(
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  );
}

export const authConfig: NextAuthConfig = {
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
  }),
  session: { strategy: "database" },
  providers,
  callbacks: {
    async signIn({ account, profile, user }) {
      if (account?.provider === "resend") {
        return isAllowedEmail(user.email);
      }
      if (account?.provider === "google") {
        return isAllowedEmail(profile?.email ?? user.email);
      }
      return true;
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
