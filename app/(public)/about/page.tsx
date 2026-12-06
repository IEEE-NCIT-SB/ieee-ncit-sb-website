import React from "react";
import type { Metadata } from "next";
import { Target, Eye, Compass, ExternalLink } from "lucide-react";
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

      <section className="border-b border-site-line bg-site-canvas">
        <dl className="mx-auto grid max-w-7xl divide-y divide-site-line px-4 sm:grid-cols-2 sm:divide-x sm:divide-y-0 sm:px-6 lg:grid-cols-4 lg:px-8">
          {branchSpecs.map((spec) => (
            <div key={spec.label} className="py-4 sm:px-5 sm:first:pl-0 lg:px-6">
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
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-ieee-blue">
                    {story.eyebrow}
                  </span>
                  <h2 className="mt-2 font-display text-3xl font-bold text-ieee-navy sm:text-4xl">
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
      <section className="border-b border-site-line bg-surface py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-ieee-blue">
              {content.pillarsSection.eyebrow}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-ieee-navy sm:text-4xl">
              {content.pillarsSection.title}
            </h2>
            <p className="mt-3 text-base text-site-muted sm:text-lg">
              {content.pillarsSection.description}
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {content.pillarsSection.items.map((pillar) => {
              const Icon = getSiteIcon(pillar.icon);
              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-site-line bg-white p-7 shadow-sm transition-all hover:border-ieee-blue/40 hover:shadow-md"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-ieee-blue">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold text-ieee-navy">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-site-muted">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Action Banner */}
      <section className="bg-body py-20 sm:py-24">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-ieee-blue">
            {content.cta.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-4xl font-bold text-ieee-navy sm:text-5xl">
            {content.cta.title}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-site-muted sm:text-lg">
            {content.cta.description}
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Button href={content.cta.primaryCta.href} size="lg" variant="primary">
              {content.cta.primaryCta.label}
            </Button>
            <Button href={content.cta.secondaryCta.href} size="lg" variant="outline">
              {content.cta.secondaryCta.label}
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
