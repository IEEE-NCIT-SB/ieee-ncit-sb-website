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
      <div className="bg-slate-800 border border-slate-700/60 p-5 rounded-xl text-center space-y-2 animate-fadeIn">
        <CheckCircle className="h-7 w-7 text-emerald-500 mx-auto" />
        <h4 className="font-bold text-sm">Successfully Subscribed!</h4>
        <p className="text-[10px] text-slate-300">
          You're on the list. Keep an eye out for our quarterly newsletters.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubscribe} className="space-y-3">
      <div className="relative">
        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="email"
          required
          placeholder="Enter your email address..."
          value={newsletterEmail}
          onChange={(e) => setNewsletterEmail(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-ieee-cyan focus:border-ieee-cyan"
        />
      </div>
      <button
        type="submit"
        className="w-full bg-ieee-blue hover:bg-ieee-cyan text-white hover:text-slate-950 py-2.5 rounded-xl text-xs font-bold font-display transition-all duration-300 shadow cursor-pointer"
      >
        Subscribe Newsletter
      </button>
    </form>
  );
}
