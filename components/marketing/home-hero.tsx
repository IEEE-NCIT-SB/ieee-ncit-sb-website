import Link from "next/link";
import { Button } from "@/components/ui/button";
import { clubConfig } from "@/config/club.config";

type HeroProps = {
  headline: string;
  subheadline: string;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
};

/**
 * Light stone hero — clear brand → headline hierarchy, no cramped stacked titles.
 */
export function HomeHero({ headline, subheadline, primaryCta, secondaryCta }: HeroProps) {
  return (
    <section className="border-b border-site-line bg-site-canvas text-site-ink">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
        <div className="min-w-0 lg:col-span-7">
          <p className="font-sans text-sm font-semibold text-site-brand">IEEE NCIT Student Branch</p>

          <h1 className="mt-4 max-w-4xl font-display text-hero font-bold leading-tight tracking-tight text-site-ink">
            {headline}
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-site-muted sm:text-lg">
            {subheadline}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Button href={primaryCta.href} variant="primary" size="lg">
              {primaryCta.label}
            </Button>
            {secondaryCta && (
              <Button href={secondaryCta.href} variant="outline" size="lg">
                {secondaryCta.label}
              </Button>
            )}
          </div>
        </div>

        <figure className="min-w-0 border-t-2 border-site-brand bg-brand-50/60 p-4 sm:p-6 lg:col-span-5">
          <svg
            viewBox="0 0 480 330"
            role="img"
            aria-labelledby="branch-structure-title branch-structure-description"
            className="h-auto w-full"
          >
            <title id="branch-structure-title">IEEE NCIT in the IEEE organization</title>
            <desc id="branch-structure-description">
              IEEE connects to the Nepal Section and Region 10. IEEE NCIT is a student branch at Nepal College of Information Technology.
            </desc>
            <path d="M240 69v36M145 105h190M145 105v22M335 105v22M145 192l95 36M335 192l-95 36" fill="none" stroke="#00629b" strokeWidth="3" />
            <circle cx="240" cy="28" r="5" fill="#00b5e2" />
            <rect x="150" y="30" width="180" height="50" rx="8" fill="#ffffff" stroke="#00629b" strokeWidth="2" />
            <text x="240" y="62" textAnchor="middle" fill="#002855" fontFamily="Arial, sans-serif" fontSize="21" fontWeight="700">IEEE</text>

            <rect x="32" y="127" width="226" height="66" rx="8" fill="#ffffff" stroke="#9dbdce" strokeWidth="2" />
            <text x="145" y="153" textAnchor="middle" fill="#002855" fontFamily="Arial, sans-serif" fontSize="16" fontWeight="700">Nepal Section</text>
            <text x="145" y="176" textAnchor="middle" fill="#46657a" fontFamily="Arial, sans-serif" fontSize="12">IEEE country section</text>

            <rect x="222" y="127" width="226" height="66" rx="8" fill="#ffffff" stroke="#9dbdce" strokeWidth="2" />
            <text x="335" y="153" textAnchor="middle" fill="#002855" fontFamily="Arial, sans-serif" fontSize="16" fontWeight="700">Region 10</text>
            <text x="335" y="176" textAnchor="middle" fill="#46657a" fontFamily="Arial, sans-serif" fontSize="12">IEEE geographic region</text>

            <rect x="73" y="228" width="334" height="74" rx="8" fill="#002855" />
            <text x="240" y="257" textAnchor="middle" fill="#ffffff" fontFamily="Arial, sans-serif" fontSize="16" fontWeight="700">IEEE NCIT Student Branch</text>
            <text x="240" y="280" textAnchor="middle" fill="#d7f5fc" fontFamily="Arial, sans-serif" fontSize="12">Nepal College of Information Technology</text>
            <circle cx="240" cy="315" r="5" fill="#00b5e2" />
          </svg>
          <figcaption className="mt-3 border-t border-ieee-blue/20 pt-3 text-sm leading-relaxed text-site-muted">
            The student branch is based at {clubConfig.college.fullName} and is part of IEEE Nepal Section and Region 10.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
