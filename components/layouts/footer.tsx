import { clubConfig } from "@/config/club.config";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{clubConfig.shortName}</h3>
            <p className="mt-2 text-sm text-gray-600">{clubConfig.college.location}</p>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-900">Quick Links</h4>
            <ul className="mt-4 space-y-2">
              {clubConfig.navigation.footer.quickLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-gray-600 hover:text-primary-500">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-900">Resources</h4>
            <ul className="mt-4 space-y-2">
              {clubConfig.navigation.footer.resources.map((link) => (
                <li key={link.label}>
                  <a href={link.href} target="_blank" rel="noopener noreferrer" className="text-sm text-gray-600 hover:text-primary-500">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-900">Connect</h4>
            <div className="mt-4 flex flex-wrap gap-3">
              {Object.entries(clubConfig.social).map(([platform, url]) => (
                <a
                  key={platform}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-gray-600 capitalize hover:text-primary-500"
                >
                  {platform}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-gray-200 pt-8 text-center">
          <p className="text-sm text-gray-500">
            &copy; {new Date().getFullYear()} {clubConfig.name}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
