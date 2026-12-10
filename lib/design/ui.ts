/**
 * Design system — TypeScript surface
 * ------------------------------------------------------------------
 * CSS tokens (`styles/tokens/`) are the source of truth for sizes/colors.
 * This module exports shared className strings so forms and chrome stay
 * modular — change once here instead of copying `text-sm` / border recipes
 * across pages.
 *
 * Density: Comfortable / Large (see styles/tokens/density.css).
 */

/** Active density — keep in sync with --density in CSS */
export const density = "comfortable" as const;

/**
 * Shared UI class recipes.
 * Prefer these over one-off Tailwind stacks for forms and CMS panels.
 */
export const ui = {
  /** Visible form label */
  fieldLabel: "mb-1.5 block text-sm font-medium text-ieee-navy",

  /** Text / textarea / date inputs */
  fieldControl:
    "block w-full cursor-text rounded-lg border border-site-ink/25 bg-white px-[var(--control-pad-x)] py-[var(--control-pad-y)] text-base text-site-ink shadow-xs transition-colors placeholder:text-site-muted hover:border-site-ink/40 focus:border-ieee-blue focus:outline-none focus:ring-2 focus:ring-ieee-cyan/35 disabled:cursor-not-allowed disabled:bg-site-tint disabled:opacity-60",

  /** Select elements */
  selectControl:
    "block w-full cursor-pointer rounded-lg border border-site-ink/25 bg-white px-[var(--control-pad-x)] py-[var(--control-pad-y)] text-base text-site-ink shadow-xs transition-colors hover:border-site-ink/40 focus:border-ieee-blue focus:outline-none focus:ring-2 focus:ring-ieee-cyan/35 disabled:cursor-not-allowed disabled:bg-site-tint disabled:opacity-60",

  /** Section heading inside a Panel */
  sectionTitle: "font-display text-lg font-semibold text-ieee-navy",

  /** Muted helper under a field */
  fieldHint: "mt-1 text-sm text-site-muted",

  /** Inline error under a field */
  fieldError: "mt-1 text-sm text-status-danger",

  /** Native file input */
  fileControl:
    "block w-full cursor-pointer text-sm text-site-muted file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2.5 file:text-sm file:font-medium file:text-ieee-blue hover:file:bg-brand-100",

  /** Interactive suggestion / filter chips */
  chip:
    "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-site-ink/20 bg-white px-3.5 py-1.5 text-sm font-medium text-ieee-navy shadow-2xs transition-colors hover:border-ieee-blue hover:bg-brand-50 hover:text-ieee-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan",

  /** Active suggestion / filter chip */
  chipActive:
    "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-ieee-blue bg-ieee-blue px-3.5 py-1.5 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan",

  /** Segmented filter tab (inactive) */
  filterTab:
    "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-site-ink/20 bg-white px-3.5 py-2 text-sm font-semibold text-site-ink transition-colors hover:border-ieee-blue/60 hover:bg-brand-50 hover:text-ieee-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan",

  /** Segmented filter tab (active) */
  filterTabActive:
    "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-ieee-blue bg-ieee-blue px-3.5 py-2 text-sm font-semibold text-white shadow-2xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan",

  /** Shared visible keyboard focus. Pair with focus-visible (never bare :focus). */
  focusVisible:
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan",

  /** Quiet white surface for a content panel (profile, forms, cards). */
  panel: "rounded-2xl border border-site-line bg-white p-6 shadow-2xs",

  /** Icon-only control at the comfortable 44px tap target. */
  iconButton:
    "inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-site-muted transition-colors hover:bg-site-tint hover:text-site-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan disabled:pointer-events-none disabled:opacity-50",

  /** Numeric columns and counts align on the digit width. */
  tabular: "tabular-nums",

  /** Tactile clickable / hoverable content card */
  interactiveCard:
    "rounded-2xl border border-site-line bg-white shadow-2xs transition-[border-color,box-shadow,color] duration-150 hover:border-ieee-blue/50 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan motion-reduce:transition-none",

  /** Default vertical stack for a page of panels */
  pageStack: "space-y-6",
} as const;

export type UiClassKey = keyof typeof ui;
