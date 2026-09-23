/**
 * Markdown ↔ HTML helpers (safe to use in client editors).
 * Public display should still go through `contentToSafeHtml` in lib/content.ts.
 */

import { marked } from "marked";
import TurndownService from "turndown";

/** TipTap / saved HTML usually starts with a tag and includes a closer. */
export function looksLikeHtml(value: string): boolean {
  const t = value.trim();
  if (!t) return false;
  return /^<[a-z][\s\S]*>/i.test(t) && /<\/[a-z][^>]*>/i.test(t);
}

marked.setOptions({
  gfm: true,
  breaks: false,
});

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
  bulletListMarker: "-",
});

/** Markdown → unsanitized HTML (always sanitize before public render). */
export function markdownToHtml(markdown: string): string {
  const result = marked.parse(markdown ?? "", { async: false });
  return typeof result === "string" ? result : "";
}

/** HTML → Markdown (editor mode switch). */
export function htmlToMarkdown(html: string): string {
  return turndown.turndown(html ?? "");
}
