import { Resend } from "resend";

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
  const html = `
    <h2>New Contact Form Submission</h2>
    <p><strong>Name:</strong> ${data.name}</p>
    <p><strong>Email:</strong> ${data.email}</p>
    <p><strong>Subject:</strong> ${data.subject}</p>
    <p><strong>Message:</strong></p>
    <p>${data.message}</p>
  `;

  return sendEmail({
    to: process.env.ADMIN_EMAIL || "ieee@ncit.edu.np",
    subject: `[IEEE NCIT] Contact: ${data.subject}`,
    html,
  });
}

export async function sendEventRegistrationConfirmation(email: string, eventTitle: string) {
  const html = `
    <h2>Registration Confirmed!</h2>
    <p>You have successfully registered for <strong>${eventTitle}</strong>.</p>
    <p>We look forward to seeing you there!</p>
  `;

  return sendEmail({
    to: email,
    subject: `Registration Confirmed: ${eventTitle}`,
    html,
  });
}
