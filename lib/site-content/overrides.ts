import type { ComponentType, ReactNode } from "react";

export type HeroNextEvent = {
  title: string;
  slug: string;
  category: string;
  startDate: string | Date;
  venue: string | null;
  isOnline: boolean;
  mode?: "in_person" | "online" | "hybrid" | null;
};

export type HeroOverrideProps = {
  headline: string;
  subheadline: string;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  nextEvent?: HeroNextEvent | null;
};

export type JoinOverrideProps = {
  eyebrow?: string;
  headline: string;
  body: string;
  cta: { label: string; href: string };
};

export type PageIntroOverrideProps = {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
};

export type CustomSectionProps = {
  id: string;
  props?: Record<string, unknown>;
};

export type SiteOverrides = {
  HomeHero?: ComponentType<HeroOverrideProps>;
  HomeJoinSection?: ComponentType<JoinOverrideProps>;
  PageIntro?: ComponentType<PageIntroOverrideProps>;
  customSections?: Record<string, ComponentType<CustomSectionProps>>;
};
