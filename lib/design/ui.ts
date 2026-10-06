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
    "block w-full cursor-pointer rounded-lg border border-[var(--dash-border)] bg-white px-[var(--control-pad-x)] py-[var(--control-pad-y)] text-base shadow-sm transition-colors placeholder:text-site-muted focus:cursor-text focus:border-ieee-cyan focus:outline-none focus:ring-1 focus:ring-ieee-cyan",

  /** Select elements */
  selectControl:
    "block w-full cursor-pointer rounded-lg border border-[var(--dash-border)] bg-white px-[var(--control-pad-x)] py-[var(--control-pad-y)] text-base shadow-sm transition-colors focus:border-ieee-cyan focus:outline-none focus:ring-1 focus:ring-ieee-cyan",

  /** Section heading inside a Panel */
  sectionTitle: "font-display text-lg font-semibold text-ieee-navy",

  /** Muted helper under a field */
  fieldHint: "mt-1 text-sm text-site-muted",

  /** Inline error under a field */
  fieldError: "mt-1 text-sm text-status-danger",

  /** Native file input */
  fileControl:
    "block w-full cursor-pointer text-sm text-site-muted file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2.5 file:text-sm file:font-medium file:text-ieee-blue hover:file:bg-brand-100",

  /** Default vertical stack for a page of panels */
  pageStack: "space-y-6",
} as const;

export type UiClassKey = keyof typeof ui;
