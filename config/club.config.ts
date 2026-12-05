export const clubConfig = {
  name: "IEEE NCIT Student Branch",
  shortName: "IEEE NCIT",
  slug: "ieee-ncit",

  parentOrg: {
    name: "IEEE",
    fullName: "Institute of Electrical and Electronics Engineers",
    url: "https://ieee.org",
    logo: "/parent-logo.svg",
  },

  college: {
    name: "NCIT",
    fullName: "Nepal College of Information Technology",
    url: "https://ncit.edu.np",
    location: "Balkumari, Lalitpur",
  },

  branding: {
    primaryColor: "#00629B",
    navyColor: "#002855",
    secondaryColor: "#00B5E2",
    accentColor: "#C5A059",
    logo: "/images/logo-ieee-ncit.svg",
    ieeeWordmark: "/images/logo-ieee.svg",
    favicon: "/images/logo-ieee-ncit.svg",
    footerBackground: "/images/ieee/footer-bkg.png",
  },

  contact: {
    email: "ieee@ncit.edu.np",
    phone: "+977-1-5186059",
    address: "Balkumari, Lalitpur, Nepal",
  },

  branch: {
    code: "STB98471",
    region: "Region 10",
    section: "Nepal Section",
  },

  social: {
    facebook: "",
    instagram: "",
    linkedin: "https://www.linkedin.com/company/ieee-ncit",
    twitter: "",
    github: "",
    discord: "",
  },

  features: {
    enableBlog: true,
    enableGallery: true,
    enableMemberDirectory: true,
    enableEventRegistration: true,
    enableContactForm: true,
    enableNewsletter: false,
  },

  seo: {
    title: "IEEE NCIT Student Branch",
    description: "Official website of IEEE NCIT Student Branch — empowering students through technology, innovation, and professional growth.",
    keywords: ["IEEE", "NCIT", "student branch", "Nepal", "engineering"],
    ogImage: "/og-image.png",
  },

  auth: {
    allowedDomains: ["ncit.edu.np"],
    enableGuestRegistration: true,
  },

  /**
   * Tenant copy — every user-facing string that must not be hardcoded in a
   * shared component. Components read these via `resolveSite().strings`.
   */
  strings: {
    branchTitle: "IEEE Nepal College of Information Technology Student Branch",
    branchTitleSuffix: "Student Branch",
    heroEyebrow: "IEEE NCIT Student Branch",
    footerTagline:
      "A student community at NCIT for learning, building, and sharing technology.",
    searchLabel: "Search IEEE NCIT",
    organizerLine: "Organized by IEEE NCIT Student Branch",
    locationLine: "Balkumari, Lalitpur, Nepal",
    campusName: "NCIT Campus",
    affiliationLine: "Region 10 (Asia-Pacific) · Nepal Section",
  },

  /**
   * IEEE corporate chrome — IEEE-fixed global page elements. Centralized here
   * (rather than inlined in components) so a fork can override them if it is not
   * an IEEE entity. `icon` keys map to a registry in the footer component.
   */
  ieeeChrome: {
    utility: [
      { label: "IEEE.org", href: "https://www.ieee.org" },
      { label: "IEEE Xplore Digital Library", href: "https://ieeexplore.ieee.org" },
      { label: "IEEE Standards", href: "https://standards.ieee.org" },
      { label: "IEEE Spectrum", href: "https://spectrum.ieee.org" },
      { label: "More Sites", href: "https://www.ieee.org/sitemap.html" },
    ],
    corporate: [
      { label: "Home", href: "https://www.ieee.org/" },
      { label: "Sitemap", href: "https://www.ieee.org/sitemap.html" },
      { label: "Accessibility", href: "https://www.ieee.org/accessibility-statement.html" },
      {
        label: "Nondiscrimination Policy",
        href: "https://www.ieee.org/about/corporate/governance/p9-26.html",
      },
      {
        label: "IEEE Ethics Reporting",
        href: "https://secure.ethicspoint.com/domain/media/en/gui/20410/index.html",
      },
      { label: "IEEE Privacy Policy", href: "https://www.ieee.org/security-privacy.html" },
      { label: "Terms", href: "https://www.ieee.org/about/help/site-terms-conditions.html" },
    ],
    socials: [
      { label: "Twitter", href: "https://twitter.com/IEEEorg", icon: "twitter" },
      { label: "Facebook", href: "https://www.facebook.com/IEEE.org/", icon: "facebook" },
      { label: "LinkedIn", href: "https://www.linkedin.com/company/ieee", icon: "linkedin" },
      { label: "YouTube", href: "https://www.youtube.com/user/IEEEorg", icon: "youtube" },
      { label: "Instagram", href: "https://www.instagram.com/ieeeorg/", icon: "instagram" },
    ],
  },

  navigation: {
    header: [
      { label: "Home", href: "/" },
      { label: "About", href: "/about" },
      { label: "Events", href: "/events" },
      { label: "Membership", href: "/membership" },
      { label: "Team", href: "/team" },
      { label: "Achievements", href: "/achievements" },
      { label: "Gallery", href: "/gallery" },
      { label: "Blog", href: "/blog" },
      { label: "Contact", href: "/contact" },
    ],
    footer: {
      quickLinks: [
        { label: "About Us", href: "/about" },
        { label: "Events & Workshops", href: "/events" },
        { label: "Student Membership", href: "/membership" },
        { label: "Executive Committee", href: "/team" },
        { label: "Awards & Recognition", href: "/achievements" },
      ],
      resources: [
        { label: "Photo Gallery", href: "/gallery" },
        { label: "Articles & Blog", href: "/blog" },
        { label: "Contact Us", href: "/contact" },
        { label: "IEEE Xplore Library", href: "https://ieeexplore.ieee.org" },
        { label: "IEEE Spectrum", href: "https://spectrum.ieee.org" },
        { label: "IEEE Collabratec", href: "https://ieee-collabratec.ieee.org" },
      ],
    },
  },
} as const;

export type ClubConfig = typeof clubConfig;
