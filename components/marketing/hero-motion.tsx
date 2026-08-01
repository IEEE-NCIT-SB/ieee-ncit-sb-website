"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/motion";
import BranchLogo from "@/components/branding/BranchLogo";
import IEEEDiamond from "@/components/branding/IEEEDiamond";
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
export function HeroMotion({ headline, subheadline, primaryCta, secondaryCta }: HeroProps) {
  return (
    <section className="relative isolate overflow-hidden border-b border-stone-200 bg-body text-ieee-navy">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_85%_15%,rgba(0,181,226,0.14),transparent_55%),linear-gradient(180deg,#f7f6f3_0%,#eef4f8_100%)]"
      />
      <div
        aria-hidden
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,98,155,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(0,98,155,0.06) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse 70% 60% at 75% 40%, black, transparent)",
        }}
      />

      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-24">
        <FadeIn className="lg:col-span-7" y={18}>
          <div className="mb-8 flex items-center gap-4">
            <BranchLogo className="h-14 w-14 shrink-0 sm:h-16 sm:w-16" />
            <div>
              <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-ieee-blue">
                Official student branch
              </p>
              <p className="mt-1.5 font-display text-lg font-bold leading-none text-ieee-navy sm:text-xl">
                {clubConfig.shortName}
              </p>
            </div>
          </div>

          <h1 className="max-w-2xl font-display text-[2.35rem] font-bold leading-[1.12] tracking-tight text-ieee-navy sm:text-5xl lg:text-[3.25rem]">
            {headline}
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-secondary sm:text-lg">
            {subheadline}
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Button href={primaryCta.href} variant="primary" size="lg">
              {primaryCta.label}
            </Button>
            {secondaryCta && (
              <Button href={secondaryCta.href} variant="outline" size="lg">
                {secondaryCta.label}
              </Button>
            )}
          </div>

          <p className="mt-8 text-xs text-secondary">
            Part of{" "}
            <Link href={clubConfig.college.url} className="font-semibold text-ieee-blue hover:underline">
              {clubConfig.college.fullName}
            </Link>
            {" · "}
            {clubConfig.branch.region}
          </p>
        </FadeIn>

        <motion.div
          aria-hidden
          className="relative hidden min-h-[22rem] lg:col-span-5 lg:block xl:min-h-[26rem]"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="absolute inset-4 rounded-full bg-[radial-gradient(circle_at_center,rgba(0,181,226,0.18),transparent_65%)]" />
          <div className="absolute inset-0 flex items-center justify-center overflow-visible">
            <IEEEDiamond className="h-72 w-72 opacity-[0.16] xl:h-80 xl:w-80" alt="" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
