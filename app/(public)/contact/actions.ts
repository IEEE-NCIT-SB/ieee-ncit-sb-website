"use server";

import { db } from "@/lib/db";
import { contactMessages } from "@/lib/db/schema";
import { contactFormSchema } from "@/lib/validators";
import { sendContactNotification } from "@/lib/email";

type FormState = {
  success: boolean;
  message: string;
  errors: Record<string, string[]>;
};

export async function submitContactForm(_prev: FormState, formData: FormData): Promise<FormState> {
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
    await sendContactNotification(parsed.data);
    return { success: true, message: "Message sent successfully!", errors: {} };
  } catch {
    return { success: false, message: "Something went wrong. Please try again.", errors: {} };
  }
}
