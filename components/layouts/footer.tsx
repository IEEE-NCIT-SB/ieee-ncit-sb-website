import {
  Facebook,
  Instagram,
  Linkedin,
  Share2,
  Twitter,
  Youtube,
} from "lucide-react";

type FooterItem = { label: string; href: string };

/**
 * IEEE corporate footer — colors/type matched to studentbranches.ieee.org
 * (`footer#colophon`: background #006699, white 12px copy).
 */
const IEEE_FOOTER_LINKS = [
  { label: "Home", href: "https://www.ieee.org/" },
  { label: "Sitemap", href: "https://www.ieee.org/sitemap.html" },
  { label: "Accessibility", href: "https://www.ieee.org/accessibility-statement.html" },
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
  { label: "Facebook", href: "https://www.facebook.com/IEEE.org/", Icon: Facebook },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/ieee", Icon: Linkedin },
  { label: "YouTube", href: "https://www.youtube.com/user/IEEEorg", Icon: Youtube },
  { label: "Instagram", href: "https://www.instagram.com/ieeeorg/", Icon: Instagram },
  { label: "Share", href: "https://www.addthis.com/bookmark.php", Icon: Share2 },
] as const;

export function Footer(_props: {
  quickLinks?: FooterItem[];
  resources?: FooterItem[];
}) {
  const year = new Date().getFullYear();

  return (
    <footer
      className="relative overflow-hidden"
      style={{
        backgroundColor: "#006699",
        color: "#ffffff",
        backgroundImage: "url(/images/ieee/footer-bkg.png)",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "100% center",
      }}
    >
      <div className="relative mx-auto max-w-7xl px-4 pb-5 pt-14 sm:px-6 lg:px-8">
        <nav aria-label="IEEE site links">
          <ul className="m-0 mb-11 flex list-none flex-wrap items-center p-0">
            {IEEE_FOOTER_LINKS.map((link, i) => (
              <li key={link.href} className="inline-block">
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block px-4 font-sans text-xs font-bold uppercase leading-tight tracking-wide text-white hover:text-white"
                  style={{
                    borderRight:
                      i < IEEE_FOOTER_LINKS.length - 1 ? "1px solid #ffffff" : undefined,
                    paddingLeft: i === 0 ? 0 : undefined,
                    paddingRight: i === IEEE_FOOTER_LINKS.length - 1 ? 0 : undefined,
                    color: "#ffffff",
                  }}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div
            className="max-w-3xl font-sans text-xs leading-[22px]"
            style={{ color: "#ffffff" }}
          >
            <p className="m-0">
              © Copyright {year} IEEE – All rights reserved. Use of this website
              signifies your agreement to the IEEE Terms and Conditions.
              <br />
              A public charity, IEEE is the world&apos;s largest technical
              professional organization dedicated to advancing technology for
              the benefit of humanity.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-3 sm:justify-end">
            <a
              href="https://ieee-collabratec.ieee.org/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="IEEE Collabratec"
              className="font-sans text-xs font-bold uppercase tracking-wide text-white hover:text-white"
              style={{ color: "#ffffff" }}
            >
              Collabratec
            </a>
            {IEEE_SOCIAL.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="text-white hover:opacity-80"
                style={{ color: "#ffffff" }}
              >
                <Icon className="h-5 w-5" strokeWidth={1.75} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
