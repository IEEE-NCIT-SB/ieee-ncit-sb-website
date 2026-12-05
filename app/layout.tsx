import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import { TenantTheme } from "@/components/tenant/tenant-theme";
import { JsonLdScript } from "@/components/seo/json-ld";
import { clubConfig } from "@/config/club.config";
import { siteBaseUrl } from "@/lib/site-url";
import { resolveSite } from "@/lib/tenant/resolve";
import { organizationJsonLd } from "@/lib/seo/jsonld";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: clubConfig.seo.title,
    template: `%s | ${clubConfig.shortName}`,
  },
  description: clubConfig.seo.description,
  keywords: [...clubConfig.seo.keywords],
  metadataBase: siteBaseUrl,
  openGraph: {
    title: clubConfig.seo.title,
    description: clubConfig.seo.description,
    images: [{ url: clubConfig.seo.ogImage }],
  },
  twitter: {
    card: "summary_large_image",
    title: clubConfig.seo.title,
    description: clubConfig.seo.description,
    images: [clubConfig.seo.ogImage],
  },
  icons: {
    icon: clubConfig.branding.favicon,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const site = resolveSite();
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <body className="min-h-screen bg-site-canvas text-site-ink antialiased">
        {/* Runtime tenant theme — first child of <body> so its :root block
            overrides the static colors.css :root in source order. */}
        <TenantTheme />
        <JsonLdScript data={organizationJsonLd(site)} />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
