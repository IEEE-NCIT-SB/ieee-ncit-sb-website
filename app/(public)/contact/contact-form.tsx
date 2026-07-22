"use client";

import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";
import { submitContactForm } from "./actions";

const initialState = { success: false, message: "", errors: {} as Record<string, string[]> };

export function ContactForm() {
  const [state, formAction, pending] = useActionState(submitContactForm, initialState);

  if (state.success) {
    return (
      <div className="rounded-lg bg-green-50 p-4 text-center text-green-700">
        <p className="font-semibold">Message Sent!</p>
        <p className="mt-1 text-sm">Thank you for reaching out. We&apos;ll get back to you soon.</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <Input
          label="Name"
          name="name"
          placeholder="Your name"
          error={state.errors?.name?.[0]}
          required
        />
      </div>
      <div>
        <Input
          label="Email"
          name="email"
          type="email"
          placeholder="you@example.com"
          error={state.errors?.email?.[0]}
          required
        />
      </div>
      <div>
        <Input
          label="Subject"
          name="subject"
          placeholder="What is this about?"
          error={state.errors?.subject?.[0]}
          required
        />
      </div>
      <div>
        <Textarea
          label="Message"
          name="message"
          placeholder="Your message..."
          error={state.errors?.message?.[0]}
          required
        />
      </div>
      {state.message && !state.success && (
        <p className="text-sm text-red-500">{state.message}</p>
      )}
      <Button
        type="submit"
        loading={pending}
        className="w-full py-3 bg-ieee-blue hover:bg-ieee-navy text-white rounded-xl text-xs font-bold font-display shadow transition-colors flex items-center justify-center space-x-2 cursor-pointer"
      >
        <Send className="h-4 w-4" />
        <span>{pending ? "Sending message..." : "Submit Contact Inquiry"}</span>
      </Button>
    </form>
  );
}
