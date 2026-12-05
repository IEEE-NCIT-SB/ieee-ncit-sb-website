"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AccordionItem {
  value: string;
  title: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface AccordionProps {
  items: AccordionItem[];
  type?: "single" | "multiple";
  defaultValue?: string[];
  className?: string;
}

/** Collapsible sections. `single` keeps one open; `multiple` allows many. */
export function Accordion({ items, type = "single", defaultValue = [], className }: AccordionProps) {
  const [open, setOpen] = useState<string[]>(defaultValue);

  const toggle = (value: string) => {
    setOpen((prev) => {
      const isOpen = prev.includes(value);
      if (type === "single") return isOpen ? [] : [value];
      return isOpen ? prev.filter((v) => v !== value) : [...prev, value];
    });
  };

  return (
    <div className={cn("divide-y divide-site-line rounded-[var(--radius-lg)] border border-site-line bg-white", className)}>
      {items.map((it) => {
        const isOpen = open.includes(it.value);
        const panelId = `acc-panel-${it.value}`;
        const btnId = `acc-btn-${it.value}`;
        return (
          <div key={it.value}>
            <h3>
              <button
                id={btnId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                disabled={it.disabled}
                onClick={() => toggle(it.value)}
                className={cn(
                  "flex w-full items-center justify-between gap-3 px-4 py-4 text-left text-base font-semibold text-site-ink transition-colors hover:bg-site-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan",
                  it.disabled && "cursor-not-allowed opacity-50",
                )}
              >
                {it.title}
                <ChevronDown
                  size={18}
                  className={cn("shrink-0 text-site-muted transition-transform duration-[var(--dur-base)]", isOpen && "rotate-180")}
                  aria-hidden
                />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={btnId}
              hidden={!isOpen}
              className="px-4 pb-4 text-site-muted"
            >
              {it.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}
