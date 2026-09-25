import Link from "next/link";
import {
  Facebook,
  Instagram,
  Linkedin,
  Twitter,
  Github,
  Mail,
  MapPin,
  Phone,
  ExternalLink,
} from "lucide-react";
import BranchLogo from "@/components/branding/BranchLogo";
import { clubConfig } from "@/config/club.config";

type FooterItem = { label: string; href: string };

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
      <div className="border-t border-slate-800 bg-ieee-navy text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-12">
            {/* Branch Identity */}
            <div className="space-y-5 lg:col-span-4">
              <Link href="/" className="inline-flex items-center gap-3">
                <BranchLogo className="h-12 w-12 shrink-0 rounded-full bg-white p-1" />
                <div>
                  <p className="font-display text-lg font-bold text-white">
                    {clubConfig.name}
                  </p>
                  <p className="text-xs text-slate-400">
                    {clubConfig.college.fullName}
                  </p>
                </div>
              </Link>

              <p className="text-sm leading-relaxed text-slate-300">
                Advancing technology for humanity through student-led engineering workshops,
                hackathons, research publications, and global professional networking at NCIT.
              </p>

              <div className="flex flex-wrap gap-2 text-xs">
                <span className="rounded bg-brand-900/60 px-2.5 py-1 font-mono text-cyan-300 border border-cyan-800/40">
                  Branch Code: {clubConfig.branch.code}
                </span>
                <span className="rounded bg-brand-900/60 px-2.5 py-1 text-slate-300 border border-slate-700">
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
                        className="inline-flex items-center gap-1.5 text-slate-200 transition-colors hover:text-ieee-cyan"
                      >
                        <span>{item.label}</span>
                        <ExternalLink className="h-3 w-3 opacity-70" />
                      </a>
                    ) : (
                      <Link
                        href={item.href}
                        className="text-slate-200 transition-colors hover:text-ieee-cyan"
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
                        className="inline-flex items-center gap-1.5 text-slate-200 transition-colors hover:text-ieee-cyan"
                      >
                        <span>{item.label}</span>
                        <ExternalLink className="h-3 w-3 opacity-70" />
                      </a>
                    ) : (
                      <Link
                        href={item.href}
                        className="text-slate-200 transition-colors hover:text-ieee-cyan"
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Campus Coordinates */}
            <div className="space-y-4 lg:col-span-3">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                Branch Office
              </h3>
              <div className="space-y-3.5 text-sm">
                <div className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 shrink-0 text-cyan-400 mt-1" />
                  <div className="leading-snug">
                    <p className="font-semibold text-white">
                      {clubConfig.contact.address}
                    </p>
                    <p className="mt-0.5 text-xs font-normal text-slate-300">
                      {clubConfig.college.fullName}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-cyan-400" />
                  <a
                    href={`mailto:${clubConfig.contact.email}`}
                    className="font-medium text-white transition-colors hover:text-cyan-300 hover:underline"
                  >
                    {clubConfig.contact.email}
                  </a>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-cyan-400" />
                  <a
                    href={`tel:${clubConfig.contact.phone}`}
                    className="font-medium text-white transition-colors hover:text-cyan-300 hover:underline"
                  >
                    {clubConfig.contact.phone}
                  </a>
                </div>
              </div>

              {/* Social Channels */}
              <div className="pt-2">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Connect With Us
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {clubConfig.social.facebook ? (
                    <a
                      href={clubConfig.social.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-slate-300 transition-colors hover:bg-ieee-blue hover:text-white"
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
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-slate-300 transition-colors hover:bg-ieee-blue hover:text-white"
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
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-slate-300 transition-colors hover:bg-ieee-blue hover:text-white"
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
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-slate-300 transition-colors hover:bg-ieee-blue hover:text-white"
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
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-slate-300 transition-colors hover:bg-ieee-blue hover:text-white"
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

          {/* Bottom Bar: Copyright & Attribution */}
          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-700/60 pt-8 text-xs text-slate-300 sm:flex-row">
            <p className="font-medium text-slate-200">
              © {year} IEEE NCIT Student Branch. All rights reserved.
            </p>
            <p className="text-slate-400">
              Affiliated with {clubConfig.parentOrg.name} · {clubConfig.branch.region}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
