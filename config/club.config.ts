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
    secondaryColor: "#00B5E2",
    accentColor: "#C5A059",
    logo: "/images/logo-ieee-ncit.svg",
    ieeeWordmark: "/images/logo-ieee.svg",
    favicon: "/images/logo-ieee-ncit.svg",
  },

  contact: {
    email: "ieee@ncit.edu.np",
    phone: "+977-1-5186059",
    address: "Balkumari, Lalitpur, Nepal",
  },

  branch: {
    code: "STB98471",
    region: "Region 10",
  },

  social: {
    facebook: "https://facebook.com/ieeencit",
    instagram: "https://instagram.com/ieeencit",
    linkedin: "https://linkedin.com/company/ieeencit",
    twitter: "https://twitter.com/ieeencit",
    github: "https://github.com/ieeencit",
    discord: "https://discord.gg/ieeencit",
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
    ogImage: "/og-image.jpg",
  },

  auth: {
    allowedDomains: ["ncit.edu.np"],
    enableGuestRegistration: true,
  },

  navigation: {
    header: [
      { label: "Home", href: "/" },
      { label: "Events", href: "/events" },
      { label: "Blog", href: "/blog" },
      { label: "Team", href: "/team" },
      { label: "Gallery", href: "/gallery" },
      { label: "Contact", href: "/contact" },
    ],
    footer: {
      quickLinks: [
        { label: "About Us", href: "/about" },
        { label: "Join IEEE", href: "https://ieee.org/join" },
      ],
      resources: [
        { label: "IEEE Xplore", href: "https://ieeexplore.ieee.org" },
        { label: "IEEE Spectrum", href: "https://spectrum.ieee.org" },
      ],
    },
  },
} as const;

export type ClubConfig = typeof clubConfig;
