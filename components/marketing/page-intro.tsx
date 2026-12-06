import type { ReactNode } from "react";

type PageIntroProps = {
  eyebrow?: string;
  title: string;
  description: string;
  children?: ReactNode;
};

/** A quiet, left-aligned introduction shared by public pages. */
export function PageIntro({ eyebrow: _eyebrow, title, description, children }: PageIntroProps) {
  return (
    <section className="border-b border-site-line bg-site-canvas">
      <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="max-w-4xl">
          <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-site-ink sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-site-muted sm:mt-5 sm:text-lg">
            {description}
          </p>
          {children ? <div className="mt-6 sm:mt-7">{children}</div> : null}
        </div>
      </div>
    </section>
  );
}
