"use server";

import { headers } from "next/headers";
import { db } from "@/lib/db";
import { contactMessages } from "@/lib/db/schema";
import { contactFormSchema } from "@/lib/validators";
import { sendContactNotification } from "@/lib/email";
import { rateLimit } from "@/lib/rate-limit";
import { clubConfig } from "@/config/club.config";

type FormState = {
  success: boolean;
  message: string;
  errors: Record<string, string[]>;
};

export async function submitContactForm(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!clubConfig.features.enableContactForm) {
    return { success: false, message: "Contact form is disabled.", errors: {} };
  }

  const hdrs = await headers();
  const ip = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() || hdrs.get("x-real-ip") || "unknown";
  const limited = rateLimit(`contact:${ip}`, 3, 60_000);
  if (!limited.ok) {
    return {
      success: false,
      message: "Too many requests. Please wait a minute and try again.",
      errors: {},
    };
  }

  const raw = {
    name: formData.get("name") as string,
    email: formData.get("email") as string,
    subject: formData.get("subject") as string,
    message: formData.get("message") as string,
  };

  const parsed = contactFormSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the errors below.",
      errors: Object.fromEntries(
        parsed.error.issues.map((issue) => [String(issue.path[0]), [issue.message]]),
      ),
    };
  }

  try {
    await db.insert(contactMessages).values(parsed.data);
    try {
      await sendContactNotification(parsed.data);
    } catch {
      // Persist message even if email fails
    }
    return { success: true, message: "Message sent successfully!", errors: {} };
  } catch {
    return { success: false, message: "Something went wrong. Please try again.", errors: {} };
  }
}
