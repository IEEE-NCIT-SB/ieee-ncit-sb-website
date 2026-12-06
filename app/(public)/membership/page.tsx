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
      <section className="border-b border-site-line bg-body py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl">
            <p className="text-sm font-semibold text-site-brand">
              {content.benefitsSection.eyebrow}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-site-ink sm:text-4xl">
              {content.benefitsSection.title}
            </h2>
            <p className="mt-3 text-base text-site-muted sm:text-lg">
              {content.benefitsSection.description}
            </p>
          </div>

          <div className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
            {content.benefitsSection.items.map((benefit) => {
              const Icon = getSiteIcon(benefit.icon);
              return (
                <article key={benefit.title} className="border-t border-site-line py-5">
                  <div className="flex items-start gap-3">
                    <Icon aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-site-brand" />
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
      <section className="border-b border-site-line bg-surface py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="space-y-6 lg:col-span-7">
              <div>
                <p className="text-sm font-semibold text-site-brand">
                  {content.stepsSection.eyebrow}
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold text-site-ink sm:text-4xl">
                  {content.stepsSection.title}
                </h2>
                <p className="mt-3 text-base text-site-muted sm:text-lg">
                  {content.stepsSection.description}
                </p>
              </div>

              <ol className="divide-y divide-site-line border-y border-site-line">
                {content.stepsSection.items.map((step) => (
                  <li
                    key={step.num}
                    className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 py-5"
                  >
                    <span
                      aria-hidden="true"
                      className="font-display text-2xl font-bold text-site-brand"
                    >
                      {step.num}
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-bold text-site-ink">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-base leading-relaxed text-site-muted">
                        {step.desc}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <aside className="mt-6 flex items-start gap-3 border-l-4 border-site-brand bg-site-tint p-5 text-site-muted">
                <CreditCard className="mt-0.5 h-6 w-6 shrink-0 text-ieee-blue" />
                <div className="text-base leading-relaxed">
                  <p className="font-bold text-ieee-navy">{content.paymentNotice.title}</p>
                  <p className="mt-1">{content.paymentNotice.body}</p>
                </div>
              </aside>
            </div>

            <div className="space-y-6 lg:col-span-5">
              <div className="border-t-2 border-site-brand bg-site-canvas pt-5">
                <p className="text-sm font-semibold text-site-brand">
                  {content.duesCard.eyebrow}
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold text-site-ink">
                  {content.duesCard.title}
                </h3>
                <p className="mt-2 text-base leading-relaxed text-site-muted">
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
      <section className="bg-body py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl">
            <p className="text-sm font-semibold text-site-brand">
              {content.faqSection.eyebrow}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-site-ink sm:text-4xl">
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
