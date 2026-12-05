/**
 * Analytics transport — dependency-free provider adapters.
 * ------------------------------------------------------------------
 * `dispatchEvent()` posts a single JSON payload per event using
 * `navigator.sendBeacon` when available, falling back to `fetch(…, keepalive)`.
 * There is **no** provider SDK and no new runtime dependency.
 *
 * Contract: `dispatchEvent()` **never throws** and makes **zero** network calls
 * when `config.enabled === false` (it returns before touching the network).
 */

import type { AnalyticsConfig } from "./config";
import type { AnalyticsEvent } from "./events";

const SESSION_KEY = "ieee_analytics_distinct_id";

function randomId(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
  } catch {
    /* fall through */
  }
  return `anon-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
}

/** A random per-session id for posthog — never the user id or email. */
function sessionDistinctId(): string {
  try {
    if (typeof window !== "undefined" && window.sessionStorage) {
      const existing = window.sessionStorage.getItem(SESSION_KEY);
      if (existing) return existing;
      const created = randomId();
      window.sessionStorage.setItem(SESSION_KEY, created);
      return created;
    }
  } catch {
    /* private mode / unavailable storage — fall back to a random id */
  }
  return randomId();
}

function currentUrl(): string {
  try {
    return typeof window !== "undefined" ? window.location.href : "";
  } catch {
    return "";
  }
}

type Payload = {
  url: string;
  body: Record<string, unknown>;
  headers: Record<string, string>;
};

function buildPayload(config: Extract<AnalyticsConfig, { enabled: true }>, event: AnalyticsEvent): Payload {
  const url = currentUrl();

  switch (config.provider) {
    case "plausible":
      return {
        url: `${config.host}/api/event`,
        body: {
          name: event.name,
          url,
          domain: config.domain,
          props: event.props,
        },
        headers: { "Content-Type": "application/json" },
      };

    case "umami":
      return {
        url: `${config.host}/api/send`,
        body: {
          type: "event",
          payload: {
            website: config.siteId,
            url,
            name: event.name,
            data: event.props,
          },
        },
        headers: { "Content-Type": "application/json" },
      };

    case "posthog":
      return {
        url: `${config.host}/i/v0/e/`,
        body: {
          api_key: config.apiKey,
          event: event.name,
          properties: {
            distinct_id: sessionDistinctId(),
            $current_url: url,
            ...event.props,
          },
        },
        headers: { "Content-Type": "application/json" },
      };

    case "custom":
      return {
        url: config.host,
        body: { event: event.name, props: event.props, url },
        headers: {
          "Content-Type": "application/json",
          ...(config.apiKey ? { Authorization: `Bearer ${config.apiKey}` } : {}),
        },
      };
  }
}

/**
 * Dispatch a single event. Never throws. Zero network calls when disabled.
 */
export function dispatchEvent(config: AnalyticsConfig, event: AnalyticsEvent): void {
  // Strict no-op: return before any network primitive is touched.
  if (!config.enabled) return;

  try {
    const payload = buildPayload(config, event);
    const json = JSON.stringify(payload.body);

    const beacon =
      typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function"
        ? navigator.sendBeacon.bind(navigator)
        : null;

    if (beacon) {
      try {
        const blob =
          typeof Blob !== "undefined" ? new Blob([json], { type: "application/json" }) : json;
        if (beacon(payload.url, blob)) return;
      } catch {
        /* fall through to fetch */
      }
    }

    if (typeof fetch === "function") {
      void fetch(payload.url, {
        method: "POST",
        headers: payload.headers,
        body: json,
        keepalive: true,
      }).catch(() => {
        /* swallow — analytics must never surface errors */
      });
    }
  } catch {
    /* never throw from analytics */
  }
}
