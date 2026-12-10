"use client";

import { useActionState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";
import { useTrack } from "@/lib/analytics";
import { submitContactForm } from "./actions";

const initialState = { success: false, message: "", errors: {} as Record<string, string[]> };

export function ContactForm() {
  const [state, formAction, pending] = useActionState(submitContactForm, initialState);
  const track = useTrack();

  // form_error — carries the first invalid field *name* only, never a value.
  useEffect(() => {
    if (state.success) return;
    const fields = Object.keys(state.errors ?? {});
    if (fields.length === 0) return;
    track({ name: "form_error", props: { form: "contact", field: fields[0] } });
  }, [state, track]);

  if (state.success) {
    return (
      <div role="status" aria-live="polite" className="rounded-lg border border-status-success-line bg-status-success-tint p-4 text-center text-status-success-strong">
        <p className="font-semibold">Message Sent!</p>
        <p className="mt-1 text-base">Your message was saved for the branch team to review.</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4" noValidate>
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
        <p role="alert" aria-live="polite" className="text-base text-status-danger-strong">{state.message}</p>
      )}
      <Button
        type="submit"
        variant="primary"
        size="lg"
        loading={pending}
        className="w-full"
      >
        <Send className="h-4 w-4 mr-2" />
        <span>{pending ? "Sending message..." : "Send Message"}</span>
      </Button>
    </form>
  );
}
