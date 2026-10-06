"use client";

import React, { useState } from "react";
import {
  BookOpen,
  Globe,
  Award,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  CreditCard,
  GraduationCap,
  Trophy,
  UserRound,
} from "lucide-react";
import { clubConfig } from "@/config/club.config";
import { Button } from "@/components/ui/button";
import { PageIntro } from "@/components/marketing/page-intro";

export default function MembershipPage() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const benefits = [
    {
      icon: BookOpen,
      title: "IEEE Xplore Digital Library",
      description:
        "Find journals, conference papers, and standards through IEEE Xplore. Access depends on your membership and institution.",
    },
    {
      icon: Globe,
      title: "IEEE community",
      description:
        "Meet engineers, researchers, and students through local activities and IEEE communities.",
    },
    {
      icon: UserRound,
      title: "IEEE account",
      description:
        "Use your IEEE account to manage your membership and access available IEEE services.",
    },
    {
      icon: Award,
      title: "Scholarships and grants",
      description:
        "Some IEEE societies and programs offer scholarships, travel support, or project funding. Check each program for current calls and eligibility.",
    },
    {
      icon: GraduationCap,
      title: "Technical societies",
      description:
        "Explore IEEE societies in areas such as computing, signal processing, robotics, and power and energy.",
    },
    {
      icon: Trophy,
      title: "Competitions and events",
      description:
        "Find student activities such as IEEEXtreme and local branch events. Eligibility and registration rules vary.",
    },
  ];

  const steps = [
    {
      num: "01",
      title: "Start online",
      desc: "Open the IEEE membership portal and choose the student membership option.",
    },
    {
      num: "02",
      title: "Choose your student grade",
      desc: "Select the grade that matches your studies and enter NCIT as your institution.",
    },
    {
      num: "03",
      title: "Link to the NCIT branch",
      desc: "Use branch code STB98471 when prompted so IEEE can associate your membership with our student branch.",
    },
    {
      num: "04",
      title: "Review dues and pay",
      desc: "Check the current dues and payment options shown by IEEE before completing your application.",
    },
  ];

  const faqs = [
    {
      q: "How much does IEEE Student Membership cost in Nepal?",
      a: "Dues depend on your membership grade, region, and any optional society memberships. IEEE shows the current total during registration; confirm it there before paying.",
    },
    {
      q: "What if I do not have an international credit or dollar card for payment?",
      a: "Payment options can change. Contact the branch to ask what assistance is currently available.",
    },
    {
      q: "Do I have to be a Computer Science or Electrical student to join?",
      a: "IEEE student membership is open to students in eligible technical fields. Check the IEEE membership requirements for your program, or contact the branch if you are unsure.",
    },
    {
      q: "How do I access IEEE Xplore and IEEE Collabratec after joining?",
      a: "Use your IEEE account to sign in to IEEE services. Available content and features depend on your membership and institution.",
    },
    {
      q: "How does membership help my career and higher studies?",
      a: "Membership can help you find technical resources, events, and peer communities. Opportunities vary by program, and membership does not guarantee a career or admissions outcome.",
    },
  ];

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  return (
    <div className="w-full bg-body min-h-screen">
      <PageIntro
        eyebrow="IEEE student membership · STB98471"
        title="Become an IEEE student member"
        description={`IEEE student membership and taking part in branch activities are separate decisions. Check IEEE's current eligibility and dues, then use each event listing for its registration rules at ${clubConfig.college.name}.`}
      >
        <div className="flex flex-wrap gap-3">
          <Button
            href="https://www.ieee.org/membership/join/index.html"
            variant="primary"
            size="lg"
          >
            Check IEEE membership options
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button href="/events" variant="outline" size="lg">
            See branch events
          </Button>
        </div>
      </PageIntro>

      {/* 2. Benefits Grid */}
      <section className="border-b border-site-line bg-body py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl">
            <p className="text-sm font-semibold text-site-brand">Membership benefits</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-site-ink sm:text-4xl">
              Why join IEEE?
            </h2>
            <p className="mt-3 text-base text-site-muted sm:text-lg">
              Explore IEEE resources and meet students through branch activities.
            </p>
          </div>

          <div className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map((b) => {
              const Icon = b.icon;
              return (
                <article
                  key={b.title}
                  className="border-t border-site-line py-5"
                >
                  <div className="flex items-start gap-3">
                    <Icon aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-site-brand" />
                    <h3 className="font-display text-lg font-bold text-site-ink">{b.title}</h3>
                  </div>
                  <p className="mt-3 text-base leading-relaxed text-site-muted">
                    {b.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Steps Guide & Rates Grid */}
      <section className="border-b border-site-line bg-surface py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Left Steps */}
            <div className="space-y-6 lg:col-span-7">
              <div>
                <p className="text-sm font-semibold text-site-brand">Membership process</p>
                <h2 className="mt-2 font-display text-3xl font-bold text-site-ink sm:text-4xl">
                  How to register
                </h2>
                <p className="mt-3 text-base text-site-muted sm:text-lg">
                  Use these steps to apply for membership and connect your account with the NCIT branch.
                </p>
              </div>

              <ol className="divide-y divide-site-line border-y border-site-line">
                {steps.map((s) => (
                  <li
                    key={s.num}
                    className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 py-5"
                  >
                    <span aria-hidden="true" className="font-display text-2xl font-bold text-site-brand">
                      {s.num}
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-bold text-site-ink">{s.title}</h3>
                      <p className="mt-2 text-base leading-relaxed text-site-muted">{s.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>

              {/* Payment Assistance Notice */}
              <aside className="mt-6 flex items-start gap-3 border-l-4 border-site-brand bg-site-tint p-5 text-site-muted">
                <CreditCard className="mt-0.5 h-6 w-6 shrink-0 text-ieee-blue" />
                <div className="text-base leading-relaxed">
                  <p className="font-bold text-ieee-navy">Questions about payment?</p>
                  <p className="mt-1">
                    Contact the branch to ask what payment assistance is currently available.
                  </p>
                </div>
              </aside>
            </div>

            {/* Right Card: Rates & Global Action */}
            <div className="space-y-6 lg:col-span-5">
              <div className="border-t-2 border-site-brand bg-site-canvas pt-5">
                <p className="text-sm font-semibold text-site-brand">Membership dues</p>
                <h3 className="mt-2 font-display text-2xl font-bold text-site-ink">
                  Check the current rate
                </h3>
                <p className="mt-2 text-base leading-relaxed text-site-muted">
                  IEEE shows dues based on your student grade and region during registration. Confirm the total on the IEEE portal before paying.
                </p>

                <div className="mt-6 space-y-3">
                  <Button
                    href="https://www.ieee.org/membership/join/index.html"
                    variant="primary"
                    size="lg"
                    className="w-full"
                  >
                    <span>View IEEE membership options</span>
                    <ExternalLink className="h-4 w-4 ml-1.5" />
                  </Button>
                  <Button
                    href="/contact"
                    variant="outline"
                    size="lg"
                    className="w-full"
                  >
                    Ask the branch
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FAQ Accordion */}
      <section className="bg-body py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl">
            <p className="text-sm font-semibold text-site-brand">Membership questions</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-site-ink sm:text-4xl">
              Frequently asked questions
            </h2>
            <p className="mt-3 text-base text-site-muted sm:text-lg">
              Answers about dues, registration, and branch participation.
            </p>
          </div>

          <div className="divide-y divide-site-line border-y border-site-line">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={idx}>
                  <button
                    type="button"
                    onClick={() => toggleFaq(idx)}
                    className="flex min-h-14 w-full cursor-pointer items-center justify-between py-5 text-left"
                    aria-expanded={isOpen}
                  >
                    <span className="pr-4 font-display text-lg font-bold text-site-ink">
                      {faq.q}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="h-5 w-5 shrink-0 text-ieee-blue" />
                    ) : (
                      <ChevronDown className="h-5 w-5 shrink-0 text-site-muted/70" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="max-w-3xl pb-5 pr-10 text-base leading-relaxed text-site-muted">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
