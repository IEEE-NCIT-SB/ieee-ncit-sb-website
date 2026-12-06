import { Resend } from "resend";

const HTML_ESCAPE_RE = /[&<>"']/g;
const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Escape untrusted text before interpolating it into HTML email templates. */
export function escapeHtml(value: string): string {
  return value.replace(HTML_ESCAPE_RE, (ch) => HTML_ESCAPE_MAP[ch] ?? ch);
}

function getResend() {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("Missing RESEND_API_KEY environment variable");
  }
  return new Resend(process.env.RESEND_API_KEY);
}

type SendEmailParams = {
  to: string | string[];
  subject: string;
  html: string;
  from?: string;
};

export async function sendEmail({ to, subject, html, from }: SendEmailParams) {
  const resend = getResend();
  return resend.emails.send({
    from: from || process.env.EMAIL_FROM || "IEEE NCIT <noreply@ncit.edu.np>",
    to: Array.isArray(to) ? to : [to],
    subject,
    html,
  });
}

export async function sendContactNotification(data: { name: string; email: string; subject: string; message: string }) {
  const safeName = escapeHtml(data.name);
  const safeEmail = escapeHtml(data.email);
  const safeSubject = escapeHtml(data.subject);
  const safeMessage = escapeHtml(data.message).replace(/\r?\n/g, "<br />");

  const html = `
    <h2>New Contact Form Submission</h2>
    <p><strong>Name:</strong> ${safeName}</p>
    <p><strong>Email:</strong> ${safeEmail}</p>
    <p><strong>Subject:</strong> ${safeSubject}</p>
    <p><strong>Message:</strong></p>
    <p>${safeMessage}</p>
  `;

  return sendEmail({
    to: process.env.ADMIN_EMAIL || "ieee@ncit.edu.np",
    subject: `[IEEE NCIT] Contact: ${data.subject.replace(/[\r\n]+/g, " ")}`,
    html,
  });
}

export async function sendEventRegistrationConfirmation(email: string, eventTitle: string) {
  const safeTitle = escapeHtml(eventTitle);
  const html = `
    <h2>Registration Confirmed!</h2>
    <p>You have successfully registered for <strong>${safeTitle}</strong>.</p>
    <p>We look forward to seeing you there!</p>
  `;

  return sendEmail({
    to: email,
    subject: `Registration Confirmed: ${eventTitle.replace(/[\r\n]+/g, " ")}`,
    html,
  });
}
