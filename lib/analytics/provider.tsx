"use client";

/**
 * Analytics provider — context + page-view tracker + hook + module-level track().
 * ------------------------------------------------------------------
 * Mounted once in `components/providers.tsx` (import path unchanged:
 * `@/lib/analytics`). When analytics is unconfigured the config is
 * `{ enabled: false }`, `<PageViewTracker>` renders `null` and its effect returns
 * immediately, and every `track()` call is a strict no-op — zero events, zero
 * network calls.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from "react";
import { usePathname } from "next/navigation";
import { resolveAnalyticsConfig, type AnalyticsConfig } from "./config";
import { dispatchEvent } from "./transport";
import type { AnalyticsEvent } from "./events";

const DISABLED: AnalyticsConfig = { enabled: false };
const AnalyticsContext = createContext<AnalyticsConfig>(DISABLED);

let moduleConfig: AnalyticsConfig | null = null;

function getModuleConfig(): AnalyticsConfig {
  if (moduleConfig === null) {
    moduleConfig = resolveAnalyticsConfig();
  }
  return moduleConfig;
}

/**
 * Module-level, no-op-safe tracker for non-React call sites. Resolves config
 * lazily and never throws.
 */
export function track(event: AnalyticsEvent): void {
  try {
    dispatchEvent(getModuleConfig(), event);
  } catch {
    /* never throw from analytics */
  }
}

export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  const config = useMemo<AnalyticsConfig>(() => resolveAnalyticsConfig(), []);

  return (
    <AnalyticsContext.Provider value={config}>
      <PageViewTracker />
      {children}
    </AnalyticsContext.Provider>
  );
}

/** Emits a `page_view` on every client-side route change (no-op when disabled). */
export function PageViewTracker() {
  const config = useContext(AnalyticsContext);
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (!config.enabled) return;
    if (!pathname || lastPath.current === pathname) return;
    lastPath.current = pathname;
    dispatchEvent(config, { name: "page_view", props: { path: pathname } });
  }, [config, pathname]);

  return null;
}

/** Returns a stable track function bound to the provider's config. */
export function useTrack(): (event: AnalyticsEvent) => void {
  const config = useContext(AnalyticsContext);
  return useCallback(
    (event: AnalyticsEvent) => {
      dispatchEvent(config, event);
    },
    [config],
  );
}
