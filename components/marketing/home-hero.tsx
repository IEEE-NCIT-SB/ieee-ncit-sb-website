import Link from "next/link";
import { Button } from "@/components/ui/button";
import { resolveSite } from "@/lib/tenant/resolve";

type HeroProps = {
  headline: string;
  subheadline: string;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
};

/**
 * Light stone hero — clear brand → headline hierarchy, no cramped stacked titles.
 * All tenant copy and the org-diagram labels come from the resolved site; the
 * diagram's brand hex values are CSS-var tokens so it re-themes with the palette.
 */
export function HomeHero({ headline, subheadline, primaryCta, secondaryCta }: HeroProps) {
  const site = resolveSite();
  const { identity } = site;

  return (
    <section className="border-b border-site-line bg-site-canvas text-site-ink">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
        <div className="min-w-0 lg:col-span-7">
          <h1 className="max-w-4xl font-display text-3xl font-bold leading-tight tracking-tight text-site-ink sm:text-5xl lg:text-hero">
            {headline}
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-site-muted sm:mt-5 sm:text-lg">
            {subheadline}
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center">
            <Button href={primaryCta.href} variant="primary" size="lg" className="w-full sm:w-auto">
              {primaryCta.label}
            </Button>
            {secondaryCta && (
              <Button href={secondaryCta.href} variant="outline" size="lg" className="w-full sm:w-auto">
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
            <title id="branch-structure-title">{identity.shortName} in the IEEE organization</title>
            <desc id="branch-structure-description">
              IEEE connects to the {identity.branch.section} and {identity.branch.region}. {identity.shortName} is a student branch at {identity.college.fullName}.
            </desc>
            <path d="M240 69v36M145 105h190M145 105v22M335 105v22M145 192l95 36M335 192l-95 36" fill="none" stroke="var(--ieee-blue)" strokeWidth="3" />
            <circle cx="240" cy="28" r="5" fill="var(--ieee-cyan)" />
            <rect x="150" y="30" width="180" height="50" rx="8" fill="#ffffff" stroke="var(--ieee-blue)" strokeWidth="2" />
            <text x="240" y="62" textAnchor="middle" fill="var(--ieee-navy)" fontFamily="Arial, sans-serif" fontSize="21" fontWeight="700">{identity.parentOrg.name}</text>

            <rect x="32" y="127" width="226" height="66" rx="8" fill="#ffffff" stroke="#9dbdce" strokeWidth="2" />
            <text x="145" y="153" textAnchor="middle" fill="var(--ieee-navy)" fontFamily="Arial, sans-serif" fontSize="16" fontWeight="700">{identity.branch.section}</text>
            <text x="145" y="176" textAnchor="middle" fill="#46657a" fontFamily="Arial, sans-serif" fontSize="12">IEEE country section</text>

            <rect x="222" y="127" width="226" height="66" rx="8" fill="#ffffff" stroke="#9dbdce" strokeWidth="2" />
            <text x="335" y="153" textAnchor="middle" fill="var(--ieee-navy)" fontFamily="Arial, sans-serif" fontSize="16" fontWeight="700">{identity.branch.region}</text>
            <text x="335" y="176" textAnchor="middle" fill="#46657a" fontFamily="Arial, sans-serif" fontSize="12">IEEE geographic region</text>

            <rect x="73" y="228" width="334" height="74" rx="8" fill="var(--ieee-navy)" />
            <text x="240" y="257" textAnchor="middle" fill="#ffffff" fontFamily="Arial, sans-serif" fontSize="16" fontWeight="700">{identity.name}</text>
            <text x="240" y="280" textAnchor="middle" fill="#d7f5fc" fontFamily="Arial, sans-serif" fontSize="12">{identity.college.fullName}</text>
            <circle cx="240" cy="315" r="5" fill="var(--ieee-cyan)" />
          </svg>
          <figcaption className="mt-3 border-t border-ieee-blue/20 pt-3 text-sm leading-relaxed text-site-muted">
            The student branch is based at {identity.college.fullName} and is part of IEEE {identity.branch.section} and {identity.branch.region}.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
