import type { Metadata } from "next";
import { clubConfig } from "@/config/club.config";
import { ContactForm } from "./contact-form";
import {
  Mail,
  Phone,
  MapPin,
  Instagram,
  Linkedin,
  Twitter,
  Github,
  Building2,
  Clock,
  Send,
} from "lucide-react";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Contact Branch | IEEE NCIT Student Branch",
  description:
    "Get in touch with the IEEE NCIT Student Branch leadership, committee chairs, or counselors.",
};

export default function ContactPage() {
  if (!clubConfig.features.enableContactForm) {
    redirect("/");
  }

  const socials = [
    {
      icon: Instagram,
      link: clubConfig.social.instagram,
      label: "Instagram",
      color: "hover:text-pink-600 hover:bg-pink-50 border-stone-200",
    },
    {
      icon: Linkedin,
      link: clubConfig.social.linkedin,
      label: "LinkedIn",
      color: "hover:text-ieee-blue hover:bg-brand-50 border-stone-200",
    },
    {
      icon: Twitter,
      link: clubConfig.social.twitter,
      label: "Twitter / X",
      color: "hover:text-ieee-blue hover:bg-brand-50 border-stone-200",
    },
    {
      icon: Github,
      link: clubConfig.social.github,
      label: "GitHub",
      color: "hover:text-stone-900 hover:bg-stone-100 border-stone-200",
    },
  ];

  return (
    <div className="w-full bg-body min-h-screen">
      {/* 1. Header */}
      <section className="relative overflow-hidden border-b border-stone-200 bg-surface py-20 sm:py-24">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 90% 30%, rgba(0,98,155,0.7) 0%, transparent 45%), linear-gradient(135deg, transparent 60%, rgba(0,181,226,0.3) 100%)",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-ieee-blue sm:text-sm">
              GET IN TOUCH
            </p>
            <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-ieee-navy sm:text-5xl lg:text-6xl">
              Contact the Branch
            </h1>
            <div className="mx-auto my-6 h-1 w-20 rounded bg-ieee-blue" />
            <p className="text-base leading-relaxed text-slate-600 sm:text-lg">
              Have questions regarding student membership, technical workshops, event sponsorships, or collaborative initiatives? Reach out to our executive committee.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Main Content Grid */}
      <section className="border-b border-stone-200 bg-body py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Left Column: Office Details & Campus Map */}
            <div className="space-y-8 lg:col-span-5">
              <div className="rounded-2xl border border-stone-200 bg-white p-7 shadow-sm">
                <h2 className="font-display text-2xl font-bold text-ieee-navy mb-6">
                  Branch Information
                </h2>

                <div className="space-y-6">
                  {/* Address */}
                  <div className="flex items-start space-x-4">
                    <div className="rounded-xl bg-brand-50 p-3 text-ieee-blue shrink-0">
                      <MapPin className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        Campus Office
                      </h3>
                      <p className="mt-1 text-base font-medium text-stone-900 leading-snug">
                        {clubConfig.contact.address}
                      </p>
                      <p className="text-sm text-slate-600">
                        {clubConfig.college.fullName}, Balkumari, Lalitpur, Nepal
                      </p>
                    </div>
                  </div>

                  {/* Email */}
                  <div className="flex items-start space-x-4">
                    <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700 shrink-0">
                      <Mail className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        Official Correspondence
                      </h3>
                      <a
                        href={`mailto:${clubConfig.contact.email}`}
                        className="mt-1 block text-base font-semibold text-ieee-blue hover:underline"
                      >
                        {clubConfig.contact.email}
                      </a>
                      <p className="text-xs text-slate-600 mt-0.5">Response within 24 working hours</p>
                    </div>
                  </div>

                  {/* Hours */}
                  <div className="flex items-start space-x-4">
                    <div className="rounded-xl bg-amber-50 p-3 text-amber-700 shrink-0">
                      <Clock className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        Office Hours & Helpdesk
                      </h3>
                      <p className="mt-1 text-base font-medium text-stone-900">
                        {clubConfig.contact.phone || "+977 (01) 5186046"}
                      </p>
                      <p className="text-sm text-slate-600">Sunday – Friday: 10:00 AM – 4:00 PM NPT</p>
                    </div>
                  </div>
                </div>

                {/* Social channels */}
                <div className="mt-8 border-t border-stone-100 pt-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
                    Connect on Social Media
                  </h3>
                  <div className="flex items-center gap-3">
                    {socials.map((soc) => {
                      const Icon = soc.icon;
                      if (!soc.link) return null;
                      return (
                        <a
                          key={soc.label}
                          href={soc.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`flex h-11 w-11 items-center justify-center rounded-xl border bg-white text-slate-600 shadow-sm transition-all duration-200 hover:scale-105 ${soc.color}`}
                          title={soc.label}
                          aria-label={soc.label}
                        >
                          <Icon className="h-5 w-5" />
                        </a>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Campus Location Card */}
              <div className="relative h-60 overflow-hidden rounded-2xl border border-stone-200 bg-stone-100 shadow-sm">
                <div className="absolute inset-0 bg-brand-50/40">
                  <svg className="h-full w-full opacity-60" xmlns="http://www.w3.org/2000/svg">
                    <line x1="0" y1="80" x2="100%" y2="80" stroke="#fff" strokeWidth="6" />
                    <line x1="0" y1="180" x2="100%" y2="180" stroke="#fff" strokeWidth="12" />
                    <line x1="120" y1="0" x2="120" y2="100%" stroke="#fff" strokeWidth="8" />
                    <line x1="280" y1="0" x2="280" y2="100%" stroke="#fff" strokeWidth="6" />
                    <rect x="0" y="0" width="80" height="100%" fill="#bae6fd" opacity="0.4" />
                    <rect x="150" y="20" width="80" height="50" rx="10" fill="#bbf7d0" opacity="0.6" />
                  </svg>
                </div>

                {/* Campus Pin Indicator */}
                <div className="absolute top-[90px] left-[200px] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                  <div className="flex items-center space-x-1.5 rounded-md border border-white bg-ieee-navy px-3 py-1 text-xs font-bold text-white shadow-md whitespace-nowrap mb-1">
                    <Building2 className="h-3.5 w-3.5 text-ieee-cyan" />
                    <span>{clubConfig.college.name} Campus</span>
                  </div>
                  <div className="absolute -bottom-1 h-4 w-4 animate-ping rounded-full bg-ieee-blue" />
                  <div className="h-3 w-3 rounded-full border-2 border-white bg-ieee-blue shadow-md" />
                </div>

                <div className="absolute bottom-3 right-3 flex items-center space-x-1.5 rounded-lg border border-stone-200 bg-white/95 px-3 py-1.5 text-xs font-semibold text-stone-700 shadow-sm backdrop-blur">
                  <MapPin className="h-4 w-4 text-ieee-blue" />
                  <span>{clubConfig.college.location}</span>
                </div>
              </div>
            </div>

            {/* Right Column: Contact Inquiry Form */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-stone-200 bg-white p-7 sm:p-9 shadow-sm">
                <div className="mb-6">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-ieee-blue">
                    DIRECT INQUIRY
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-bold text-ieee-navy sm:text-3xl">
                    Send Us a Message
                  </h2>
                  <p className="mt-2 text-base text-slate-600">
                    Fill out the form below and our team will direct your inquiry to the appropriate branch officer or committee lead.
                  </p>
                </div>

                <ContactForm />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
