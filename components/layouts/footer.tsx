import Link from "next/link";
import {
  Facebook,
  Instagram,
  Linkedin,
  Twitter,
  Youtube,
  Github,
  Mail,
  MapPin,
  Phone,
  ExternalLink,
} from "lucide-react";
import BranchLogo from "@/components/branding/BranchLogo";
import { clubConfig } from "@/config/club.config";

type FooterItem = { label: string; href: string };

/**
 * IEEE corporate footer links — matched to studentbranches.ieee.org
 */
const IEEE_FOOTER_LINKS = [
  { label: "Home", href: "https://www.ieee.org/" },
  { label: "Sitemap", href: "https://www.ieee.org/sitemap.html" },
  {
    label: "Accessibility",
    href: "https://www.ieee.org/accessibility-statement.html",
  },
  {
    label: "Nondiscrimination Policy",
    href: "https://www.ieee.org/about/corporate/governance/p9-26.html",
  },
  {
    label: "IEEE Ethics Reporting",
    href: "https://secure.ethicspoint.com/domain/media/en/gui/20410/index.html",
  },
  {
    label: "IEEE Privacy Policy",
    href: "https://www.ieee.org/security-privacy.html",
  },
  {
    label: "Terms",
    href: "https://www.ieee.org/about/help/site-terms-conditions.html",
  },
] as const;

const IEEE_SOCIAL = [
  { label: "Twitter", href: "https://twitter.com/IEEEorg", Icon: Twitter },
  {
    label: "Facebook",
    href: "https://www.facebook.com/IEEE.org/",
    Icon: Facebook,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/ieee",
    Icon: Linkedin,
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/user/IEEEorg",
    Icon: Youtube,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/ieeeorg/",
    Icon: Instagram,
  },
] as const;

export function Footer(props: {
  quickLinks?: FooterItem[];
  resources?: FooterItem[];
}) {
  const year = new Date().getFullYear();

  const quickLinks: FooterItem[] =
    props.quickLinks && props.quickLinks.length > 0
      ? props.quickLinks
      : [...clubConfig.navigation.footer.quickLinks];

  const resources: FooterItem[] =
    props.resources && props.resources.length > 0
      ? props.resources
      : [...clubConfig.navigation.footer.resources];

  return (
    <footer className="w-full">
      {/* 1. IEEE NCIT Student Branch Primary Footer */}
      <div className="border-t border-white/15 bg-ieee-navy text-white/80">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:gap-12 lg:grid-cols-12">
            {/* Branch Identity */}
            <div className="col-span-2 space-y-5 lg:col-span-4">
              <Link href="/" className="inline-flex items-center gap-3">
                <BranchLogo className="h-12 w-12 shrink-0 rounded-full bg-white p-1" />
                <div>
                  <p className="font-display text-lg font-bold text-white">
                    {clubConfig.name}
                  </p>
                  <p className="text-xs text-white/65">
                    {clubConfig.college.fullName}
                  </p>
                </div>
              </Link>

              <p className="text-base leading-relaxed text-white/80">
                A student community at NCIT for learning, building, and sharing
                technology.
              </p>

              <div className="flex flex-wrap gap-2 text-xs">
                <span className="rounded bg-white/10 px-2.5 py-1 font-mono text-ieee-cyan border border-white/15">
                  Branch Code: {clubConfig.branch.code}
                </span>
                <span className="rounded bg-white/10 px-2.5 py-1 text-white/80 border border-white/15">
                  {clubConfig.branch.region}
                </span>
              </div>
            </div>

            {/* Quick Links */}
            <div className="space-y-4 lg:col-span-2">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                Quick Links
              </h3>
              <ul className="space-y-2.5 text-sm">
                {quickLinks.map((item) => (
                  <li key={item.label}>
                    {item.href.startsWith("http") ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-white/85 transition-colors hover:text-ieee-cyan"
                      >
                        <span>{item.label}</span>
                        <ExternalLink className="h-3 w-3 opacity-70" />
                      </a>
                    ) : (
                      <Link
                        href={item.href}
                        className="text-white/85 transition-colors hover:text-ieee-cyan"
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Resources */}
            <div className="space-y-4 lg:col-span-3">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                Resources
              </h3>
              <ul className="space-y-2.5 text-sm">
                {resources.map((item) => (
                  <li key={item.label}>
                    {item.href.startsWith("http") ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-white/85 transition-colors hover:text-ieee-cyan"
                      >
                        <span>{item.label}</span>
                        <ExternalLink className="h-3 w-3 opacity-70" />
                      </a>
                    ) : (
                      <Link
                        href={item.href}
                        className="text-white/85 transition-colors hover:text-ieee-cyan"
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Campus Coordinates */}
            <div className="col-span-2 space-y-4 lg:col-span-3">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                Contact
              </h3>
              <div className="space-y-3.5 text-sm">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-1 h-4 w-4 shrink-0 text-ieee-cyan" />
                  <div className="leading-snug">
                    <p className="text-base font-semibold text-white">
                      {clubConfig.contact.address}
                    </p>
                    <p className="mt-0.5 text-xs font-normal text-white/80">
                      {clubConfig.college.fullName}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-ieee-cyan" />
                  <a
                    href={`mailto:${clubConfig.contact.email}`}
                    className="break-all font-medium text-white transition-colors hover:text-ieee-cyan hover:underline"
                  >
                    {clubConfig.contact.email}
                  </a>
                </div>
                <div className="flex items-start gap-2.5">
                  <Phone className="mt-1 h-4 w-4 shrink-0 text-ieee-cyan" />
                  <div className="min-w-0">
                    <p className="text-xs text-white/75">Campus telephone</p>
                    <a
                      href={`tel:${clubConfig.contact.phone}`}
                      className="font-medium text-white transition-colors hover:text-ieee-cyan hover:underline"
                    >
                      {clubConfig.contact.phone}
                    </a>
                  </div>
                </div>
              </div>

              {/* Social Channels */}
              <div className="pt-2">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/65">
                  Connect With Us
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {clubConfig.social.facebook ? (
                    <a
                      href={clubConfig.social.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white/85 transition-colors hover:bg-ieee-blue hover:text-white"
                      title="Facebook"
                      aria-label="Facebook"
                    >
                      <Facebook className="h-4 w-4" />
                    </a>
                  ) : null}
                  {clubConfig.social.instagram ? (
                    <a
                      href={clubConfig.social.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white/85 transition-colors hover:bg-ieee-blue hover:text-white"
                      title="Instagram"
                      aria-label="Instagram"
                    >
                      <Instagram className="h-4 w-4" />
                    </a>
                  ) : null}
                  {clubConfig.social.linkedin ? (
                    <a
                      href={clubConfig.social.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white/85 transition-colors hover:bg-ieee-blue hover:text-white"
                      title="LinkedIn"
                      aria-label="LinkedIn"
                    >
                      <Linkedin className="h-4 w-4" />
                    </a>
                  ) : null}
                  {clubConfig.social.twitter ? (
                    <a
                      href={clubConfig.social.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white/85 transition-colors hover:bg-ieee-blue hover:text-white"
                      title="Twitter / X"
                      aria-label="Twitter / X"
                    >
                      <Twitter className="h-4 w-4" />
                    </a>
                  ) : null}
                  {clubConfig.social.github ? (
                    <a
                      href={clubConfig.social.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white/85 transition-colors hover:bg-ieee-blue hover:text-white"
                      title="GitHub"
                      aria-label="GitHub"
                    >
                      <Github className="h-4 w-4" />
                    </a>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Official IEEE Corporate Footer Bar */}
      <div
        className="relative overflow-hidden bg-ieee-blue text-white"
        style={{
          backgroundImage: "url(/images/ieee/footer-bkg.png)",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "100% center",
        }}
      >
        <div className="relative mx-auto max-w-7xl px-4 pb-5 pt-8 sm:px-6 sm:pt-10 lg:px-8">
          <nav aria-label="IEEE site links">
            <ul className="m-0 mb-6 flex list-none flex-wrap items-center gap-x-4 gap-y-2 p-0 sm:mb-8 sm:gap-x-3">
              {IEEE_FOOTER_LINKS.map((link, i) => (
                <li key={link.href} className="flex items-center gap-x-3">
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center font-sans text-xs font-bold uppercase leading-tight tracking-wide text-white hover:underline sm:px-0 sm:min-h-0"
                  >
                    {link.label}
                  </a>
                  {i < IEEE_FOOTER_LINKS.length - 1 ? (
                    <span
                      aria-hidden="true"
                      className="hidden text-white/70 sm:inline"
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
                  otherwise override the inherited white and drop this line to
                  2.34:1 on the IEEE Blue bar. */}
              <p className="m-0 text-white">
                © Copyright {year} IEEE – All rights reserved. Use of this
                website signifies your agreement to the IEEE Terms and
                Conditions.
                <br />A public charity, IEEE is the world&apos;s largest
                technical professional organization dedicated to advancing
                technology for the benefit of humanity.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-3 sm:justify-end sm:gap-x-6">
              <span className="w-full text-xs font-semibold uppercase tracking-wide sm:w-auto">
                Follow IEEE
              </span>
              <a
                href="https://ieee-collabratec.ieee.org/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="IEEE Collabratec"
                className="font-sans text-xs font-bold uppercase tracking-wide text-white hover:underline"
              >
                Collabratec
              </a>
              <div className="flex items-center gap-1 sm:gap-2">
                {IEEE_SOCIAL.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="inline-flex h-9 w-9 items-center justify-center text-white hover:opacity-80"
                  >
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
