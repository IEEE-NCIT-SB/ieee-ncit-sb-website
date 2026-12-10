import type { Metadata } from "next";
import { CreditCard, ExternalLink } from "lucide-react";
import { resolveSite } from "@/lib/tenant/resolve";
import { getMembershipContent } from "@/lib/site-content";
import { getSiteIcon } from "@/lib/site-content/icons";
import { siteOverrides } from "@/site/overrides";
import { Button } from "@/components/ui/button";
import { PageIntro } from "@/components/marketing/page-intro";
import { FaqAccordion } from "./faq-accordion";

const site = resolveSite();
const initialMembership = getMembershipContent(site);

export const metadata: Metadata = {
  title: initialMembership.metadata.title,
  description: initialMembership.metadata.description,
};

export default function MembershipPage() {
  const content = getMembershipContent(resolveSite());
  const IntroComponent = siteOverrides.PageIntro ?? PageIntro;

  return (
    <div className="min-h-screen w-full bg-body">
      <IntroComponent
        eyebrow={content.intro.eyebrow}
        title={content.intro.title}
        description={content.intro.description}
      >
        <div className="flex flex-wrap gap-3">
          <Button href={content.primaryCta.href} variant="primary" size="lg">
            {content.primaryCta.label}
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button href={content.secondaryCta.href} variant="outline" size="lg">
            {content.secondaryCta.label}
          </Button>
        </div>
      </IntroComponent>

      {/* Benefits Grid */}
      <section className="border-b border-site-line bg-site-tint/50 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <h2 className="font-display text-3xl font-bold text-site-ink sm:text-4xl">
              {content.benefitsSection.title}
            </h2>
            <p className="mt-3 text-base text-site-muted sm:text-lg">
              {content.benefitsSection.description}
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {content.benefitsSection.items.map((benefit) => {
              const Icon = getSiteIcon(benefit.icon);
              return (
                <article
                  key={benefit.title}
                  className="rounded-2xl border border-site-line bg-white p-6 shadow-2xs transition-[border-color,box-shadow] duration-150 hover:border-ieee-blue/40 hover:shadow-sm motion-reduce:transition-none"
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-ieee-blue">
                      <Icon aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <h3 className="font-display text-lg font-bold text-site-ink">
                      {benefit.title}
                    </h3>
                  </div>
                  <p className="mt-3 text-base leading-relaxed text-site-muted">
                    {benefit.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Steps Guide & Dues Card */}
      <section className="border-b border-site-line bg-body py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="space-y-6 lg:col-span-7">
              <div>
                <h2 className="font-display text-3xl font-bold text-site-ink sm:text-4xl">
                  {content.stepsSection.title}
                </h2>
                <p className="mt-3 text-base text-site-muted sm:text-lg">
                  {content.stepsSection.description}
                </p>
              </div>

              <ol className="divide-y divide-site-line overflow-hidden rounded-2xl border border-site-line bg-white shadow-2xs">
                {content.stepsSection.items.map((step) => (
                  <li
                    key={step.num}
                    className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-3 p-5 sm:p-6"
                  >
                    <span
                      aria-hidden="true"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 font-mono text-sm font-bold text-ieee-blue"
                    >
                      {step.num}
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-bold text-site-ink">
                        {step.title}
                      </h3>
                      <p className="mt-1.5 text-base leading-relaxed text-site-muted">
                        {step.desc}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <aside className="flex items-start gap-3.5 rounded-xl border border-site-line border-l-4 border-l-ieee-blue bg-site-tint/60 p-5 text-site-muted">
                <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-ieee-blue" />
                <div className="text-base leading-relaxed">
                  <p className="font-bold text-ieee-navy">{content.paymentNotice.title}</p>
                  <p className="mt-1">{content.paymentNotice.body}</p>
                </div>
              </aside>
            </div>

            <div className="lg:sticky lg:top-28 lg:col-span-5">
              <div className="rounded-2xl border border-site-line border-t-4 border-t-ieee-blue bg-white p-6 shadow-xs sm:p-7">
                <h3 className="font-display text-2xl font-bold text-site-ink">
                  {content.duesCard.title}
                </h3>
                <p className="mt-2.5 text-base leading-relaxed text-site-muted">
                  {content.duesCard.body}
                </p>

                <div className="mt-6 space-y-3">
                  <Button
                    href={content.duesCard.primaryCta.href}
                    variant="primary"
                    size="lg"
                    className="w-full"
                  >
                    <span>{content.duesCard.primaryCta.label}</span>
                    <ExternalLink className="ml-1.5 h-4 w-4" />
                  </Button>
                  <Button
                    href={content.duesCard.secondaryCta.href}
                    variant="outline"
                    size="lg"
                    className="w-full"
                  >
                    {content.duesCard.secondaryCta.label}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="bg-site-tint/40 py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl">
            <h2 className="font-display text-3xl font-bold text-site-ink sm:text-4xl">
              {content.faqSection.title}
            </h2>
            <p className="mt-3 text-base text-site-muted sm:text-lg">
              {content.faqSection.description}
            </p>
          </div>

          <FaqAccordion items={content.faqSection.items} />
        </div>
      </section>
    </div>
  );
}
