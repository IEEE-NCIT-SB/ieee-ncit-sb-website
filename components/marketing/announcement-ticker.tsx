"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Item = { text: string; link?: string };

/**
 * Live news rail — CSS-driven marquee with pause on hover and clear separators.
 */
export function AnnouncementTicker({ items }: { items: Item[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [duration, setDuration] = useState(40);

  // Duplicate for seamless loop
  const row = [...items, ...items];

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    // ~40px/s reading speed based on content width
    const width = el.scrollWidth / 2;
    setDuration(Math.max(28, Math.min(70, width / 40)));
  }, [items]);

  if (!items.length) return null;

  return (
    <div
      className="border-b border-stone-200 bg-surface"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="mx-auto flex max-w-7xl items-stretch">
        <div className="flex shrink-0 items-center gap-2 border-r border-stone-200 bg-ieee-blue px-4 py-3 text-white">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ieee-cyan opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-ieee-cyan" />
          </span>
          <span className="text-[10px] font-bold uppercase tracking-[0.18em]">Live</span>
        </div>

        <div className="relative min-w-0 flex-1 overflow-hidden">
          <div
            ref={trackRef}
            className="flex w-max items-center gap-0 py-3 will-change-transform"
            style={{
              animation: `ieee-news-marquee ${duration}s linear infinite`,
              animationPlayState: paused ? "paused" : "running",
            }}
          >
            {row.map((ann, idx) => (
              <div
                key={`${ann.text}-${idx}`}
                className="flex shrink-0 items-center gap-3 px-6 text-sm text-ieee-navy"
              >
                <span className="h-1 w-1 shrink-0 rounded-full bg-ieee-blue/50" aria-hidden />
                <span className="font-medium">{ann.text}</span>
                {ann.link && (
                  <Link
                    href={ann.link}
                    className="shrink-0 text-xs font-bold text-ieee-blue hover:underline"
                  >
                    Read
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
