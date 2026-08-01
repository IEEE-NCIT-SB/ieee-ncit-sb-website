"use client";

import { motion } from "framer-motion";
import { Award } from "lucide-react";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/motion";
import { ProgressiveBlur } from "@/components/ui/skiper-ui/skiper41";

type HeroProps = {
  headline: string;
  subheadline: string;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
};

/** Light stone hero — Astryx typography + Framer/Skiper motion */
export function HeroMotion({ headline, subheadline, primaryCta, secondaryCta }: HeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-stone-200 bg-body">
      <div className="absolute inset-0 opacity-40">
        <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="ieee-grid" width="48" height="48" patternUnits="userSpaceOnUse">
              <path
                d="M 48 0 L 0 0 0 48"
                fill="none"
                stroke="#00629B"
                strokeWidth="0.5"
                strokeOpacity="0.18"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#ieee-grid)" />
        </svg>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <FadeIn className="max-w-3xl" y={24}>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-ieee-blue/20 bg-surface px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-ieee-blue shadow-sm">
            <Award className="h-3.5 w-3.5 text-ieee-blue" />
            <span>Official IEEE Student Branch</span>
          </div>

          <Heading level={1} type="display-2" color="primary" className="!font-display !text-ieee-navy">
            {headline}
          </Heading>

          <Text type="body" color="secondary" display="block" className="mt-5 max-w-2xl !text-lg !leading-relaxed">
            {subheadline}
          </Text>

          <div className="mt-8 flex flex-wrap gap-4">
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

      <ProgressiveBlur
        position="bottom"
        backgroundColor="#f7f6f3"
        height="120px"
        blurAmount="6px"
      />

      <motion.div
        aria-hidden
        className="pointer-events-none absolute -right-16 bottom-0 h-64 w-64 rounded-full bg-ieee-cyan/15 blur-3xl"
        animate={{ scale: [1, 1.12, 1], opacity: [0.4, 0.65, 0.4] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
    </section>
  );
}
