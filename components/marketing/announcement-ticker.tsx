"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Marquee } from "@/components/motion";

type Item = { text: string; link?: string };

export function AnnouncementTicker({ items }: { items: Item[] }) {
  const row = [...items, ...items];

  return (
    <div className="relative overflow-hidden border-b border-stone-200 bg-muted py-3">
      <div className="absolute left-0 top-0 z-20 flex h-full items-center bg-ieee-blue px-4 text-xs font-bold uppercase tracking-wider text-white">
        Announcements
      </div>
      <div className="pl-40">
        <Marquee duration={40} className="whitespace-nowrap">
          {row.map((ann, idx) => (
            <div
              key={`${ann.text}-${idx}`}
              className="flex shrink-0 items-center gap-2 pr-12 text-sm font-semibold text-primary"
            >
              <span>{ann.text}</span>
              {ann.link && (
                <Link
                  href={ann.link}
                  className="inline-flex items-center text-xs font-bold text-ieee-blue hover:underline"
                >
                  View <ChevronRight className="h-3 w-3" />
                </Link>
              )}
            </div>
          ))}
        </Marquee>
      </div>
    </div>
  );
}
