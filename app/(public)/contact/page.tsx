import type { Metadata } from "next";
import { clubConfig } from "@/config/club.config";
import { ContactForm } from "./contact-form";
import {
  Mail,
  MapPin,
  Instagram,
  Linkedin,
  Twitter,
  Github,
  Phone,
  ExternalLink,
} from "lucide-react";
import { redirect } from "next/navigation";
import { PageIntro } from "@/components/marketing/page-intro";

export const metadata: Metadata = {
  title: "Contact the branch",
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
    },
    {
      icon: Linkedin,
      link: clubConfig.social.linkedin,
      label: "LinkedIn",
    },
    {
      icon: Twitter,
      link: clubConfig.social.twitter,
      label: "Twitter / X",
    },
    {
      icon: Github,
      link: clubConfig.social.github,
      label: "GitHub",
    },
  ];
  const campusMapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${clubConfig.college.fullName}, ${clubConfig.college.location}`,
  )}`;

  return (
    <div className="w-full bg-body min-h-screen">
      <PageIntro
        eyebrow="Get in touch"
        title="Contact the branch"
        description="Questions about membership, events, or the branch? Send us a message."
      />

      {/* 2. Main Content Grid */}
      <section className="border-b border-site-line bg-body py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Branch contact details */}
            <div className="space-y-8 lg:col-span-5">
              <div>
                <h2 className="mb-6 font-display text-2xl font-bold text-site-ink">
                  Branch Information
                </h2>

                <div className="space-y-6">
                  {/* Address */}
                  <div className="flex items-start space-x-4">
                    <div className="shrink-0 pt-1 text-site-brand">
                      <MapPin aria-hidden="true" className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold uppercase tracking-wider text-site-muted">
                        Campus
                      </h3>
                      <p className="mt-1 text-base font-medium leading-snug text-site-ink">
                        {clubConfig.college.fullName}
                      </p>
                      <p className="text-sm text-site-muted">{clubConfig.contact.address}</p>
                    </div>
                  </div>

                  {/* Email */}
                  <div className="flex items-start space-x-4">
                    <div className="shrink-0 pt-1 text-site-brand">
                      <Mail aria-hidden="true" className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold uppercase tracking-wider text-site-muted">
                        Email
                      </h3>
                      <a
                        href={`mailto:${clubConfig.contact.email}`}
                        className="mt-1 block text-base font-semibold text-ieee-blue hover:underline"
                      >
                        {clubConfig.contact.email}
                      </a>
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="flex items-start space-x-4">
                    <div className="shrink-0 pt-1 text-site-brand">
                      <Phone aria-hidden="true" className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold uppercase tracking-wider text-site-muted">
                        Campus telephone
                      </h3>
                      <a
                        href={`tel:${clubConfig.contact.phone}`}
                        className="mt-1 inline-flex min-h-11 items-center text-base font-semibold text-ieee-blue hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-accent"
                      >
                        {clubConfig.contact.phone}
                      </a>
                    </div>
                  </div>
                </div>

                {/* Social channels */}
                {socials.some((soc) => soc.link) ? (
                  <div className="mt-8 border-t border-site-line pt-6">
                    <h3 className="mb-3 text-sm font-semibold text-site-muted">Connect on social media</h3>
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
                          className="flex h-10 w-10 items-center justify-center rounded-md text-site-muted transition-colors hover:bg-site-tint hover:text-site-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-accent"
                          title={soc.label}
                          aria-label={soc.label}
                        >
                          <Icon className="h-5 w-5" />
                        </a>
                        );
                      })}
                    </div>
                  </div>
                ) : null}
              </div>

              <a
                href={campusMapHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border-t border-site-line pt-5 text-sm font-semibold text-site-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-site-accent"
              >
                <MapPin aria-hidden="true" className="h-4 w-4" />
                Open {clubConfig.college.name} in Google Maps
                <ExternalLink aria-hidden="true" className="h-4 w-4" />
              </a>
            </div>

            {/* Contact inquiry form */}
            <div className="lg:col-span-7">
              <div>
                <div className="mb-6">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-ieee-blue">
                    CONTACT FORM
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-bold text-ieee-navy sm:text-3xl">
                    Send Us a Message
                  </h2>
                  <p className="mt-2 text-base text-site-muted">
                    Tell us what you need help with and we&apos;ll pass your message to the right branch contact.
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
