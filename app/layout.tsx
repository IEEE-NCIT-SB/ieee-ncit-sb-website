import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import { clubConfig } from "@/config/club.config";
import { SiteChrome } from "@/components/layouts/site-chrome";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: clubConfig.seo.title,
    template: `%s | ${clubConfig.shortName}`,
  },
  description: clubConfig.seo.description,
  keywords: [...clubConfig.seo.keywords],
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  openGraph: {
    title: clubConfig.seo.title,
    description: clubConfig.seo.description,
    images: [{ url: clubConfig.seo.ogImage }],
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
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <body className="min-h-screen bg-[var(--color-background-body)] text-[var(--color-text-primary)] antialiased">
        <Providers>
          <SiteChrome>{children}</SiteChrome>
        </Providers>
      </body>
    </html>
  );
}
