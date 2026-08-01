import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function QuickAction({
  href,
  label,
  description,
  icon: Icon,
  className,
}: {
  href: string;
  label: string;
  description?: string;
  icon: LucideIcon;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex cursor-pointer items-start gap-3.5 rounded-xl border border-[var(--dash-border,#d8dee6)] bg-white p-4 transition-colors duration-150 hover:border-ieee-blue/40 hover:bg-brand-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan/60 focus-visible:ring-offset-1",
        className,
      )}
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-ieee-blue transition-colors group-hover:bg-ieee-blue group-hover:text-white">
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <span className="min-w-0 pt-0.5">
        <span className="block text-base font-semibold text-ieee-navy">{label}</span>
        {description ? (
          <span className="mt-1 block text-sm leading-snug text-slate-500">
            {description}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
