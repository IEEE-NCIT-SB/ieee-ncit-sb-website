/**
 * CMS body content — HTML (TipTap) or Markdown
 * ------------------------------------------------------------------
 * Stored as a single text field. Public pages call `contentToSafeHtml`
 * (or `<SafeContent />`) so both formats render safely.
 */

import { sanitizeHtml } from "@/lib/sanitize";
import { looksLikeHtml, markdownToHtml } from "@/lib/markdown";

export { looksLikeHtml, markdownToHtml, htmlToMarkdown } from "@/lib/markdown";

/**
 * Normalize CMS body to sanitized HTML for public display.
 * HTML bodies pass through sanitize; Markdown is parsed first.
 */
export function contentToSafeHtml(raw: string): string {
  const value = raw ?? "";
  if (!value.trim()) return "";
  const html = looksLikeHtml(value) ? value : markdownToHtml(value);
  return sanitizeHtml(html);
}

const HTML_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

/** Plain-text snippet of CMS body content (HTML or Markdown) for cards/lists. */
export function htmlToPlainText(raw: string | null | undefined): string {
  const value = raw ?? "";
  if (!value.trim()) return "";
  const html = looksLikeHtml(value) ? value : markdownToHtml(value);
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (match, body: string) => {
      if (body.startsWith("#x") || body.startsWith("#X")) {
        const code = Number.parseInt(body.slice(2), 16);
        return Number.isNaN(code) ? match : String.fromCodePoint(code);
      }
      if (body.startsWith("#")) {
        const code = Number.parseInt(body.slice(1), 10);
        return Number.isNaN(code) ? match : String.fromCodePoint(code);
      }
      return HTML_ENTITIES[body] ?? match;
    })
    .replace(/\s+/g, " ")
    .trim();
}
