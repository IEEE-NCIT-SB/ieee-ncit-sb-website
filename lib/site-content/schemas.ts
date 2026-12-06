import { z } from "zod";
import { SITE_ICON_NAMES } from "./icons";

const iconNameSchema = z.enum(SITE_ICON_NAMES);
const linkSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
});

export const siteConfigSchema = z.object({
  name: z.string().min(1),
  shortName: z.string().min(1),
  slug: z.string().min(1),
  parentOrg: z.object({
    name: z.string().min(1),
    fullName: z.string().min(1),
    url: z.string().min(1),
    logo: z.string().min(1),
  }),
  college: z.object({
    name: z.string().min(1),
    fullName: z.string().min(1),
    url: z.string().min(1),
    location: z.string().min(1),
  }),
  branding: z.object({
    primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    navyColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    secondaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    logo: z.string().min(1),
    ieeeWordmark: z.string().min(1),
    favicon: z.string().min(1),
    footerBackground: z.string().min(1),
  }),
  contact: z.object({
    email: z.string().email(),
    phone: z.string().min(1),
    address: z.string().min(1),
  }),
  branch: z.object({
    code: z.string().min(1),
    region: z.string().min(1),
    section: z.string().min(1),
  }),
  social: z.object({
    facebook: z.string(),
    instagram: z.string(),
    linkedin: z.string(),
    twitter: z.string(),
    github: z.string(),
    discord: z.string(),
  }),
  features: z.object({
    enableBlog: z.boolean(),
    enableGallery: z.boolean(),
    enableMemberDirectory: z.boolean(),
    enableEventRegistration: z.boolean(),
    enableContactForm: z.boolean(),
    enableNewsletter: z.boolean(),
  }),
  seo: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    keywords: z.array(z.string()),
    ogImage: z.string().min(1),
  }),
  auth: z.object({
    allowedDomains: z.array(z.string()),
    enableGuestRegistration: z.boolean(),
  }),
  strings: z.object({
    branchTitle: z.string().min(1),
    branchTitleSuffix: z.string().min(1),
    heroEyebrow: z.string().min(1),
    footerTagline: z.string().min(1),
    searchLabel: z.string().min(1),
    organizerLine: z.string().min(1),
    locationLine: z.string().min(1),
    campusName: z.string().min(1),
    affiliationLine: z.string().min(1),
  }),
  ieeeChrome: z.object({
    utility: z.array(linkSchema),
    corporate: z.array(linkSchema),
    socials: z.array(
      z.object({
        label: z.string().min(1),
        href: z.string().min(1),
        icon: z.string().min(1),
      }),
    ),
  }),
  navigation: z.object({
    header: z.array(linkSchema),
    footer: z.object({
      quickLinks: z.array(linkSchema),
      resources: z.array(linkSchema),
    }),
  }),
});

export type SiteConfig = z.infer<typeof siteConfigSchema>;

const homeHeroSectionSchema = z.object({
  id: z.string().optional(),
  type: z.literal("hero"),
  enabled: z.boolean().default(true),
  headline: z.string().optional(),
  subheadline: z.string().optional(),
  primaryCta: linkSchema.optional(),
  secondaryCta: linkSchema.optional(),
});

const homeAnnouncementsSectionSchema = z.object({
  id: z.string().optional(),
  type: z.literal("announcements"),
  enabled: z.boolean().default(true),
});

const homeEventsSectionSchema = z.object({
  id: z.string().optional(),
  type: z.literal("events"),
  enabled: z.boolean().default(true),
  title: z.string().optional(),
  limit: z.number().int().min(1).max(12).default(4),
});

const homePostsSectionSchema = z.object({
  id: z.string().optional(),
  type: z.literal("posts"),
  enabled: z.boolean().default(true),
  title: z.string().optional(),
  limit: z.number().int().min(1).max(12).default(4),
});

const homeWaysSectionSchema = z.object({
  id: z.string().optional(),
  type: z.literal("ways_to_take_part"),
  enabled: z.boolean().default(true),
  eyebrow: z.string().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  items: z
    .array(
      z.object({
        href: z.string().min(1),
        label: z.string().min(1),
        detail: z.string().min(1),
        icon: iconNameSchema,
      }),
    )
    .optional(),
});

const homeCtaSectionSchema = z.object({
  id: z.string().optional(),
  type: z.literal("cta"),
  enabled: z.boolean().default(true),
  eyebrow: z.string().optional(),
  headline: z.string().optional(),
  body: z.string().optional(),
  cta: linkSchema.optional(),
});

const homeCardsGridSectionSchema = z.object({
  id: z.string().min(1),
  type: z.literal("cards_grid"),
  enabled: z.boolean().default(true),
  eyebrow: z.string().optional(),
  title: z.string().min(1),
  description: z.string().optional(),
  columns: z.union([z.literal(2), z.literal(3), z.literal(4)]).default(3),
  tone: z.enum(["canvas", "tint"]).default("canvas"),
  items: z
    .array(
      z.object({
        icon: iconNameSchema.optional(),
        title: z.string().min(1),
        description: z.string().min(1),
        href: z.string().optional(),
        linkLabel: z.string().optional(),
      }),
    )
    .min(1),
});

const homeHighlightBandSectionSchema = z.object({
  id: z.string().min(1),
  type: z.literal("highlight_band"),
  enabled: z.boolean().default(true),
  eyebrow: z.string().optional(),
  title: z.string().min(1),
  body: z.string().min(1),
  tone: z.enum(["canvas", "tint"]).default("tint"),
  primaryCta: linkSchema.optional(),
  secondaryCta: linkSchema.optional(),
});

const homeCustomSectionSchema = z.object({
  id: z.string().min(1),
  type: z.literal("custom"),
  enabled: z.boolean().default(true),
  component: z.string().min(1),
  props: z.record(z.unknown()).optional(),
});

export const homeSectionSchema = z.discriminatedUnion("type", [
  homeHeroSectionSchema,
  homeAnnouncementsSectionSchema,
  homeEventsSectionSchema,
  homePostsSectionSchema,
  homeWaysSectionSchema,
  homeCtaSectionSchema,
  homeCardsGridSectionSchema,
  homeHighlightBandSectionSchema,
  homeCustomSectionSchema,
]);

export const homeContentSchema = z.object({
  sections: z.array(homeSectionSchema).min(1),
});

export type HomeSection = z.infer<typeof homeSectionSchema>;
export type HomeContent = z.infer<typeof homeContentSchema>;

const pageMetaSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
});

const pageIntroSchema = z.object({
  eyebrow: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
});

export const aboutContentSchema = z.object({
  metadata: pageMetaSchema,
  intro: pageIntroSchema,
  specs: z.object({
    branchCodeSub: z.string().min(1),
    regionSub: z.string().min(1),
    sectionSub: z.string().min(1),
    institutionLabel: z.string().min(1),
  }),
  storySections: z
    .array(
      z.object({
        eyebrow: z.string().min(1),
        heading: z.string().min(1),
        paragraphs: z.array(z.string().min(1)).min(1),
        link: linkSchema.optional(),
      }),
    )
    .min(1),
  vision: z.object({
    title: z.string().min(1),
    body: z.string().min(1),
  }),
  mission: z.object({
    title: z.string().min(1),
    body: z.string().min(1),
  }),
  objectivesTitle: z.string().min(1),
  objectives: z.array(z.string().min(1)).min(1),
  pillarsSection: z.object({
    eyebrow: z.string().min(1),
    title: z.string().min(1),
    description: z.string().min(1),
    items: z
      .array(
        z.object({
          icon: iconNameSchema,
          title: z.string().min(1),
          description: z.string().min(1),
        }),
      )
      .min(1),
  }),
  cta: z.object({
    eyebrow: z.string().min(1),
    title: z.string().min(1),
    description: z.string().min(1),
    primaryCta: linkSchema,
    secondaryCta: linkSchema,
  }),
});

export type AboutContent = z.infer<typeof aboutContentSchema>;

export const membershipContentSchema = z.object({
  metadata: pageMetaSchema,
  intro: pageIntroSchema,
  primaryCta: linkSchema,
  secondaryCta: linkSchema,
  benefitsSection: z.object({
    eyebrow: z.string().min(1),
    title: z.string().min(1),
    description: z.string().min(1),
    items: z
      .array(
        z.object({
          icon: iconNameSchema,
          title: z.string().min(1),
          description: z.string().min(1),
        }),
      )
      .min(1),
  }),
  stepsSection: z.object({
    eyebrow: z.string().min(1),
    title: z.string().min(1),
    description: z.string().min(1),
    items: z
      .array(
        z.object({
          num: z.string().min(1),
          title: z.string().min(1),
          desc: z.string().min(1),
        }),
      )
      .min(1),
  }),
  paymentNotice: z.object({
    title: z.string().min(1),
    body: z.string().min(1),
  }),
  duesCard: z.object({
    eyebrow: z.string().min(1),
    title: z.string().min(1),
    body: z.string().min(1),
    primaryCta: linkSchema,
    secondaryCta: linkSchema,
  }),
  faqSection: z.object({
    eyebrow: z.string().min(1),
    title: z.string().min(1),
    description: z.string().min(1),
    items: z
      .array(
        z.object({
          q: z.string().min(1),
          a: z.string().min(1),
        }),
      )
      .min(1),
  }),
});

export type MembershipContent = z.infer<typeof membershipContentSchema>;

export const achievementsContentSchema = z.object({
  metadata: pageMetaSchema,
  intro: pageIntroSchema,
  emptyState: z.object({
    title: z.string().min(1),
    body: z.string().min(1),
    links: z.array(linkSchema),
  }),
  records: z.array(
    z.object({
      title: z.string().min(1),
      year: z.string().min(1),
      category: z.string().min(1),
      issuer: z.string().min(1),
      summary: z.string().min(1),
      sourceUrl: z.string().optional(),
      verified: z.boolean().default(true),
    }),
  ),
});

export type AchievementsContent = z.infer<typeof achievementsContentSchema>;

export const contactContentSchema = z.object({
  metadata: pageMetaSchema,
  intro: pageIntroSchema,
  infoHeading: z.string().min(1),
  formEyebrow: z.string().min(1),
  formTitle: z.string().min(1),
  formDescription: z.string().min(1),
});

export type ContactContent = z.infer<typeof contactContentSchema>;

export const pagesContentSchema = z.object({
  team: z.object({
    metadata: pageMetaSchema,
    intro: pageIntroSchema,
  }),
  gallery: z.object({
    metadata: pageMetaSchema,
    intro: pageIntroSchema,
  }),
  search: z.object({
    intro: pageIntroSchema,
    suggestions: z.array(z.string().min(1)),
  }),
});

export type PagesContent = z.infer<typeof pagesContentSchema>;
