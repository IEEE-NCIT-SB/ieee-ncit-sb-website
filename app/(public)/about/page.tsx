import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Target, Eye, Compass, ExternalLink } from "lucide-react";
import { resolveSite } from "@/lib/tenant/resolve";
import { getAboutContent } from "@/lib/site-content";
import { getSiteIcon } from "@/lib/site-content/icons";
import { siteOverrides } from "@/site/overrides";
import { Button } from "@/components/ui/button";
import { PageIntro } from "@/components/marketing/page-intro";
import { JsonLdScript } from "@/components/seo/json-ld";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { absoluteSiteUrl } from "@/lib/site-url";

const site = resolveSite();
const initialAbout = getAboutContent(site);

export const metadata: Metadata = {
  title: initialAbout.metadata.title,
  description: initialAbout.metadata.description,
};

export default function AboutPage() {
  const currentSite = resolveSite();
  const content = getAboutContent(currentSite);
  const IntroComponent = siteOverrides.PageIntro ?? PageIntro;

  const branchSpecs = [
    { label: "Branch Code", value: currentSite.identity.branch.code, sub: content.specs.branchCodeSub },
    { label: "IEEE Region", value: currentSite.identity.branch.region, sub: content.specs.regionSub },
    { label: "IEEE Section", value: currentSite.identity.branch.section, sub: content.specs.sectionSub },
    {
      label: content.specs.institutionLabel,
      value: currentSite.identity.college.fullName,
      sub: currentSite.identity.college.location,
    },
  ];

  const breadcrumbLd = breadcrumbJsonLd([
    { name: "Home", url: absoluteSiteUrl("") },
    { name: "About", url: absoluteSiteUrl("about") },
  ]);

  return (
    <div className="min-h-screen w-full bg-body">
      <JsonLdScript data={breadcrumbLd} />
      <IntroComponent
        eyebrow={content.intro.eyebrow}
        title={content.intro.title}
        description={content.intro.description}
      />

      <section className="border-b border-site-line bg-site-tint/50">
        <dl className="mx-auto grid max-w-7xl divide-y divide-site-line px-4 sm:grid-cols-2 sm:divide-x sm:divide-y-0 sm:px-6 lg:grid-cols-4 lg:px-8">
          {branchSpecs.map((spec) => (
            <div key={spec.label} className="py-5 sm:px-5 sm:first:pl-0 lg:px-6 lg:py-6">
              <dt className="text-sm font-semibold text-site-muted">{spec.label}</dt>
              <dd className="mt-1 font-display text-lg font-bold leading-snug text-site-ink">
                {spec.value}
              </dd>
              <dd className="mt-1 text-sm text-site-muted">{spec.sub}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Story + Vision/Mission/Objectives */}
      <section className="border-b border-site-line bg-body py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="space-y-8 lg:col-span-7">
              {content.storySections.map((story, idx) => (
                <div
                  key={story.heading}
                  className={idx > 0 ? "border-t border-site-line pt-8" : undefined}
                >
                  <h2 className="font-display text-3xl font-bold text-ieee-navy sm:text-4xl">
                    {story.heading}
                  </h2>
                  <div className="mt-5 space-y-4 text-base leading-relaxed text-site-muted sm:text-lg">
                    {story.paragraphs.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                  {story.link ? (
                    <div className="mt-6">
                      <a
                        href={story.link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-2 text-sm font-bold text-ieee-blue hover:text-ieee-navy hover:underline"
                      >
                        <span>{story.link.label}</span>
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>

            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-2xl border border-site-line bg-white p-7 shadow-sm">
                <div className="flex items-center space-x-3 text-ieee-blue">
                  <div className="rounded-xl bg-brand-50 p-2.5">
                    <Eye className="h-6 w-6 text-ieee-blue" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-ieee-navy">
                    {content.vision.title}
                  </h3>
                </div>
                <p className="mt-4 text-base leading-relaxed text-site-muted">
                  {content.vision.body}
                </p>
              </div>

              <div className="rounded-2xl border border-site-line bg-white p-7 shadow-sm">
                <div className="flex items-center space-x-3 text-ieee-blue">
                  <div className="rounded-xl bg-brand-50 p-2.5">
                    <Target className="h-6 w-6 text-ieee-blue" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-ieee-navy">
                    {content.mission.title}
                  </h3>
                </div>
                <p className="mt-4 text-base leading-relaxed text-site-muted">
                  {content.mission.body}
                </p>
              </div>

              <div className="rounded-2xl border border-site-line bg-white p-7 shadow-sm">
                <div className="flex items-center space-x-3">
                  <div className="rounded-xl bg-site-tint p-2.5 text-site-brand">
                    <Compass className="h-6 w-6 text-site-brand" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-ieee-navy">
                    {content.objectivesTitle}
                  </h3>
                </div>
                <ul className="mt-5 space-y-3.5">
                  {content.objectives.map((obj, i) => (
                    <li key={i} className="flex items-start space-x-3 text-base text-site-muted">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 font-mono text-xs font-bold text-ieee-blue">
                        {i + 1}
                      </span>
                      <span className="leading-snug">{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Pillars Grid */}
      <section className="border-b border-site-line bg-site-tint/40 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="font-display text-3xl font-bold text-ieee-navy sm:text-4xl">
              {content.pillarsSection.title}
            </h2>
            <p className="mt-3 text-base text-site-muted sm:text-lg">
              {content.pillarsSection.description}
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {content.pillarsSection.items.map((pillar) => {
              const Icon = getSiteIcon(pillar.icon);
              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-site-line bg-white p-6 shadow-2xs transition-[border-color,box-shadow] duration-150 hover:border-ieee-blue/40 hover:shadow-sm motion-reduce:transition-none"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-ieee-blue">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold text-ieee-navy">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-base leading-relaxed text-site-muted">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Action Banner */}
      <section className="bg-body py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 rounded-2xl bg-ieee-blue px-6 py-10 text-white shadow-sm sm:px-10 sm:py-12 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {content.cta.title}
              </h2>
              <p className="m-0 mt-3 text-base leading-relaxed text-white/90 sm:text-lg">
                {content.cta.description}
              </p>
            </div>
            <div className="flex flex-col gap-3 shrink-0 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href={content.cta.primaryCta.href}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-base font-semibold text-ieee-navy shadow-2xs transition-colors hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan"
              >
                <span>{content.cta.primaryCta.label}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href={content.cta.secondaryCta.href}
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/35 bg-white/10 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan"
              >
                {content.cta.secondaryCta.label}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
