import React from "react";
import type { Metadata } from "next";
import {
  Target,
  Eye,
  Compass,
  ExternalLink,
  Award,
  BookOpen,
  Cpu,
  Users,
} from "lucide-react";
import { resolveSite } from "@/lib/tenant/resolve";
import { Button } from "@/components/ui/button";
import { PageIntro } from "@/components/marketing/page-intro";
import { JsonLdScript } from "@/components/seo/json-ld";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { absoluteSiteUrl } from "@/lib/site-url";

const site = resolveSite();

export const metadata: Metadata = {
  title: "About the IEEE student branch",
  description: `Learn about ${site.identity.shortName}, its place within IEEE, and the activities available to students at ${site.identity.college.fullName}.`,
};

export default function AboutPage() {
  const pillars = [
    {
      icon: Cpu,
      title: "Technical Excellence",
      description:
        "Workshops and projects give members a place to practice engineering concepts.",
    },
    {
      icon: Users,
      title: "Professional Leadership",
      description:
        "Plan activities, work in teams, and take on responsibilities in the branch.",
    },
    {
      icon: BookOpen,
      title: "Research & Publications",
      description:
        "Explore technical writing and research resources, including IEEE Xplore.",
    },
    {
      icon: Award,
      title: "Community & Humanitarian Tech",
      description:
        "Take part in technology projects that respond to community needs, including IEEE SIGHT activities when available.",
    },
  ];

  const branchSpecs = [
    { label: "Branch Code", value: site.identity.branch.code, sub: "IEEE directory identifier" },
    { label: "IEEE Region", value: site.identity.branch.region, sub: "IEEE geographic region" },
    { label: "IEEE Section", value: site.identity.branch.section, sub: "Country-level IEEE section" },
    { label: "Host Institution", value: site.identity.college.fullName, sub: site.identity.college.location },
  ];

  const objectives = [
    "Practice software, electronics, and other engineering skills through hands-on activities.",
    "Create opportunities for student projects, open-source work, and technical events.",
    "Connect students with peers, alumni, and IEEE professionals.",
    "Promote ethical engineering and responsible use of technology.",
    "Support inclusion in engineering through IEEE Women in Engineering activities.",
  ];

  const breadcrumbLd = breadcrumbJsonLd([
    { name: "Home", url: absoluteSiteUrl("") },
    { name: "About", url: absoluteSiteUrl("about") },
  ]);

  return (
    <div className="w-full bg-body min-h-screen">
      <JsonLdScript data={breadcrumbLd} />
      <PageIntro
        eyebrow={site.identity.name}
        title="Advancing Technology for Humanity"
        description={`${site.identity.shortName} is the student branch at ${site.identity.college.fullName}. Members meet to learn, build projects, and take part in IEEE activities.`}
      />

      <section className="border-b border-site-line bg-site-canvas">
        <dl className="mx-auto grid max-w-7xl divide-y divide-site-line px-4 sm:grid-cols-2 sm:divide-x sm:divide-y-0 sm:px-6 lg:grid-cols-4 lg:px-8">
          {branchSpecs.map((spec) => (
            <div key={spec.label} className="py-4 sm:px-5 sm:first:pl-0 lg:px-6">
              <dt className="text-sm font-semibold text-site-muted">{spec.label}</dt>
              <dd className="mt-1 font-display text-lg font-bold leading-snug text-site-ink">{spec.value}</dd>
              <dd className="mt-1 text-sm text-site-muted">{spec.sub}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 2. Global & Local Story */}
      <section className="border-b border-site-line bg-body py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Left Narrative */}
            <div className="space-y-8 lg:col-span-7">
              <div>
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-ieee-blue">
                  IEEE
                </span>
                <h2 className="mt-2 font-display text-3xl font-bold text-ieee-navy sm:text-4xl">
                  What is IEEE?
                </h2>
                <div className="mt-5 space-y-4 text-base leading-relaxed text-site-muted sm:text-lg">
                  <p>
                    IEEE is a technical professional organization focused on advancing technology for humanity. It connects engineers, researchers, and students through professional communities, publications, conferences, and standards work.
                  </p>
                  <p>
                    Its work spans fields including computing, communications, energy, robotics, and biomedical engineering.
                  </p>
                </div>
                <div className="mt-6">
                  <a
                    href="https://www.ieee.org"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 text-sm font-bold text-ieee-blue hover:text-ieee-navy hover:underline"
                  >
                    <span>Explore IEEE.org</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </div>

              <div className="border-t border-site-line pt-8">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-ieee-blue">
                  At {site.identity.college.name}
                </span>
                <h2 className="mt-2 font-display text-3xl font-bold text-ieee-navy sm:text-4xl">
                  The {site.identity.college.name} Student Branch
                </h2>
                <div className="mt-5 space-y-4 text-base leading-relaxed text-site-muted sm:text-lg">
                  <p>
                    The IEEE Student Branch at {site.identity.college.fullName} connects students through technical activities and professional development.
                  </p>
                  <p>
                    Branch activities can include IEEE Xtreme, IEEE Day, IEEE SIGHT projects, and Women in Engineering events. See the Events page for current activities.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Cards: Vision, Mission & Core Objectives */}
            <div className="space-y-6 lg:col-span-5">
              {/* Vision Card */}
              <div className="rounded-2xl border border-site-line bg-white p-7 shadow-sm">
                <div className="flex items-center space-x-3 text-ieee-blue">
                  <div className="rounded-xl bg-brand-50 p-2.5">
                    <Eye className="h-6 w-6 text-ieee-blue" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-ieee-navy">Our Vision</h3>
                </div>
                <p className="mt-4 text-base leading-relaxed text-site-muted">
                  A campus where students can learn together, build useful technology, and share it with the community.
                </p>
              </div>

              {/* Mission Card */}
              <div className="rounded-2xl border border-site-line bg-white p-7 shadow-sm">
                <div className="flex items-center space-x-3 text-ieee-blue">
                  <div className="rounded-xl bg-brand-50 p-2.5">
                    <Target className="h-6 w-6 text-ieee-blue" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-ieee-navy">Our Mission</h3>
                </div>
                <p className="mt-4 text-base leading-relaxed text-site-muted">
                  Create opportunities for technical learning, peer collaboration, and responsible engineering through student-led activities.
                </p>
              </div>

              {/* Core Objectives */}
              <div className="rounded-2xl border border-site-line bg-white p-7 shadow-sm">
                <div className="flex items-center space-x-3">
                <div className="rounded-xl bg-site-tint p-2.5 text-site-brand">
                  <Compass className="h-6 w-6 text-site-brand" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-ieee-navy">Core Objectives</h3>
                </div>
                <ul className="mt-5 space-y-3.5">
                  {objectives.map((obj, i) => (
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

      {/* 3. Core Pillars Grid */}
      <section className="border-b border-site-line bg-surface py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-ieee-blue">
              Branch activities
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-ieee-navy sm:text-4xl">
              What members can do
            </h2>
            <p className="mt-3 text-base text-site-muted sm:text-lg">
              The branch brings members together to learn, take responsibility, and work on technical projects.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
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

      {/* 4. Action Banner */}
      <section className="bg-body py-20 sm:py-24">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-ieee-blue">
            Get Involved
          </p>
          <h2 className="mt-3 font-display text-4xl font-bold text-ieee-navy sm:text-5xl">
            Join the {site.identity.shortName} branch
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-site-muted sm:text-lg">
            Learn how membership works or see what the branch is doing next.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Button href="/membership" size="lg" variant="primary">
              Membership guide
            </Button>
            <Button href="/events" size="lg" variant="outline">
              Upcoming events
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
