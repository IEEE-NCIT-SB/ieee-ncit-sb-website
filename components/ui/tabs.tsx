"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TabItem {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  className?: string;
}

/** ARIA tablist with arrow-key navigation. Controlled or uncontrolled. */
export function Tabs({ items, value, defaultValue, onChange, className }: TabsProps) {
  const baseId = useId();
  const isControlled = value !== undefined;
  const [internal, setInternal] = useState(defaultValue ?? items[0]?.value);
  const active = isControlled ? value : internal;
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (next: string) => {
    if (!isControlled) setInternal(next);
    onChange?.(next);
  };

  function onKeyDown(e: React.KeyboardEvent, index: number) {
    const enabled = items.map((it, i) => ({ it, i })).filter(({ it }) => !it.disabled);
    const pos = enabled.findIndex(({ i }) => i === index);
    let target: number | null = null;
    if (e.key === "ArrowRight") target = (pos + 1) % enabled.length;
    if (e.key === "ArrowLeft") target = (pos - 1 + enabled.length) % enabled.length;
    if (e.key === "Home") target = 0;
    if (e.key === "End") target = enabled.length - 1;
    if (target !== null) {
      e.preventDefault();
      const nextIndex = enabled[target].i;
      select(items[nextIndex].value);
      refs.current[nextIndex]?.focus();
    }
  }

  return (
    <div className={className}>
      <div role="tablist" className="flex gap-1 border-b border-site-line">
        {items.map((it, i) => {
          const selected = active === it.value;
          return (
            <button
              key={it.value}
              ref={(el) => {
                refs.current[i] = el;
              }}
              role="tab"
              id={`${baseId}-tab-${it.value}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${it.value}`}
              aria-disabled={it.disabled}
              tabIndex={selected ? 0 : -1}
              disabled={it.disabled}
              onClick={() => select(it.value)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={cn(
                "inline-flex items-center gap-2 px-4 py-2.5 text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan focus-visible:ring-inset",
                selected
                  ? "border-b-2 border-ieee-blue text-ieee-blue"
                  : "border-b-2 border-transparent text-site-muted hover:text-site-ink",
                it.disabled && "cursor-not-allowed opacity-50",
              )}
            >
              {it.icon}
              {it.label}
            </button>
          );
        })}
      </div>
      {items.map((it) => (
        <div
          key={it.value}
          role="tabpanel"
          id={`${baseId}-panel-${it.value}`}
          aria-labelledby={`${baseId}-tab-${it.value}`}
          hidden={active !== it.value}
          className="pt-5"
        >
          {active === it.value ? it.content : null}
        </div>
      ))}
    </div>
  );
}
