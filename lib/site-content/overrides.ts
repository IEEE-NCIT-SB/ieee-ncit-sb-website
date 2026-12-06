import type { ComponentType, ReactNode } from "react";

export type HeroOverrideProps = {
  headline: string;
  subheadline: string;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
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
