import { sendEmail } from "@/lib/email";
import { isAllowedEmail } from "@/lib/auth/allowed-email";

type MagicLinkParams = {
  identifier: string;
  url: string;
};

/**
 * Send (or log) the Auth.js email magic link.
 * Without RESEND_API_KEY / AUTH_RESEND_KEY the URL is printed to the server console.
 */
export async function sendMagicLinkEmail({ identifier, url }: MagicLinkParams) {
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
}
