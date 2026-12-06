import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getSiteIcon, type SiteIconName } from "@/lib/site-content/icons";

export function SiteCardsGridSection({
  eyebrow,
  title,
  description,
  columns = 3,
  tone = "canvas",
  items,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  columns?: 2 | 3 | 4;
  tone?: "canvas" | "tint";
  items: {
    icon?: SiteIconName;
    title: string;
    description: string;
    href?: string;
    linkLabel?: string;
  }[];
}) {
  const gridCols =
    columns === 2
      ? "sm:grid-cols-2"
      : columns === 4
        ? "sm:grid-cols-2 lg:grid-cols-4"
        : "sm:grid-cols-2 lg:grid-cols-3";

  const bgClass = tone === "tint" ? "bg-site-tint" : "bg-site-canvas";

  return (
    <section className={`border-b border-site-line ${bgClass} py-14 sm:py-20`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl sm:mb-10">
          {eyebrow ? (
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-site-brand">
              {eyebrow}
            </p>
          ) : null}
          <h2 className="mt-2 font-display text-section font-bold tracking-tight text-site-ink">
            {title}
          </h2>
          {description ? (
            <p className="mt-3 text-base leading-relaxed text-site-muted sm:text-lg">
              {description}
            </p>
          ) : null}
        </div>

        <div className={`grid gap-6 ${gridCols}`}>
          {items.map((item) => {
            const Icon = item.icon ? getSiteIcon(item.icon) : null;
            return (
              <article
                key={item.title}
                className="flex flex-col justify-between rounded-xl border border-site-line bg-site-canvas p-6 shadow-xs"
              >
                <div>
                  {Icon ? (
                    <span className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-ieee-blue">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                  ) : null}
                  <h3 className="font-display text-lg font-bold text-site-ink">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-base leading-relaxed text-site-muted">
                    {item.description}
                  </p>
                </div>
                {item.href ? (
                  <Link
                    href={item.href}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-site-brand hover:underline"
                  >
                    <span>{item.linkLabel || "Learn more"}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                ) : null}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function SiteHighlightBandSection({
  eyebrow,
  title,
  body,
  tone = "tint",
  primaryCta,
  secondaryCta,
}: {
  eyebrow?: string;
  title: string;
  body: string;
  tone?: "canvas" | "tint";
  primaryCta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
}) {
  const bgClass = tone === "tint" ? "bg-site-tint" : "bg-site-canvas";

  return (
    <section className={`border-b border-site-line ${bgClass} py-14 sm:py-20`}>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="max-w-2xl">
          {eyebrow ? (
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-site-brand">
              {eyebrow}
            </p>
          ) : null}
          <h2 className="mt-2 font-display text-section font-bold tracking-tight text-site-ink">
            {title}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-site-muted sm:text-lg">
            {body}
          </p>
        </div>

        {primaryCta || secondaryCta ? (
          <div className="flex flex-wrap gap-3 shrink-0">
            {primaryCta ? (
              <Button href={primaryCta.href} variant="primary" size="lg">
                {primaryCta.label}
              </Button>
            ) : null}
            {secondaryCta ? (
              <Button href={secondaryCta.href} variant="outline" size="lg">
                {secondaryCta.label}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
