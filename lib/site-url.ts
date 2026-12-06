const DEFAULT_SITE_URL = "https://studentbranches.ieee.org/np-ncit/";

export function getSiteBaseUrl(): URL {
  const configuredSiteUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || process.env.AUTH_URL?.trim();
  return new URL(
    configuredSiteUrl
      ? `${configuredSiteUrl.replace(/\/+$/, "")}/`
      : DEFAULT_SITE_URL,
  );
}

export const siteBaseUrl = getSiteBaseUrl();

export function absoluteSiteUrl(path: string) {
  return new URL(path.replace(/^\/+/, ""), getSiteBaseUrl()).toString();
}
