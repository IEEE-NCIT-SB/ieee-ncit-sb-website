import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Design System",
  robots: { index: false, follow: false },
};

export default function StyleGuideLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-site-canvas text-site-ink">
      <header className="sticky top-0 z-[var(--z-header)] border-b border-site-line bg-ieee-navy text-white">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-6 py-3">
          <span className="font-display text-lg font-semibold tracking-tight">
            IEEE NCIT · Design System
          </span>
          <Link href="/" className="rounded text-sm text-white/80 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan">
            ← Back to site
          </Link>
        </div>
      </header>
      {children}
    </div>
  );
}
