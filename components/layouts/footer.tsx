import Link from "next/link";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Facebook,
  Github,
  Instagram,
  Linkedin,
  Lock,
  Mail,
  MapPin,
  Phone,
  Twitter,
  Youtube,
  type LucideIcon,
} from "lucide-react";
import BranchLogo from "@/components/branding/BranchLogo";
import { clubConfig } from "@/config/club.config";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { MailingListForm } from "@/components/marketing/mailing-list-form";
import type { ResolvedSite } from "@/lib/tenant/types";

type FooterItem = { label: string; href: string };

/**
 * Maps `clubConfig.ieeeChrome.socials[].icon` to a Lucide icon. IEEE corporate
 * social data lives in config (not inline here) so a fork can override it.
 */
const SOCIAL_ICONS: Record<string, LucideIcon> = {
  twitter: Twitter,
  facebook: Facebook,
  linkedin: Linkedin,
  youtube: Youtube,
  instagram: Instagram,
  github: Github,
};

function FooterNavColumn({
  heading,
  ariaLabel,
  items,
}: {
  heading: string;
  ariaLabel: string;
  items: FooterItem[];
}) {
  const linkClass =
    "group inline-flex items-center gap-1.5 rounded py-1 text-sm text-white/85 decoration-ieee-cyan/70 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan";

  return (
    <nav aria-label={ariaLabel} className="space-y-4">
      <h3 className="border-b border-white/10 pb-2.5 font-display text-xs font-bold uppercase tracking-[0.12em] text-ieee-cyan">
        {heading}
      </h3>
      <ul className="m-0 mt-4 list-none space-y-1.5 p-0">
        {items.map((item) => (
          <li key={item.label}>
            {item.href.startsWith("http") ? (
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                <span>{item.label}</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 shrink-0 text-ieee-cyan/80 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            ) : (
              <TrackedLink
                href={item.href}
                event={{ name: "nav_click", props: { item: item.label } }}
                className={linkClass}
              >
                {item.label}
              </TrackedLink>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer(props: {
  site: ResolvedSite;
  quickLinks?: FooterItem[];
  resources?: FooterItem[];
}) {
  const { site } = props;
  const year = new Date().getFullYear();

  const quickLinks: FooterItem[] =
    props.quickLinks && props.quickLinks.length > 0
      ? props.quickLinks
      : [...clubConfig.navigation.footer.quickLinks];

  const resources: FooterItem[] =
    props.resources && props.resources.length > 0
      ? props.resources
      : [...clubConfig.navigation.footer.resources];

  const corporateLinks = site.chrome.corporate;
  const socials = site.chrome.socials;
  const { identity, branding, strings } = site;

  const socialLinks = [
    { key: "facebook", label: "Facebook", href: identity.social.facebook, Icon: Facebook },
    { key: "instagram", label: "Instagram", href: identity.social.instagram, Icon: Instagram },
    { key: "linkedin", label: "LinkedIn", href: identity.social.linkedin, Icon: Linkedin },
    { key: "twitter", label: "Twitter / X", href: identity.social.twitter, Icon: Twitter },
    { key: "github", label: "GitHub", href: identity.social.github, Icon: Github },
  ].filter((entry) => entry.href);

  const showPillSocials = socialLinks.length <= 2;

  return (
    <footer className="w-full">
      {site.features.enableNewsletter ? (
        <section
          aria-label="Mailing list signup"
          className="border-t border-site-line bg-site-tint text-site-ink"
        >
          <MailingListForm source="footer" branchName={identity.shortName} />
        </section>
      ) : null}

      {/* Brand Accent Rule */}
      <div
        aria-hidden="true"
        className="h-1 w-full bg-gradient-to-r from-ieee-blue via-ieee-cyan to-ieee-blue"
      />

      {/* 1. Branch Primary Footer */}
      <div className="bg-ieee-navy text-white">
        <div className="mx-auto max-w-7xl px-4 pb-8 pt-12 sm:px-6 sm:pt-16 lg:px-8">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-10">
            {/* Branch Identity & Socials */}
            <div className="space-y-5 sm:col-span-2 lg:col-span-1">
              <Link
                href="/"
                className="group inline-flex items-center gap-3.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ieee-cyan"
              >
                <BranchLogo className="h-12 w-12 shrink-0 rounded-full bg-white p-1.5 ring-2 ring-white/15" />
                <div>
                  <p className="m-0 font-display text-lg font-bold leading-snug text-white">
                    {identity.name}
                  </p>
                  <p className="m-0 mt-0.5 text-xs text-white/80">
                    {identity.college.fullName}
                  </p>
                </div>
              </Link>

              <p className="m-0 max-w-md text-base leading-relaxed text-white/85">
                {strings.footerTagline}
              </p>

              <div className="flex flex-wrap gap-2 text-xs">
                <span className="rounded-md border border-ieee-cyan/35 bg-white/5 px-2.5 py-1 font-mono text-ieee-cyan">
                  Branch Code: {identity.branch.code}
                </span>
                <span className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-white/90">
                  {identity.branch.region}
                </span>
                {identity.branch.section ? (
                  <span className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-white/90">
                    {identity.branch.section}
                  </span>
                ) : null}
              </div>

              {socialLinks.length > 0 ? (
                <div className="pt-1">
                  <p className="m-0 mb-2.5 text-xs font-semibold uppercase tracking-wider text-white/80">
                    Connect With Us
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {socialLinks.map(({ key, label, href, Icon }) =>
                      showPillSocials ? (
                        <a
                          key={key}
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-ieee-cyan hover:bg-ieee-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan"
                          aria-label={label}
                        >
                          <Icon className="h-4 w-4 text-ieee-cyan" aria-hidden="true" />
                          <span>{label}</span>
                        </a>
                      ) : (
                        <a
                          key={key}
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:border-ieee-cyan hover:bg-ieee-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan"
                          title={label}
                          aria-label={label}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </a>
                      ),
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Quick Links */}
            <FooterNavColumn
              heading="Quick Links"
              ariaLabel="Quick links"
              items={quickLinks}
            />

            {/* Resources */}
            <FooterNavColumn
              heading="Resources"
              ariaLabel="Resources"
              items={resources}
            />

            {/* Campus & Contact */}
            <div className="sm:col-span-2 lg:col-span-1">
              <h3 className="border-b border-white/10 pb-2.5 font-display text-xs font-bold uppercase tracking-[0.12em] text-ieee-cyan">
                Contact
              </h3>
              <div className="mt-4 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-ieee-cyan">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 leading-snug">
                    <p className="m-0 font-medium text-white">
                      {identity.contact.address}
                    </p>
                    <p className="m-0 mt-0.5 text-xs text-white/80">
                      {strings.campusName}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-ieee-cyan">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <a
                    href={`mailto:${identity.contact.email}`}
                    className="min-w-0 break-all rounded font-medium text-white transition-colors hover:text-ieee-cyan hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan"
                  >
                    {identity.contact.email}
                  </a>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-ieee-cyan">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="m-0 text-xs text-white/80">Campus telephone</p>
                    <a
                      href={`tel:${identity.contact.phone}`}
                      className="rounded font-medium text-white transition-colors hover:text-ieee-cyan hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan"
                    >
                      {identity.contact.phone}
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <Link
                  href="/contact"
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition-colors hover:border-ieee-cyan hover:bg-ieee-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan"
                >
                  <span>Send a message</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          {/* Sub-bar */}
          <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="m-0 text-xs text-white/80">
              {strings.affiliationLine}
            </p>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <Link
                href="/login"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/85 transition-colors hover:border-ieee-cyan hover:bg-ieee-blue hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan"
              >
                <Lock className="h-3.5 w-3.5 text-ieee-cyan" aria-hidden="true" />
                <span>Officer Sign In</span>
              </Link>
              <a
                href="#top"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white/85 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan"
              >
                <span>Back to top</span>
                <ArrowUp className="h-3.5 w-3.5 text-ieee-cyan" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Official IEEE Corporate Footer Bar */}
      <div
        className="relative overflow-hidden bg-ieee-blue text-white"
        style={{
          backgroundImage: `url(${branding.footerBackground})`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "100% center",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ieee-blue/95 via-ieee-blue/85 to-ieee-blue/70"
        />
        <div className="relative mx-auto max-w-7xl px-4 pb-6 pt-8 sm:px-6 sm:pt-10 lg:px-8">
          <nav aria-label="IEEE site links">
            <ul className="m-0 mb-6 flex list-none flex-wrap items-center gap-x-4 gap-y-2 p-0 sm:mb-8 sm:gap-x-3">
              {corporateLinks.map((link, i) => (
                <li key={link.href} className="flex items-center gap-x-3">
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center rounded font-sans text-xs font-bold uppercase leading-tight tracking-wide text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan sm:min-h-0"
                  >
                    {link.label}
                  </a>
                  {i < corporateLinks.length - 1 ? (
                    <span
                      aria-hidden="true"
                      className="hidden text-white/75 sm:inline"
                    >
                      |
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-3xl font-sans text-xs leading-[22px] text-white">
              {/* text-white is required on the <p> itself — the Astryx reset sets
                  :where(p) { color: var(--color-text-primary) }, which would
                  otherwise override the inherited white and drop contrast
                  on the IEEE Blue bar. */}
              <p className="m-0 text-white">
                &copy; Copyright {year} IEEE &ndash; All rights reserved. Use of this
                website signifies your agreement to the IEEE Terms and
                Conditions.
                <br />A public charity, IEEE is the world&apos;s largest
                technical professional organization dedicated to advancing
                technology for the benefit of humanity.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-3 sm:justify-end sm:gap-x-5">
              <span className="w-full text-xs font-semibold uppercase tracking-wide text-white sm:w-auto">
                Follow IEEE
              </span>
              <a
                href="https://ieee-collabratec.ieee.org/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="IEEE Collabratec"
                className="inline-flex min-h-10 items-center rounded font-sans text-xs font-bold uppercase tracking-wide text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan sm:min-h-0"
              >
                Collabratec
              </a>
              <div className="flex items-center gap-1 sm:gap-1.5">
                {socials.map(({ label, href, icon }) => {
                  const Icon = SOCIAL_ICONS[icon];
                  if (!Icon) return null;
                  return (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan"
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
