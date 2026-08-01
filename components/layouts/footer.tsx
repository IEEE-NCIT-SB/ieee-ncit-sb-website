import { clubConfig } from "@/config/club.config";
import BranchLogo from "@/components/branding/BranchLogo";
import { Link000, Link001 } from "@/components/ui/skiper-ui/skiper40";

type FooterItem = { label: string; href: string };

function isExternal(href: string) {
  return /^https?:\/\//i.test(href) || href.startsWith("mailto:");
}

export function Footer({
  quickLinks,
  resources,
}: {
  quickLinks?: FooterItem[];
  resources?: FooterItem[];
}) {
  const links = quickLinks?.length
    ? quickLinks
    : clubConfig.navigation.footer.quickLinks.map((i) => ({ label: i.label, href: i.href }));
  const resourceLinks = resources?.length
    ? resources
    : clubConfig.navigation.footer.resources.map((i) => ({ label: i.label, href: i.href }));

  return (
    <footer className="border-t border-stone-200 bg-surface font-sans text-stone-700 shadow-inner">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="col-span-2 space-y-4">
            <div className="flex items-center space-x-3">
              <BranchLogo className="h-12 w-12" />
              <div>
                <span className="block font-display text-sm font-semibold tracking-wider text-ieee-navy">
                  {clubConfig.shortName}
                </span>
                <span className="text-[10px] font-medium uppercase tracking-wider text-ieee-blue">
                  Student Branch
                </span>
              </div>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-stone-600">
              Empowering students through technology, innovation, and professional growth.
              Official IEEE Student Branch ({clubConfig.branch.code}) — {clubConfig.branch.region}.
            </p>
            <div className="mt-4 border-l-2 border-ieee-blue pl-3">
              <p className="text-[10px] italic leading-relaxed text-stone-500">
                &ldquo;The content of this website is the sole responsibility of the IEEE Student Branch at{" "}
                {clubConfig.college.name} and does not necessarily reflect the views of the IEEE.&rdquo;
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-stone-800">
              Quick Links
            </h4>
            <ul className="space-y-2 text-xs text-stone-500">
              {links.map((item) => (
                <li key={item.href + item.label}>
                  {isExternal(item.href) ? (
                    <Link001 href={item.href} className="text-stone-500 hover:text-ieee-blue">
                      {item.label}
                    </Link001>
                  ) : (
                    <Link000 href={item.href} className="text-stone-500 hover:text-ieee-blue">
                      {item.label}
                    </Link000>
                  )}
                </li>
              ))}
              <li>
                <Link001 href={clubConfig.college.url} className="text-stone-500 hover:text-ieee-blue">
                  {clubConfig.college.fullName}
                </Link001>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-stone-800">
              IEEE Resources
            </h4>
            <ul className="space-y-2 text-xs text-stone-500">
              {resourceLinks.map((item) => (
                <li key={item.href + item.label}>
                  <Link001 href={item.href} className="text-stone-500 hover:text-ieee-blue">
                    {item.label}
                  </Link001>
                </li>
              ))}
              <li>
                <Link001
                  href="https://www.ieee.org/security-privacy.html"
                  className="text-stone-500 hover:text-ieee-blue"
                >
                  IEEE Privacy Policy
                </Link001>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col space-y-4 border-t border-stone-100 pt-6 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
          <p>
            © {new Date().getFullYear()} {clubConfig.name}. All Rights Reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            {Object.entries(clubConfig.social).map(([platform, url]) => (
              <Link001
                key={platform}
                href={url}
                className="capitalize text-stone-500 hover:text-ieee-blue"
              >
                {platform}
              </Link001>
            ))}
            <span className="text-stone-300">·</span>
            <a
              href="https://skiper-ui.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] text-stone-400 hover:text-ieee-blue"
            >
              Motion by Skiper UI
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
