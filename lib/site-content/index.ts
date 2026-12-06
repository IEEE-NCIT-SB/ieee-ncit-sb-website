import homeJson from "@/site/content/home.json";
import aboutJson from "@/site/content/about.json";
import membershipJson from "@/site/content/membership.json";
import achievementsJson from "@/site/content/achievements.json";
import contactJson from "@/site/content/contact.json";
import pagesJson from "@/site/content/pages.json";
import siteJson from "@/site/site.json";
import { resolveSite } from "@/lib/tenant/resolve";
import type { ResolvedSite } from "@/lib/tenant/types";
import {
  aboutContentSchema,
  achievementsContentSchema,
  contactContentSchema,
  homeContentSchema,
  membershipContentSchema,
  pagesContentSchema,
  siteConfigSchema,
  type AboutContent,
  type AchievementsContent,
  type ContactContent,
  type HomeContent,
  type MembershipContent,
  type PagesContent,
  type SiteConfig,
} from "./schemas";

function buildTokens(site: ResolvedSite): Record<string, string> {
  return {
    name: site.identity.name,
    shortName: site.identity.shortName,
    slug: site.identity.slug,
    collegeName: site.identity.college.name,
    collegeFullName: site.identity.college.fullName,
    collegeLocation: site.identity.college.location,
    branchCode: site.identity.branch.code,
    region: site.identity.branch.region,
    section: site.identity.branch.section,
    contactEmail: site.identity.contact.email,
  };
}

function interpolateValue<T>(value: T, tokens: Record<string, string>): T {
  if (typeof value === "string") {
    return value.replace(/\{\{(\w+)\}\}/g, (full, key: string) =>
      key in tokens ? tokens[key]! : full,
    ) as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => interpolateValue(item, tokens)) as T;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = interpolateValue(v, tokens);
    }
    return out as T;
  }
  return value;
}

export function getSiteConfig(): SiteConfig {
  return siteConfigSchema.parse(siteJson);
}

export function getHomeContent(site: ResolvedSite = resolveSite()): HomeContent {
  return interpolateValue(homeContentSchema.parse(homeJson), buildTokens(site));
}

export function getAboutContent(site: ResolvedSite = resolveSite()): AboutContent {
  return interpolateValue(aboutContentSchema.parse(aboutJson), buildTokens(site));
}

export function getMembershipContent(site: ResolvedSite = resolveSite()): MembershipContent {
  return interpolateValue(membershipContentSchema.parse(membershipJson), buildTokens(site));
}

export function getAchievementsContent(site: ResolvedSite = resolveSite()): AchievementsContent {
  return interpolateValue(achievementsContentSchema.parse(achievementsJson), buildTokens(site));
}

export function getContactContent(site: ResolvedSite = resolveSite()): ContactContent {
  return interpolateValue(contactContentSchema.parse(contactJson), buildTokens(site));
}

export function getPagesContent(site: ResolvedSite = resolveSite()): PagesContent {
  return interpolateValue(pagesContentSchema.parse(pagesJson), buildTokens(site));
}

export function validateAllSiteContent() {
  return {
    site: siteConfigSchema.parse(siteJson),
    home: homeContentSchema.parse(homeJson),
    about: aboutContentSchema.parse(aboutJson),
    membership: membershipContentSchema.parse(membershipJson),
    achievements: achievementsContentSchema.parse(achievementsJson),
    contact: contactContentSchema.parse(contactJson),
    pages: pagesContentSchema.parse(pagesJson),
  };
}
