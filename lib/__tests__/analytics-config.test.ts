import { afterEach, describe, expect, it, vi } from "vitest";
import { resolveAnalyticsConfig } from "../analytics/config";
import { dispatchEvent } from "../analytics/transport";
import type { AnalyticsEvent } from "../analytics/events";

const envOf = (vars: Record<string, string>) => vars as unknown as NodeJS.ProcessEnv;

describe("resolveAnalyticsConfig — fail-closed", () => {
  it("disables when nothing is configured", () => {
    expect(resolveAnalyticsConfig(envOf({}))).toEqual({ enabled: false });
  });

  it("disables for an unknown provider", () => {
    expect(
      resolveAnalyticsConfig(envOf({ NEXT_PUBLIC_ANALYTICS_PROVIDER: "ga4" })),
    ).toEqual({ enabled: false });
  });

  it("disables plausible without a domain", () => {
    expect(
      resolveAnalyticsConfig(envOf({ NEXT_PUBLIC_ANALYTICS_PROVIDER: "plausible" })),
    ).toEqual({ enabled: false });
  });

  it("enables plausible with a domain and a default host", () => {
    expect(
      resolveAnalyticsConfig(
        envOf({ NEXT_PUBLIC_ANALYTICS_PROVIDER: "plausible", NEXT_PUBLIC_ANALYTICS_DOMAIN: "ieee-ncit.org" }),
      ),
    ).toEqual({
      enabled: true,
      provider: "plausible",
      domain: "ieee-ncit.org",
      host: "https://plausible.io",
    });
  });

  it("disables umami without a host", () => {
    expect(
      resolveAnalyticsConfig(
        envOf({ NEXT_PUBLIC_ANALYTICS_PROVIDER: "umami", NEXT_PUBLIC_ANALYTICS_SITE_ID: "abc" }),
      ),
    ).toEqual({ enabled: false });
  });

  it("enables umami with a site id and normalises the host", () => {
    expect(
      resolveAnalyticsConfig(
        envOf({
          NEXT_PUBLIC_ANALYTICS_PROVIDER: "umami",
          NEXT_PUBLIC_ANALYTICS_SITE_ID: "abc",
          NEXT_PUBLIC_ANALYTICS_HOST: "https://umami.example.com/",
        }),
      ),
    ).toEqual({
      enabled: true,
      provider: "umami",
      siteId: "abc",
      host: "https://umami.example.com",
    });
  });

  it("disables posthog without an api key", () => {
    expect(
      resolveAnalyticsConfig(envOf({ NEXT_PUBLIC_ANALYTICS_PROVIDER: "posthog" })),
    ).toEqual({ enabled: false });
  });

  it("enables posthog with an api key", () => {
    expect(
      resolveAnalyticsConfig(
        envOf({ NEXT_PUBLIC_ANALYTICS_PROVIDER: "posthog", NEXT_PUBLIC_ANALYTICS_API_KEY: "phc_x" }),
      ),
    ).toEqual({
      enabled: true,
      provider: "posthog",
      apiKey: "phc_x",
      host: "https://us.i.posthog.com",
    });
  });

  it("enables custom with a host (api key optional)", () => {
    expect(
      resolveAnalyticsConfig(
        envOf({ NEXT_PUBLIC_ANALYTICS_PROVIDER: "custom", NEXT_PUBLIC_ANALYTICS_HOST: "https://metrics.example.com" }),
      ),
    ).toEqual({ enabled: true, provider: "custom", host: "https://metrics.example.com" });
  });

  it("disables custom without a host", () => {
    expect(
      resolveAnalyticsConfig(envOf({ NEXT_PUBLIC_ANALYTICS_PROVIDER: "custom" })),
    ).toEqual({ enabled: false });
  });
});

describe("dispatchEvent — privacy & no-op safety", () => {
  const event: AnalyticsEvent = {
    name: "search_query",
    props: { query_length: 7, results_count: 0 },
  };

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("makes zero network calls when disabled", () => {
    const fetchSpy = vi.fn();
    const beaconSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    vi.stubGlobal("navigator", { sendBeacon: beaconSpy });

    expect(() => dispatchEvent({ enabled: false }, event)).not.toThrow();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(beaconSpy).not.toHaveBeenCalled();
  });

  it("sends exactly one request when enabled", () => {
    const beaconSpy = vi.fn().mockReturnValue(true);
    vi.stubGlobal("navigator", { sendBeacon: beaconSpy });

    dispatchEvent(
      { enabled: true, provider: "custom", host: "https://metrics.example.com" },
      event,
    );

    expect(beaconSpy).toHaveBeenCalledTimes(1);
    const [url, body] = beaconSpy.mock.calls[0];
    expect(url).toBe("https://metrics.example.com");
    // Payload carries only query_length/results_count — never the raw term.
    expect(body).toBeInstanceOf(Blob);
  });

  it("never throws even when the network primitive throws", () => {
    vi.stubGlobal("navigator", {
      sendBeacon: () => {
        throw new Error("boom");
      },
    });
    vi.stubGlobal("fetch", () => {
      throw new Error("boom");
    });

    expect(() =>
      dispatchEvent({ enabled: true, provider: "custom", host: "https://x.test" }, event),
    ).not.toThrow();
  });
});
