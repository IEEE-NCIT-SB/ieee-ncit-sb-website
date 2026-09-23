"use client";

import React, { useState } from "react";
import {
  Sparkles,
  BookOpen,
  Globe,
  Award,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Check,
  ExternalLink,
  CreditCard,
  Mail,
  ShieldCheck,
  GraduationCap,
} from "lucide-react";
import { clubConfig } from "@/config/club.config";
import { Button } from "@/components/ui/button";

export default function MembershipPage() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const benefits = [
    {
      icon: BookOpen,
      title: "IEEE Xplore Digital Library",
      description:
        "Access millions of peer-reviewed papers, transaction journals, and standards at deep student discounts or free institutional access.",
    },
    {
      icon: Globe,
      title: "Global Professional Network",
      description:
        "Connect with 460,000+ engineers, researchers, and tech pioneers across 160 countries through IEEE Collabratec and local events.",
    },
    {
      icon: Mail,
      title: "IEEE Google Workspace & Alias",
      description:
        "Gain a prestigious personal @ieee.org email alias powered by Google Workspace with enhanced cloud storage and productivity apps.",
    },
    {
      icon: Award,
      title: "Prestigious Scholarships & Grants",
      description:
        "Qualify for exclusive awards including the Richard E. Merwin Student Scholarship ($1,000), travel grants, and IEEE SIGHT project funding.",
    },
    {
      icon: GraduationCap,
      title: "Technical Society Chapters",
      description:
        "Join specialized societies like IEEE Computer Society, Signal Processing, Robotics & Automation, and Power & Energy Society for focused growth.",
    },
    {
      icon: Sparkles,
      title: "Exclusive Competition Entry",
      description:
        "Compete in premier international challenges such as IEEEXtreme (24-hour virtual competitive programming) and Regional Hackathons.",
    },
  ];

  const steps = [
    {
      num: "01",
      title: "Visit IEEE Global Portal",
      desc: "Go to ieee.org/membership and click 'Join as a Student'. Enter your basic profile details and academic email address.",
    },
    {
      num: "02",
      title: "Select Student Grade",
      desc: "Choose Undergraduate or Graduate Student. Designate Nepal College of Information Technology (NCIT) as your university.",
    },
    {
      num: "03",
      title: "Enter Branch Code STB98471",
      desc: "Specify Student Branch Code STB98471 so you are automatically linked to our campus unit and local activities.",
    },
    {
      num: "04",
      title: "Complete Dues Payment",
      desc: "Pay annual dues ($27 USD for students) via international card, or reach out to the NCIT Branch Treasurer for membership drive assistance.",
    },
  ];

  const faqs = [
    {
      q: "How much does IEEE Student Membership cost in Nepal?",
      a: "The standard global rate for annual IEEE Student Membership in developing regions (including Nepal) is approximately $27.00 USD per year. During official membership drives and IEEE Day promotions, special promotional codes often provide up to 50% discounts. Society chapter add-ons (like IEEE Computer Society) cost $4 to $8 USD extra.",
    },
    {
      q: "What if I do not have an international credit or dollar card for payment?",
      a: "No problem! The IEEE NCIT Student Branch executive committee organizes collective membership registration drives each semester. Our Branch Treasurer and Counselor assist students with collective payment facilitation and promotional code redemption. Reach out via our contact page or visit our on-campus office.",
    },
    {
      q: "Do I have to be a Computer Science or Electrical student to join?",
      a: "Not at all! IEEE welcomes students from all engineering and computing disciplines, including Software Engineering, Electronics and Communication, Civil Engineering, Data Science, and Information Technology. Anyone passionate about technology and innovation is welcome.",
    },
    {
      q: "How do I access IEEE Xplore and IEEE Collabratec after joining?",
      a: "Once your membership application is approved, IEEE issues an IEEE Account with your official Member Number. You can immediately log into ieeexplore.ieee.org and ieee-collabratec.ieee.org using these credentials to explore research repositories and join specialized technical communities.",
    },
    {
      q: "How does membership help my career and higher studies?",
      a: "IEEE membership demonstrates technical commitment to employers and graduate admissions committees worldwide. It provides access to IEEE resume lab tools, mentorship programs, networking with senior professionals at conferences, and eligibility for international scholarships and travel grants.",
    },
  ];

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  return (
    <div className="w-full bg-body min-h-screen">
      {/* 1. Header */}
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
              MEMBERSHIP ADVANTAGE • STB98471
            </p>
            <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-ieee-navy sm:text-5xl lg:text-6xl">
              Become an IEEE Student Member
            </h1>
            <div className="mx-auto my-6 h-1 w-20 rounded bg-ieee-blue" />
            <p className="text-base leading-relaxed text-secondary sm:text-lg">
              Unlock global research libraries, leadership opportunities, international scholarships, and a lifetime professional network starting right here at {clubConfig.college.name}.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Benefits Grid */}
      <section className="border-b border-stone-200 bg-body py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-ieee-blue">
              Member Privileges
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-ieee-navy sm:text-4xl">
              Why Join IEEE?
            </h2>
            <p className="mt-3 text-base text-secondary sm:text-lg">
              IEEE membership is an investment in your career that distinguishes you from your peers throughout university and beyond.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map((b) => {
              const Icon = b.icon;
              return (
                <div
                  key={b.title}
                  className="group rounded-2xl border border-stone-200 bg-white p-7 shadow-sm transition-all hover:border-ieee-blue/40 hover:shadow-md"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-ieee-blue transition-colors group-hover:bg-ieee-blue group-hover:text-white">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold text-ieee-navy">
                    {b.title}
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-secondary">
                    {b.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Steps Guide & Rates Grid */}
      <section className="border-b border-stone-200 bg-surface py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Left Steps */}
            <div className="space-y-6 lg:col-span-7">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-ieee-blue">
                  STEP-BY-STEP ROADMAP
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold text-ieee-navy sm:text-4xl">
                  How to Register
                </h2>
                <p className="mt-3 text-base text-secondary sm:text-lg">
                  Follow these four simple steps to become an officially recognized IEEE member affiliated with our branch.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 pt-2">
                {steps.map((s) => (
                  <div
                    key={s.num}
                    className="relative rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition-all hover:border-ieee-blue/30"
                  >
                    <span className="absolute top-4 right-5 font-display text-3xl font-black text-stone-200">
                      {s.num}
                    </span>
                    <h3 className="relative z-10 font-display text-lg font-bold text-ieee-navy">
                      {s.title}
                    </h3>
                    <p className="relative z-10 mt-2 text-sm leading-relaxed text-secondary">
                      {s.desc}
                    </p>
                  </div>
                ))}
              </div>

              {/* Payment Assistance Notice */}
              <div className="mt-6 flex items-start space-x-3.5 rounded-2xl border border-brand-200 bg-brand-50/50 p-5 text-secondary">
                <CreditCard className="mt-0.5 h-6 w-6 shrink-0 text-ieee-blue" />
                <div className="text-sm leading-relaxed">
                  <p className="font-bold text-ieee-navy">Need help with international payment?</p>
                  <p className="mt-1">
                    If you don&apos;t hold an international dual-currency card, contact our Executive Committee. We organize semester group drives and assist with payment and promo voucher applications.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Card: Rates & Global Action */}
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-2xl border border-stone-200 bg-white p-7 shadow-sm">
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-ieee-blue">
                  ANNUAL INVESTMENT
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold text-ieee-navy">
                  IEEE Student Dues
                </h3>
                <p className="mt-1 text-sm text-secondary">
                  Special developing region subsidized fee schedule for Nepal.
                </p>

                <div className="my-6 rounded-xl border border-stone-200 bg-stone-50 p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-secondary">
                        Undergraduate Student Rate
                      </p>
                      <p className="mt-1 font-display text-3xl font-black text-ieee-navy">
                        $27.00 <span className="text-base font-normal text-secondary">USD / yr</span>
                      </p>
                    </div>
                    <div className="rounded-xl bg-brand-50 p-3">
                      <Check className="h-6 w-6 text-ieee-blue" />
                    </div>
                  </div>
                </div>

                <div className="space-y-3 border-b border-stone-100 pb-6 text-sm text-secondary">
                  <div className="flex items-center justify-between">
                    <span>Undergraduate Student Grade</span>
                    <strong className="text-stone-900">$27.00 USD</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Graduate Student Grade</span>
                    <strong className="text-stone-900">$27.00 USD</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>IEEE Computer Society Add-on</span>
                    <strong className="text-stone-900">+$8.00 USD</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>IEEE WIE Membership</span>
                    <strong className="text-emerald-700 font-bold">FREE for Students</strong>
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  <Button
                    href="https://www.ieee.org/membership/join/index.html"
                    variant="primary"
                    size="lg"
                    className="w-full"
                  >
                    <span>Register on IEEE Global Portal</span>
                    <ExternalLink className="h-4 w-4 ml-1.5" />
                  </Button>
                  <Button
                    href="/contact"
                    variant="outline"
                    size="lg"
                    className="w-full"
                  >
                    Contact Branch for Payment Help
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FAQ Accordion */}
      <section className="bg-body py-20 sm:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-ieee-blue">
              Got Questions?
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-ieee-navy sm:text-4xl">
              Frequently Asked Questions
            </h2>
            <p className="mt-3 text-base text-secondary sm:text-lg">
              Everything you need to know about joining and making the most of your IEEE membership.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-stone-200 bg-white overflow-hidden shadow-sm transition-all"
                >
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="flex w-full cursor-pointer items-center justify-between p-6 text-left transition-colors hover:bg-stone-50/80"
                    aria-expanded={isOpen}
                  >
                    <span className="font-display text-lg font-bold text-ieee-navy pr-4">
                      {faq.q}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="h-5 w-5 shrink-0 text-ieee-blue" />
                    ) : (
                      <ChevronDown className="h-5 w-5 shrink-0 text-stone-400" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="border-t border-stone-100 bg-stone-50/40 p-6 pt-4 text-base leading-relaxed text-secondary">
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
