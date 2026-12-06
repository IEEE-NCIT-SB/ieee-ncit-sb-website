import Link from "next/link";
import { ArrowRight, Building2, Calendar, Cpu, Globe, MapPin, Users, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { resolveSite } from "@/lib/tenant/resolve";
import { resolveEventMode } from "@/lib/events/registration-policy";
import type { HeroNextEvent } from "@/lib/site-content/overrides";

type HeroProps = {
  headline: string;
  subheadline: string;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  nextEvent?: HeroNextEvent | null;
};

function formatHeroEventDate(value: string | Date): string {
  return new Date(value).toLocaleDateString("en-US", {
    timeZone: "Asia/Kathmandu",
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Editorial split hero on clean light canvas with an IEEE Navy spotlight card.
 */
export function HomeHero({ headline, subheadline, primaryCta, secondaryCta, nextEvent }: HeroProps) {
  const site = resolveSite();
  const { identity } = site;
  const eventMode = nextEvent ? resolveEventMode(nextEvent) : null;

  return (
    <section className="border-b border-site-line bg-site-canvas text-site-ink">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
        <div className="min-w-0 lg:col-span-7">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-site-line bg-site-tint px-3.5 py-1 text-xs font-semibold text-ieee-navy">
            <span className="h-2 w-2 rounded-full bg-ieee-blue" aria-hidden="true" />
            <span>
              {identity.branch.region} · {identity.branch.section} · {identity.branch.code}
            </span>
          </div>

          <h1 className="mt-4 max-w-4xl font-display text-3xl font-bold leading-[1.12] tracking-tight text-site-ink sm:text-5xl lg:text-hero">
            {headline}
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-site-muted sm:mt-5 sm:text-lg">
            {subheadline}
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center">
            <Button href={primaryCta.href} variant="primary" size="lg" className="w-full sm:w-auto">
              <span>{primaryCta.label}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            {secondaryCta ? (
              <Button href={secondaryCta.href} variant="outline" size="lg" className="w-full sm:w-auto">
                {secondaryCta.label}
              </Button>
            ) : null}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-site-line/70 pt-5 text-sm text-site-muted">
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-ieee-blue" aria-hidden="true" />
              <span>{identity.college.fullName}</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <Globe className="h-4 w-4 shrink-0 text-ieee-blue" aria-hidden="true" />
              <span>Part of {identity.parentOrg.name}</span>
            </span>
          </div>
        </div>

        <aside
          aria-label={nextEvent ? "Next upcoming event" : `${identity.shortName} overview`}
          className="min-w-0 lg:col-span-5"
        >
          <div className="rounded-2xl border border-ieee-navy/10 bg-ieee-navy p-6 text-white shadow-md sm:p-7">
            <div className="mb-5 h-1 w-14 rounded-full bg-ieee-cyan" aria-hidden="true" />

            {nextEvent ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <span className="rounded-full border border-ieee-cyan/40 bg-white/10 px-3 py-1 text-ieee-cyan">
                    Next upcoming event
                  </span>
                  <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 capitalize text-white/90">
                    {nextEvent.category}
                  </span>
                </div>

                <h2 className="font-display text-2xl font-bold leading-snug text-white">
                  <Link
                    href={`/events/${nextEvent.slug}`}
                    className="rounded hover:text-ieee-cyan focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ieee-cyan"
                  >
                    {nextEvent.title}
                  </Link>
                </h2>

                <div className="space-y-2.5 border-y border-white/15 py-4 text-sm text-white/85">
                  <p className="m-0 flex items-center gap-2.5 text-white/90">
                    <Calendar className="h-4 w-4 shrink-0 text-ieee-cyan" aria-hidden="true" />
                    <span>{formatHeroEventDate(nextEvent.startDate)}</span>
                  </p>
                  <p className="m-0 flex items-center gap-2.5 text-white/90">
                    {eventMode === "in_person" ? (
                      <Building2 className="h-4 w-4 shrink-0 text-ieee-cyan" aria-hidden="true" />
                    ) : (
                      <Video className="h-4 w-4 shrink-0 text-ieee-cyan" aria-hidden="true" />
                    )}
                    <span>
                      {nextEvent.venue || (eventMode === "in_person" ? identity.college.name : "Online")}
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <Link
                    href={`/events/${nextEvent.slug}`}
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-ieee-blue px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan"
                  >
                    <span>View event details</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/events"
                    className="inline-flex min-h-10 items-center rounded text-sm font-semibold text-ieee-cyan hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan"
                  >
                    See all events
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div>
                  <p className="m-0 font-display text-xl font-bold text-white">
                    {identity.name}
                  </p>
                  <p className="m-0 mt-1 text-sm text-white/80">
                    {identity.college.fullName}
                  </p>
                </div>

                <ul className="m-0 list-none space-y-3 border-t border-white/15 p-0 pt-5">
                  <li className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-ieee-cyan">
                      <Cpu className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="m-0 text-sm font-semibold text-white">
                        Technical Workshops &amp; Seminars
                      </p>
                      <p className="m-0 mt-0.5 text-xs text-white/80">
                        Hands-on sessions, talks, and skill-building events on campus.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-ieee-cyan">
                      <Users className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="m-0 text-sm font-semibold text-white">
                        Student Research &amp; Projects
                      </p>
                      <p className="m-0 mt-0.5 text-xs text-white/80">
                        Peer collaboration, engineering teams, and technical writing.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-ieee-cyan">
                      <Globe className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="m-0 text-sm font-semibold text-white">
                        Global IEEE Network
                      </p>
                      <p className="m-0 mt-0.5 text-xs text-white/80">
                        Connected to {identity.branch.section} and {identity.branch.region}.
                      </p>
                    </div>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
