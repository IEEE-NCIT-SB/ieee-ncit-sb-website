import type { Metadata } from "next";
import Link from "next/link";
import { Award, ArrowRight } from "lucide-react";
import { PageIntro } from "@/components/marketing/page-intro";

export const metadata: Metadata = {
  title: "Awards and recognition",
  description:
    "Recognition records published by the IEEE NCIT Student Branch, with dates and supporting sources.",
};

export default function AchievementsPage() {
  return (
    <div className="min-h-screen w-full bg-body">
      <PageIntro
        eyebrow="Branch and member recognition"
        title="Awards and recognition"
        description="Recognition is listed here when the branch can provide a date and a supporting source."
      />

      <section className="border-b border-site-line bg-site-canvas py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-start gap-4 border-y border-site-line py-7 sm:py-9">
            <span className="mt-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-50 text-ieee-blue">
              <Award className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold text-site-ink sm:text-2xl">
                No recognition records are published yet
              </h2>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-site-muted">
                We are keeping this page clear until the branch has records it can verify. Check current activities and student work in the meantime.
              </p>
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
                <Link href="/events" className="inline-flex items-center gap-2 font-semibold text-site-brand hover:underline">
                  Browse events <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href="/blog" className="inline-flex items-center gap-2 font-semibold text-site-brand hover:underline">
                  Read student articles <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
