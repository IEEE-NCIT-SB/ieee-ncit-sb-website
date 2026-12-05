/**
 * JSON-LD builders (SEO1–SEO3 / design §3.6 / T13–T14).
 * ------------------------------------------------------------------
 * Pure, typed schema.org builders. Every builder returns a plain
 * `Record<string, unknown>` so `<JsonLdScript>` can `JSON.stringify` it safely.
 * Keys are only added when they carry a real value, so nothing `undefined`
 * ever leaks into the serialized output.
 *
 * Risk R9: an online event omits the physical `Place` and uses `VirtualLocation`;
 * `offers` is emitted only when the `fee` text parses to a price.
 */

import type { Event, Post } from "@/lib/db/schema";
import type { ResolvedSite } from "@/lib/tenant/types";
import { resolveEventMode } from "@/lib/events/registration-policy";
import { absoluteSiteUrl } from "@/lib/site-url";

export type JsonLd = Record<string, unknown>;

const SCHEMA_CONTEXT = "https://schema.org";

/** Collapse HTML/markup to a single-space plain-text string. */
function stripHtml(input: string | null | undefined): string {
  return (input ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Resolve a possibly-relative asset path against the canonical site base. */
function toAbsolute(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  try {
    return absoluteSiteUrl(url);
  } catch {
    return url;
  }
}

/** ISO-8601 timestamp for a date-ish value, or `null` when unparseable. */
function iso(value: Date | string | null | undefined): string | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isFinite(date.getTime()) ? date.toISOString() : null;
}

/**
 * Extract a machine-readable price from a free-text fee. Returns `null` when the
 * text carries no price (design risk R9 — `offers` is omitted then).
 */
export function parseFeePrice(fee: string | null | undefined): string | null {
  if (!fee) return null;
  const trimmed = fee.trim();
  if (trimmed.length === 0) return null;
  if (/\bfree\b/i.test(trimmed)) return "0";
  const match = trimmed.match(/(\d+(?:[.,]\d+)?)/);
  return match ? match[1].replace(/,/g, "") : null;
}

/** Detect a currency code from the fee text; defaults to NPR for this branch. */
function parseFeeCurrency(fee: string): string | null {
  if (/\b(usd|\$)\b/i.test(fee) || /\$/.test(fee)) return "USD";
  if (/\b(eur|€)\b/i.test(fee) || /€/.test(fee)) return "EUR";
  if (/\b(gbp|£)\b/i.test(fee) || /£/.test(fee)) return "GBP";
  if (/\b(inr|₹)\b/i.test(fee) || /₹/.test(fee)) return "INR";
  if (/\b(npr|rs\.?|रू)\b/i.test(fee) || /रू/.test(fee)) return "NPR";
  return null;
}

export function organizationJsonLd(site: ResolvedSite): JsonLd {
  const sameAs = Object.values(site.identity.social).filter(
    (value): value is string => typeof value === "string" && value.trim().length > 0,
  );

  const jsonld: JsonLd = {
    "@context": SCHEMA_CONTEXT,
    "@type": "Organization",
    name: site.identity.name,
    alternateName: site.identity.shortName,
    url: absoluteSiteUrl(""),
    logo: toAbsolute(site.branding.logo),
    email: site.identity.contact.email,
    telephone: site.identity.contact.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.identity.contact.address,
      addressLocality: site.identity.college.location,
    },
    parentOrganization: {
      "@type": "Organization",
      name: site.identity.parentOrg.name,
      legalName: site.identity.parentOrg.fullName,
      url: site.identity.parentOrg.url,
    },
  };

  if (sameAs.length > 0) jsonld.sameAs = sameAs;
  return jsonld;
}

const ATTENDANCE_MODE: Record<string, string> = {
  in_person: `${SCHEMA_CONTEXT}/OfflineEventAttendanceMode`,
  online: `${SCHEMA_CONTEXT}/OnlineEventAttendanceMode`,
  hybrid: `${SCHEMA_CONTEXT}/MixedEventAttendanceMode`,
};

export function eventJsonLd(
  event: Event,
  site: ResolvedSite,
  opts: { url: string },
): JsonLd {
  const mode = resolveEventMode(event);
  const start = iso(event.startDate);
  const end = iso(event.endDate) ?? start;

  const jsonld: JsonLd = {
    "@context": SCHEMA_CONTEXT,
    "@type": "Event",
    name: event.title,
    url: opts.url,
    eventAttendanceMode: ATTENDANCE_MODE[mode] ?? ATTENDANCE_MODE.in_person,
    eventStatus:
      event.registrationStatus === "cancelled"
        ? `${SCHEMA_CONTEXT}/EventCancelled`
        : `${SCHEMA_CONTEXT}/EventScheduled`,
    organizer: {
      "@type": "Organization",
      name: site.identity.name,
      url: absoluteSiteUrl(""),
    },
  };

  const description = stripHtml(event.shortDescription || event.description);
  if (description) jsonld.description = description.slice(0, 300);

  if (start) jsonld.startDate = start;
  if (end) jsonld.endDate = end;

  // Location: physical Place for in-person/hybrid; VirtualLocation for online.
  if (mode === "online") {
    jsonld.location = {
      "@type": "VirtualLocation",
      url: event.meetingLink || opts.url,
    };
  } else {
    const place: JsonLd = {
      "@type": "Place",
      name: event.venue || site.strings.campusName,
      address: {
        "@type": "PostalAddress",
        streetAddress: event.venue || site.identity.contact.address,
        addressLocality: site.identity.college.location,
      },
    };
    jsonld.location =
      mode === "hybrid"
        ? [place, { "@type": "VirtualLocation", url: event.meetingLink || opts.url }]
        : place;
  }

  if (event.coverImage) {
    jsonld.image = [toAbsolute(event.coverImage)];
  }

  const price = parseFeePrice(event.fee);
  if (price !== null) {
    const offer: JsonLd = {
      "@type": "Offer",
      price,
      availability:
        event.registrationStatus === "full"
          ? `${SCHEMA_CONTEXT}/SoldOut`
          : `${SCHEMA_CONTEXT}/InStock`,
      url: opts.url,
    };
    const currency = parseFeeCurrency(event.fee ?? "");
    if (currency) offer.priceCurrency = currency;
    jsonld.offers = offer;
  }

  return jsonld;
}

export function articleJsonLd(
  post: Post,
  site: ResolvedSite,
  opts: { url: string; author?: string },
): JsonLd {
  const jsonld: JsonLd = {
    "@context": SCHEMA_CONTEXT,
    "@type": "Article",
    headline: post.title,
    url: opts.url,
    mainEntityOfPage: { "@type": "WebPage", "@id": opts.url },
    author: {
      "@type": "Person",
      name: opts.author || site.identity.name,
    },
    publisher: {
      "@type": "Organization",
      name: site.identity.name,
      logo: { "@type": "ImageObject", url: toAbsolute(site.branding.logo) },
    },
  };

  const description = stripHtml(post.excerpt || post.content);
  if (description) jsonld.description = description.slice(0, 300);

  const published = iso(post.publishedAt);
  if (published) jsonld.datePublished = published;
  const modified = iso(post.updatedAt);
  if (modified) jsonld.dateModified = modified;

  if (post.coverImage) {
    jsonld.image = [toAbsolute(post.coverImage)];
  }

  return jsonld;
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]): JsonLd {
  return {
    "@context": SCHEMA_CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
