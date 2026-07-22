import type { Metadata } from "next";
import { SessionProvider } from "next-auth/react";
import { AnalyticsProvider } from "@/lib/analytics";
import { clubConfig } from "@/config/club.config";
import { Header } from "@/components/layouts/header";
import { Footer } from "@/components/layouts/footer";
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
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-white text-gray-900 antialiased">
        <SessionProvider>
          <AnalyticsProvider>
            <div className="flex min-h-screen flex-col">
              <Header />
              <main className="flex-1">{children}</main>
              <Footer />
            </div>
          </AnalyticsProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
