"use client";

import Link from "next/link";
import { Marquee } from "@/components/motion";

type Item = { text: string; link?: string };

/** Slim announcement rail — light theme, blue accent label */
export function AnnouncementTicker({ items }: { items: Item[] }) {
  const row = [...items, ...items];

  return (
    <div className="relative overflow-hidden border-b border-stone-200 bg-surface">
      <div className="mx-auto flex max-w-7xl items-stretch">
        <div className="flex shrink-0 items-center border-r border-stone-200 bg-brand-50 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-ieee-blue">
          News
        </div>
        <div className="min-w-0 flex-1 py-2.5 pl-4">
          <Marquee duration={45} className="whitespace-nowrap">
            {row.map((ann, idx) => (
              <div
                key={`${ann.text}-${idx}`}
                className="flex shrink-0 items-center gap-3 pr-10 text-sm text-primary"
              >
                <span className="font-medium">{ann.text}</span>
                {ann.link && (
                  <Link href={ann.link} className="text-xs font-bold text-ieee-blue hover:underline">
                    View
                  </Link>
                )}
              </div>
            ))}
          </Marquee>
        </div>
      </div>
    </div>
  );
}
