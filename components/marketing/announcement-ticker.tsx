import Link from "next/link";
import { ArrowRight } from "lucide-react";

type Item = { text: string; link?: string };

/**
 * Quiet “Latest” notice — one clear update, no marquee.
 */
export function AnnouncementTicker({ items }: { items: Item[] }) {
  if (!items.length) return null;

  const primary = items[0];
  const more = items.length - 1;

  return (
    <aside className="border-b border-stone-200 bg-[#f0f5f9]">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 sm:gap-4 sm:px-6 lg:px-8">
        <span className="shrink-0 text-[11px] font-bold uppercase tracking-[0.16em] text-[#006699]">
          Latest
        </span>
        <span className="hidden h-3.5 w-px shrink-0 bg-stone-300 sm:block" aria-hidden />

        <div className="min-w-0 flex-1">
          {primary.link ? (
            <Link
              href={primary.link}
              className="group inline-flex max-w-full items-center gap-2 text-sm text-ieee-navy hover:text-[#006699]"
            >
              <span className="truncate font-medium">{primary.text}</span>
              <ArrowRight className="hidden h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 sm:block" />
            </Link>
          ) : (
            <p className="truncate text-sm font-medium text-ieee-navy">{primary.text}</p>
          )}
        </div>

        {more > 0 && (
          <span className="hidden shrink-0 text-xs text-secondary sm:inline">
            +{more} more
          </span>
        )}
      </div>
    </aside>
  );
}
