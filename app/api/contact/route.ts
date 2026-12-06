import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { contactMessages } from "@/lib/db/schema";
import { contactFormSchema } from "@/lib/validators";
import { sendContactNotification } from "@/lib/email";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "127.0.0.1";

    const { ok, remaining, retryAfterMs } = rateLimit(`contact-api:${ip}`, 3, 60_000);
    if (!ok) {
      const retryAfter = Math.max(1, Math.ceil(retryAfterMs / 1000));
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429, headers: { "Retry-After": String(retryAfter) } },
      );
    }

    const body = await request.json();
    const parsed = contactFormSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid form data", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const [message] = await db
      .insert(contactMessages)
      .values({
        name: parsed.data.name,
        email: parsed.data.email,
        subject: parsed.data.subject,
        message: parsed.data.message,
      })
      .returning();

    await sendContactNotification(parsed.data).catch((err) => {
      console.error("Failed to send contact notification email:", err);
    });

    return NextResponse.json(
      { message: "Your message has been received. We'll get back to you soon.", id: message.id },
      { status: 201, headers: { "X-RateLimit-Remaining": String(remaining) } },
    );
  } catch (error) {
    console.error("Error processing contact form:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
