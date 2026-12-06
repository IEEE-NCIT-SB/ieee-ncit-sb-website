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
            <div className="space-y-8 lg:col-span-5">
              <div>
                <h2 className="mb-6 font-display text-2xl font-bold text-site-ink">
                  {content.infoHeading}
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
                        {site.identity.college.fullName}
                      </p>
                      <p className="text-sm text-site-muted">{site.identity.contact.address}</p>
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
                        href={`mailto:${site.identity.contact.email}`}
                        className="mt-1 block text-base font-semibold text-ieee-blue hover:underline"
                      >
                        {site.identity.contact.email}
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
                        href={`tel:${site.identity.contact.phone}`}
                        className="mt-1 inline-flex min-h-11 items-center text-base font-semibold text-ieee-blue hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-accent"
                      >
                        {site.identity.contact.phone}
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
                Open {site.identity.college.name} in Google Maps
                <ExternalLink aria-hidden="true" className="h-4 w-4" />
              </a>
            </div>

            {/* Contact inquiry form */}
            <div className="lg:col-span-7">
              <div>
                <div className="mb-6">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-ieee-blue">
                    {content.formEyebrow}
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-bold text-ieee-navy sm:text-3xl">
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
