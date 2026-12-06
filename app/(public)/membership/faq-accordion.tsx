"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

export function FaqAccordion({
  items,
}: {
  items: { q: string; a: string }[];
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-site-line border-y border-site-line">
      {items.map((faq, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={faq.q}>
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex min-h-14 w-full cursor-pointer items-center justify-between py-5 text-left"
              aria-expanded={isOpen}
            >
              <span className="pr-4 font-display text-lg font-bold text-site-ink">
                {faq.q}
              </span>
              {isOpen ? (
                <ChevronUp className="h-5 w-5 shrink-0 text-ieee-blue" />
              ) : (
                <ChevronDown className="h-5 w-5 shrink-0 text-site-muted/70" />
              )}
            </button>

            {isOpen ? (
              <div className="max-w-3xl pb-5 pr-10 text-base leading-relaxed text-site-muted">
                {faq.a}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
