"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/motion";
import { clubConfig } from "@/config/club.config";

type HeroProps = {
  headline: string;
  subheadline: string;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
};

/**
 * Light stone hero — IEEE brand first on the shared Astryx surface language.
 * Atmosphere via soft blue wash + grid (no dark navy plane).
 */
export function HeroMotion({ headline, subheadline, primaryCta, secondaryCta }: HeroProps) {
  return (
    <section className="relative isolate min-h-[min(88vh,48rem)] overflow-hidden border-b border-stone-200 bg-body text-ieee-navy">
      {/* Soft brand wash — stays in the light family */}
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_90%_70%_at_80%_10%,rgba(0,181,226,0.16),transparent_55%),radial-gradient(ellipse_70%_60%_at_0%_90%,rgba(0,98,155,0.10),transparent_50%),linear-gradient(180deg,#f7f6f3_0%,#eef5f9_100%)]"
      />
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.45]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,98,155,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(0,98,155,0.07) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage: "radial-gradient(ellipse 75% 65% at 70% 35%, black, transparent)",
        }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -right-[10%] top-[-15%] h-[55%] w-[50%] rounded-full bg-ieee-cyan/20 blur-3xl"
        animate={{ opacity: [0.35, 0.55, 0.35], scale: [1, 1.05, 1] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Brand diamond — navy stroke on light */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -right-6 bottom-[-16%] hidden h-[26rem] w-[26rem] text-ieee-blue opacity-[0.12] sm:block lg:right-[3%] lg:h-[32rem] lg:w-[32rem]"
        initial={{ opacity: 0, rotate: -8, scale: 0.94 }}
        animate={{ opacity: 0.12, rotate: 0, scale: 1 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
      >
        <svg viewBox="0 0 100 100" className="h-full w-full" fill="none">
          <path d="M50 5 L95 50 L50 95 L5 50 Z" stroke="currentColor" strokeWidth="1.5" />
          <line x1="50" y1="14" x2="50" y2="86" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M28 44 C 36 34, 64 34, 72 44" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M28 56 C 36 66, 64 66, 72 56" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      </motion.div>

      <div className="relative z-10 mx-auto flex min-h-[min(88vh,48rem)] max-w-7xl flex-col justify-center px-4 py-16 sm:px-6 lg:px-8">
        <FadeIn className="max-w-3xl" y={20}>
          <p className="font-display text-sm font-semibold tracking-[0.22em] text-ieee-blue sm:text-base">
            IEEE
          </p>
          <p className="mt-2 font-display text-2xl font-bold tracking-tight text-ieee-navy sm:text-3xl">
            {clubConfig.shortName} Student Branch
          </p>

          <h1 className="mt-8 font-display text-4xl font-bold leading-[1.08] tracking-tight text-ieee-navy sm:text-5xl lg:text-6xl">
            {headline}
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-secondary sm:text-lg">
            {subheadline}
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            <Button href={primaryCta.href} variant="primary" size="lg">
              {primaryCta.label}
            </Button>
            {secondaryCta && (
              <Button href={secondaryCta.href} variant="outline" size="lg">
                {secondaryCta.label}
              </Button>
            )}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
