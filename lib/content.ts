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
