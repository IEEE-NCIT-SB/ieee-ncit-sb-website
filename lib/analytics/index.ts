/**
 * Analytics barrel — keeps the public specifier `@/lib/analytics` working after
 * the `lib/analytics.tsx` → `lib/analytics/` directory swap (design risk R7).
 */

export { AnalyticsProvider, PageViewTracker, useTrack, track } from "./provider";
export { resolveAnalyticsConfig } from "./config";
export type {
  AnalyticsConfig,
  AnalyticsProvider as AnalyticsProviderName,
} from "./config";
export { dispatchEvent } from "./transport";
export type { AnalyticsEvent, AnalyticsEventName } from "./events";
