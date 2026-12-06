const HTML_ESCAPE_RE = /[&<>"']/g;
const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/**
 * Outbound email sending is intentionally disabled for this deployment.
 * Contact submissions are stored in `/dashboard/messages` and mailing-list
 * signups are stored in `/dashboard/mailing-list`.
 *
 * `escapeHtml` is retained as a safe HTML-escaping utility.
 */
export function escapeHtml(value: string): string {
  return value.replace(HTML_ESCAPE_RE, (ch) => HTML_ESCAPE_MAP[ch] ?? ch);
}
