import type { Metadata } from "next";
import Link from "next/link";
import { Award, ArrowRight, CheckCircle2, ExternalLink } from "lucide-react";
import { resolveSite } from "@/lib/tenant/resolve";
import { getAchievementsContent } from "@/lib/site-content";
import { siteOverrides } from "@/site/overrides";
import { ui } from "@/lib/design";
import { Badge } from "@/components/ui/badge";
import { PageIntro } from "@/components/marketing/page-intro";

const site = resolveSite();
const initialAchievements = getAchievementsContent(site);

export const metadata: Metadata = {
  title: initialAchievements.metadata.title,
  description: initialAchievements.metadata.description,
};

export default function AchievementsPage() {
  const content = getAchievementsContent(resolveSite());
  const IntroComponent = siteOverrides.PageIntro ?? PageIntro;

  return (
    <div className="min-h-screen w-full bg-body">
      <IntroComponent
        eyebrow={content.intro.eyebrow}
        title={content.intro.title}
        description={content.intro.description}
      />

      <section className="border-b border-site-line bg-site-canvas py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          {content.records.length === 0 ? (
            <div className="flex flex-col items-start gap-4 rounded-2xl border border-site-line bg-white p-6 shadow-2xs sm:flex-row sm:p-8">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-ieee-blue">
                <Award className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-xl font-bold text-site-ink sm:text-2xl">
                  {content.emptyState.title}
                </h2>
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-site-muted">
                  {content.emptyState.body}
                </p>
                <div className="mt-6 flex flex-wrap gap-2.5">
                  {content.emptyState.links.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={ui.chip}
                    >
                      <span>{link.label}</span>
                      <ArrowRight className="h-4 w-4 text-ieee-blue" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {content.records.map((record) => (
                <article
                  key={`${record.year}-${record.title}`}
                  className="rounded-2xl border border-site-line bg-white p-5 shadow-2xs transition-[border-color,box-shadow] duration-150 hover:border-ieee-blue/40 hover:shadow-sm motion-reduce:transition-none sm:p-7"
                >
                  <div className="flex flex-wrap items-center gap-2.5 text-sm">
                    <Badge variant="info">{record.year}</Badge>
                    <Badge variant="default">{record.category}</Badge>
                    {record.verified ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-status-success-strong">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        Verified Record
                      </span>
                    ) : null}
                  </div>
                  <h2 className="mt-3 font-display text-xl font-bold text-site-ink sm:text-2xl">
                    {record.title}
                  </h2>
                  <p className="mt-1 text-sm font-semibold text-site-brand">{record.issuer}</p>
                  <p className="mt-3 max-w-3xl text-base leading-relaxed text-site-muted">
                    {record.summary}
                  </p>
                  {record.sourceUrl ? (
                    <a
                      href={record.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${ui.chip} mt-4`}
                    >
                      <span>View supporting source</span>
                      <ExternalLink className="h-4 w-4 text-ieee-blue" aria-hidden="true" />
                    </a>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
