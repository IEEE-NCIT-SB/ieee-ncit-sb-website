import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  Target,
  Eye,
  Compass,
  ExternalLink,
  Award,
  BookOpen,
  Cpu,
  Users,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { clubConfig } from "@/config/club.config";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About Us | IEEE NCIT Student Branch",
  description:
    "Learn about the IEEE Student Branch at Nepal College of Information Technology (NCIT) — STB98471, IEEE Region 10, IEEE Nepal Section.",
};

export default function AboutPage() {
  const pillars = [
    {
      icon: Cpu,
      title: "Technical Excellence",
      description:
        "Conducting practical bootcamps, hardware hackathons, competitive programming, and emerging technology workshops that bridge academic theory with modern engineering practice.",
    },
    {
      icon: Users,
      title: "Professional Leadership",
      description:
        "Fostering essential leadership, project management, and public speaking skills through student-led committees, conference organization, and regional summits.",
    },
    {
      icon: BookOpen,
      title: "Research & Publications",
      description:
        "Guiding students toward technical writing, peer-reviewed research papers, and deep utilization of the IEEE Xplore Digital Library.",
    },
    {
      icon: Award,
      title: "Community & Humanitarian Tech",
      description:
        "Applying engineering solutions to solve real community challenges through IEEE SIGHT (Special Interest Group on Humanitarian Technology) initiatives.",
    },
  ];

  const branchSpecs = [
    { label: "Branch Code", value: clubConfig.branch.code, sub: "IEEE Global Registry" },
    { label: "Regional Section", value: clubConfig.branch.region, sub: "Asia-Pacific Region" },
    { label: "National Section", value: clubConfig.branch.section, sub: "Headquarters" },
    { label: "Host Institution", value: clubConfig.college.fullName, sub: clubConfig.college.location },
  ];

  const objectives = [
    "Empower students with deep practical knowledge of emerging software, electronics, and telecom fields.",
    "Cultivate a collaborative platform for student hackathons, open-source projects, and academic symposiums.",
    "Establish mentorship conduits between active student members, university alumni, and senior IEEE professionals.",
    "Adhere to IEEE global standards of ethics, technical rigor, and humanitarian technological development.",
    "Champion inclusion and diversity through our Women in Engineering (WIE) Affinity Group activities.",
  ];

  return (
    <div className="w-full bg-body min-h-screen">
      {/* 1. Hero / Header */}
      <section className="relative overflow-hidden border-b border-stone-200 bg-surface py-20 sm:py-24">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 90% 30%, rgba(0,98,155,0.7) 0%, transparent 45%), linear-gradient(135deg, transparent 60%, rgba(0,181,226,0.3) 100%)",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-ieee-blue sm:text-sm">
              IEEE NCIT STUDENT BRANCH • STB98471
            </p>
            <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-ieee-navy sm:text-5xl lg:text-6xl">
              Advancing Technology for Humanity
            </h1>
            <div className="mx-auto my-6 h-1 w-20 rounded bg-ieee-blue" />
            <p className="text-base leading-relaxed text-slate-600 sm:text-lg">
              Empowering engineers, innovators, and leaders at {clubConfig.college.fullName} through the world&apos;s largest technical professional community.
            </p>
          </div>

          {/* Quick Registry Metrics */}
          <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:gap-6">
            {branchSpecs.map((spec) => (
              <div
                key={spec.label}
                className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition-all hover:border-ieee-blue/40"
              >
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-ieee-blue">
                  {spec.label}
                </p>
                <p className="mt-2 font-display text-xl font-bold text-ieee-navy sm:text-2xl">
                  {spec.value}
                </p>
                <p className="mt-1 text-xs text-slate-600">{spec.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Global & Local Story */}
      <section className="border-b border-stone-200 bg-body py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Left Narrative */}
            <div className="space-y-8 lg:col-span-7">
              <div>
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-ieee-blue">
                  01 / GLOBAL ROOTS
                </span>
                <h2 className="mt-2 font-display text-3xl font-bold text-ieee-navy sm:text-4xl">
                  What is IEEE?
                </h2>
                <div className="mt-5 space-y-4 text-base leading-relaxed text-slate-600 sm:text-lg">
                  <p>
                    The Institute of Electrical and Electronics Engineers (IEEE) is the world&apos;s largest technical professional organization dedicated to advancing technology for the benefit of humanity. With over 460,000 members in more than 160 countries, IEEE is the trusted voice across computing, telecommunications, artificial intelligence, robotics, electrical engineering, and biomedical innovations.
                  </p>
                  <p>
                    IEEE sponsors more than 2,000 annual international conferences, publishes nearly a third of the world&apos;s technical literature in electrical and computer disciplines via the IEEE Xplore Digital Library, and leads global standards programs including IEEE 802.11 (Wi-Fi) and IEEE 802.3 (Ethernet).
                  </p>
                </div>
                <div className="mt-6">
                  <a
                    href="https://www.ieee.org"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 text-sm font-bold text-ieee-blue hover:text-ieee-navy hover:underline"
                  >
                    <span>Explore IEEE.org Global Portal</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </div>

              <div className="border-t border-stone-200 pt-8">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-ieee-blue">
                  02 / CAMPUS MISSION
                </span>
                <h2 className="mt-2 font-display text-3xl font-bold text-ieee-navy sm:text-4xl">
                  The NCIT Student Branch
                </h2>
                <div className="mt-5 space-y-4 text-base leading-relaxed text-slate-600 sm:text-lg">
                  <p>
                    Established under the IEEE Nepal Section (Region 10), the IEEE Student Branch at Nepal College of Information Technology (NCIT) serves as an active catalyst for student-driven technology culture in Lalitpur, Nepal.
                  </p>
                  <p>
                    Our members participate in prestigious global programs such as IEEE Xtreme 24-Hour Programming Competition, regional congresses, IEEE Day celebrations, and humanitarian initiatives through IEEE SIGHT. We also host the Women in Engineering (WIE) Affinity Group, championing women leaders in STEM.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Cards: Vision, Mission & Core Objectives */}
            <div className="space-y-6 lg:col-span-5">
              {/* Vision Card */}
              <div className="rounded-2xl border border-stone-200 bg-white p-7 shadow-sm">
                <div className="flex items-center space-x-3 text-ieee-blue">
                  <div className="rounded-xl bg-brand-50 p-2.5">
                    <Eye className="h-6 w-6 text-ieee-blue" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-ieee-navy">Our Vision</h3>
                </div>
                <p className="mt-4 text-base leading-relaxed text-slate-600">
                  To be Nepal&apos;s leading university tech community that empowers student engineers to create impactful, world-class technological solutions for sustainable societal development.
                </p>
              </div>

              {/* Mission Card */}
              <div className="rounded-2xl border border-stone-200 bg-white p-7 shadow-sm">
                <div className="flex items-center space-x-3 text-emerald-600">
                  <div className="rounded-xl bg-emerald-50 p-2.5">
                    <Target className="h-6 w-6 text-emerald-600" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-ieee-navy">Our Mission</h3>
                </div>
                <p className="mt-4 text-base leading-relaxed text-slate-600">
                  To foster technical education, research mindset, and ethical engineering practices through experiential workshops, peer mentorship, industry partnerships, and active participation in IEEE global initiatives.
                </p>
              </div>

              {/* Core Objectives */}
              <div className="rounded-2xl border border-stone-200 bg-white p-7 shadow-sm">
                <div className="flex items-center space-x-3">
                  <div className="rounded-xl bg-amber-50 p-2.5 text-amber-700">
                    <Compass className="h-6 w-6 text-amber-700" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-ieee-navy">Core Objectives</h3>
                </div>
                <ul className="mt-5 space-y-3.5">
                  {objectives.map((obj, i) => (
                    <li key={i} className="flex items-start space-x-3 text-base text-slate-600">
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
      <section className="border-b border-stone-200 bg-surface py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-ieee-blue">
              Four Core Pillars
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-ieee-navy sm:text-4xl">
              How We Create Impact
            </h2>
            <p className="mt-3 text-base text-slate-600 sm:text-lg">
              Structured initiatives designed to cultivate well-rounded engineering graduates ready for the global workforce.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-stone-200 bg-white p-7 shadow-sm transition-all hover:border-ieee-blue/40 hover:shadow-md"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-ieee-blue">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold text-ieee-navy">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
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
            Start Your IEEE Journey Today
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Join a vibrant network of fellow students, researchers, and mentors. Discover membership perks, upcoming workshops, and executive committee elections.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Button href="/membership" size="lg" variant="primary">
              Join as Student Member
            </Button>
            <Button href="/team" size="lg" variant="outline">
              Meet Executive Team
            </Button>
            <Button href="/events" size="lg" variant="secondary">
              Explore Events
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
