"use client";

import React, { useState } from "react";
import { Mail, CheckCircle } from "lucide-react";

export function NewsletterForm() {
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.trim() === "") return;
    setSubscribed(true);
    setNewsletterEmail("");
    setTimeout(() => {
      setSubscribed(false);
    }, 5000);
  };

  if (subscribed) {
    return (
      <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
        <CheckCircle className="mx-auto h-7 w-7 text-emerald-600" />
        <h4 className="text-sm font-bold text-stone-800">Successfully Subscribed!</h4>
        <p className="text-xs text-stone-600">
          You&apos;re on the list. Keep an eye out for our quarterly newsletters.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubscribe} className="space-y-3">
      <div className="relative">
        <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
        <input
          type="email"
          required
          placeholder="Enter your email address..."
          value={newsletterEmail}
          onChange={(e) => setNewsletterEmail(e.target.value)}
          className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pl-10 pr-4 text-xs text-stone-800 placeholder:text-stone-400 focus:border-ieee-blue focus:outline-none focus:ring-1 focus:ring-ieee-blue"
        />
      </div>
      <button
        type="submit"
        className="w-full cursor-pointer rounded-xl bg-ieee-blue py-2.5 font-display text-xs font-bold text-white shadow transition hover:bg-ieee-navy"
      >
        Subscribe Newsletter
      </button>
    </form>
  );
}
