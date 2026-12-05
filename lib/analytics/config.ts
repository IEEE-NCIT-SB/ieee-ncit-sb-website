/**
 * Analytics config — fail-closed provider resolution.
 * ------------------------------------------------------------------
 * Analytics is a strict no-op unless `NEXT_PUBLIC_ANALYTICS_PROVIDER` is a known
 * value **and** that provider's credential is present. Unset / unknown / missing
 * credential ⇒ `{ enabled: false }`. A fresh fork ships private by default.
 *
 * Env is read with literal `process.env.NEXT_PUBLIC_*` member expressions so
 * Next.js inlines the values into the client bundle.
 */

export type AnalyticsProvider = "plausible" | "umami" | "posthog" | "custom";

export type AnalyticsConfig =
  | { enabled: false }
  | { enabled: true; provider: "plausible"; domain: string; host: string }
  | { enabled: true; provider: "umami"; siteId: string; host: string }
  | { enabled: true; provider: "posthog"; apiKey: string; host: string }
  | { enabled: true; provider: "custom"; host: string; apiKey?: string };

const DISABLED: AnalyticsConfig = { enabled: false };

const DEFAULT_HOSTS: Record<Exclude<AnalyticsProvider, "umami" | "custom">, string> = {
  plausible: "https://plausible.io",
  posthog: "https://us.i.posthog.com",
};

function clean(value: string | undefined): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function normalizeHost(value: string | undefined): string | undefined {
  const host = clean(value);
  return host ? host.replace(/\/+$/, "") : undefined;
}

/** Collect the analytics env surface (static access → build-time inlining). */
function collectPublicEnv(): Record<string, string | undefined> {
  return {
    NEXT_PUBLIC_ANALYTICS_PROVIDER: process.env.NEXT_PUBLIC_ANALYTICS_PROVIDER,
    NEXT_PUBLIC_ANALYTICS_HOST: process.env.NEXT_PUBLIC_ANALYTICS_HOST,
    NEXT_PUBLIC_ANALYTICS_DOMAIN: process.env.NEXT_PUBLIC_ANALYTICS_DOMAIN,
    NEXT_PUBLIC_ANALYTICS_SITE_ID: process.env.NEXT_PUBLIC_ANALYTICS_SITE_ID,
    NEXT_PUBLIC_ANALYTICS_API_KEY: process.env.NEXT_PUBLIC_ANALYTICS_API_KEY,
  };
}

/**
 * Resolve the analytics config. Pass an explicit `env` bag in tests; otherwise
 * `process.env`. Always fail-closed.
 */
export function resolveAnalyticsConfig(env?: NodeJS.ProcessEnv): AnalyticsConfig {
  const source: Record<string, string | undefined> = env ?? collectPublicEnv();

  const provider = clean(source.NEXT_PUBLIC_ANALYTICS_PROVIDER)?.toLowerCase();
  const host = normalizeHost(source.NEXT_PUBLIC_ANALYTICS_HOST);
  const domain = clean(source.NEXT_PUBLIC_ANALYTICS_DOMAIN);
  const siteId = clean(source.NEXT_PUBLIC_ANALYTICS_SITE_ID);
  const apiKey = clean(source.NEXT_PUBLIC_ANALYTICS_API_KEY);

  switch (provider) {
    case "plausible":
      if (!domain) return DISABLED;
      return {
        enabled: true,
        provider: "plausible",
        domain,
        host: host ?? DEFAULT_HOSTS.plausible,
      };

    case "umami":
      // Umami has no universal public host — require an explicit `_HOST`.
      if (!siteId || !host) return DISABLED;
      return { enabled: true, provider: "umami", siteId, host };

    case "posthog":
      if (!apiKey) return DISABLED;
      return {
        enabled: true,
        provider: "posthog",
        apiKey,
        host: host ?? DEFAULT_HOSTS.posthog,
      };

    case "custom":
      if (!host) return DISABLED;
      return { enabled: true, provider: "custom", host, apiKey };

    default:
      return DISABLED;
  }
}
