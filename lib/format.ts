/**
 * Shared display formatters — single source of truth for the CMS chrome.
 * ------------------------------------------------------------------
 * Always pass an explicit locale. A bare `toLocaleDateString()` resolves
 * against whatever locale the runtime happens to have, so the same CMS
 * rendered `11/5/2026` on one machine and `05/11/2026` on another, and
 * server-rendered markup could disagree with the client. Pinning "en-US"
 * keeps every table, badge and meta row identical.
 */

/** Medium US date, e.g. `Nov 5, 2026` — compact enough for dense table cells. */
export function formatDate(value: Date | string | number): string {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** Full US date, e.g. `November 5, 2026` — for pages with room to breathe. */
export function formatLongDate(value: Date | string | number): string {
  return new Date(value).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

/** Date + 24h time, e.g. `Nov 5, 2026, 5:00 PM` — for activity/audit rows. */
export function formatDateTime(value: Date | string | number): string {
  return new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}