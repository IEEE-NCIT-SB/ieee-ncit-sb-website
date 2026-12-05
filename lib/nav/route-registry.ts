/**
 * Route registry — the canonical list of internal routes this app serves.
 * ------------------------------------------------------------------
 * Used by `validateNavigation()` (design risk R8 / T11) to reject a nav config
 * that points at a route which does not exist, and available to breadcrumb /
 * JSON-LD builders that need to assert a path is internal.
 *
 * Pure and dependency-free (safe on server and client). It never touches the
 * filesystem or the router — it is a static allow-list plus a small set of
 * dynamic-segment prefixes.
 */

/** Exact-match internal routes (no trailing slash, root is "/"). */
const STATIC_ROUTES: readonly string[] = [
  "/",
  "/about",
  "/achievements",
  "/blog",
  "/contact",
  "/events",
  "/gallery",
  "/membership",
  "/search",
  "/team",
  "/login",
  "/profile",
  "/p",
  "/dashboard",
];

/**
 * Prefixes whose *children* are dynamic segments (e.g. `/events/my-slug`).
 * A path is known when it strictly extends one of these prefixes.
 */
const DYNAMIC_PREFIXES: readonly string[] = [
  "/blog/",
  "/events/",
  "/p/",
  "/dashboard/",
];

const STATIC_ROUTE_SET = new Set<string>(STATIC_ROUTES);

/** True when the href targets an external / non-navigational scheme. */
export function isExternalHref(href: string): boolean {
  const value = href.trim();
  return (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("mailto:") ||
    value.startsWith("tel:") ||
    value.startsWith("//") ||
    value.startsWith("#")
  );
}

/**
 * Reduce an href to its pathname: strip the query string and hash, and drop a
 * trailing slash (except for the root). `"/events?filter=upcoming"` → `"/events"`.
 */
export function toPathname(href: string): string {
  const withoutHash = href.split("#", 1)[0] ?? href;
  const withoutQuery = withoutHash.split("?", 1)[0] ?? withoutHash;
  if (withoutQuery.length > 1 && withoutQuery.endsWith("/")) {
    const trimmed = withoutQuery.replace(/\/+$/, "");
    return trimmed.length > 0 ? trimmed : "/";
  }
  return withoutQuery.length > 0 ? withoutQuery : "/";
}

/**
 * Whether an internal route is known. External hrefs are never validated here —
 * callers should guard with `isExternalHref` first (or accept `true`).
 */
export function isKnownRoute(href: string): boolean {
  if (isExternalHref(href)) return true;
  const pathname = toPathname(href);
  if (STATIC_ROUTE_SET.has(pathname)) return true;
  return DYNAMIC_PREFIXES.some(
    (prefix) => pathname.startsWith(prefix) && pathname.length > prefix.length,
  );
}

/** The exact-match routes, for tests / tooling. */
export function knownRoutes(): string[] {
  return [...STATIC_ROUTES];
}

/** The dynamic-segment prefixes, for tests / tooling. */
export function dynamicRoutePrefixes(): string[] {
  return [...DYNAMIC_PREFIXES];
}
