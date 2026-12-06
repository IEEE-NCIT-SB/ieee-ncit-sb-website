import type { Metadata } from "next";
import { resolveSite } from "@/lib/tenant/resolve";
import { getContactContent } from "@/lib/site-content";
import { siteOverrides } from "@/site/overrides";
import { ContactForm } from "./contact-form";
import { JsonLdScript } from "@/components/seo/json-ld";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { absoluteSiteUrl } from "@/lib/site-url";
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
import { ui } from "@/lib/design";
import { PageIntro } from "@/components/marketing/page-intro";

const site = resolveSite();
const initialContact = getContactContent(site);

export const metadata: Metadata = {
  title: initialContact.metadata.title,
  description: initialContact.metadata.description,
};

export default function ContactPage() {
  const currentSite = resolveSite();
  const content = getContactContent(currentSite);
  const IntroComponent = siteOverrides.PageIntro ?? PageIntro;

  if (!currentSite.features.enableContactForm) {
    redirect("/");
  }

  const socials = [
    {
      icon: Instagram,
      link: site.identity.social.instagram,
      label: "Instagram",
    },
    {
      icon: Linkedin,
      link: site.identity.social.linkedin,
      label: "LinkedIn",
    },
    {
      icon: Twitter,
      link: site.identity.social.twitter,
      label: "Twitter / X",
    },
    {
      icon: Github,
      link: site.identity.social.github,
      label: "GitHub",
    },
  ];
  const campusMapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${site.identity.college.fullName}, ${site.identity.college.location}`,
  )}`;

  const breadcrumbLd = breadcrumbJsonLd([
    { name: "Home", url: absoluteSiteUrl("") },
    { name: "Contact", url: absoluteSiteUrl("contact") },
  ]);

  return (
    <div className="w-full bg-body min-h-screen">
      <JsonLdScript data={breadcrumbLd} />
      <IntroComponent
        eyebrow={content.intro.eyebrow}
        title={content.intro.title}
        description={content.intro.description}
      />

      {/* 2. Main Content Grid */}
      <section className="border-b border-site-line bg-body py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Branch contact details */}
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-2xl border border-site-line bg-site-canvas p-6 shadow-2xs sm:p-7">
                <h2 className="mb-6 font-display text-2xl font-bold text-site-ink">
                  {content.infoHeading}
                </h2>

                <div className="space-y-5">
                  {/* Address */}
                  <div className="flex items-start gap-3.5">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-ieee-blue">
                      <MapPin aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-xs font-semibold text-site-muted">
                        Campus
                      </h3>
                      <p className="mt-0.5 text-base font-semibold leading-snug text-site-ink">
                        {site.identity.college.fullName}
                      </p>
                      <p className="text-sm text-site-muted">{site.identity.contact.address}</p>
                    </div>
                  </div>

                  {/* Email */}
                  <div className="flex items-start gap-3.5">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-ieee-blue">
                      <Mail aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-xs font-semibold text-site-muted">
                        Email
                      </h3>
                      <a
                        href={`mailto:${site.identity.contact.email}`}
                        className="mt-0.5 block text-base font-semibold text-ieee-blue hover:underline"
                      >
                        {site.identity.contact.email}
                      </a>
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="flex items-start gap-3.5">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-ieee-blue">
                      <Phone aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-xs font-semibold text-site-muted">
                        Campus telephone
                      </h3>
                      <a
                        href={`tel:${site.identity.contact.phone}`}
                        className="mt-0.5 inline-flex items-center text-base font-semibold text-ieee-blue hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan"
                      >
                        {site.identity.contact.phone}
                      </a>
                    </div>
                  </div>
                </div>

                {/* Social channels */}
                {socials.some((soc) => soc.link) ? (
                  <div className="mt-6 border-t border-site-line pt-5">
                    <h3 className="mb-3 text-xs font-semibold text-site-muted">Connect on social media</h3>
                    <div className="flex flex-wrap items-center gap-2.5">
                      {socials.map((soc) => {
                        const Icon = soc.icon;
                        if (!soc.link) return null;
                        return (
                          <a
                            key={soc.label}
                            href={soc.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={ui.chip}
                            aria-label={soc.label}
                          >
                            <Icon className="h-4 w-4 text-ieee-blue" aria-hidden="true" />
                            <span>{soc.label}</span>
                          </a>
                        );
                      })}
                    </div>
                  </div>
                ) : null}

                <div className="mt-6 border-t border-site-line pt-5">
                  <a
                    href={campusMapHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={ui.chip}
                  >
                    <MapPin aria-hidden="true" className="h-4 w-4 text-ieee-blue" />
                    <span>Open {site.identity.college.name} in Google Maps</span>
                    <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 text-site-muted" />
                  </a>
                </div>
              </div>
            </div>

            {/* Contact inquiry form */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-site-line bg-white p-6 shadow-xs sm:p-8">
                <div className="mb-6">
                  <h2 className="font-display text-2xl font-bold text-ieee-navy sm:text-3xl">
                    {content.formTitle}
                  </h2>
                  <p className="mt-2 text-base text-site-muted">
                    {content.formDescription}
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
