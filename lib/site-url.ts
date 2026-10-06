const configuredSiteUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();

export const siteBaseUrl = new URL(
  configuredSiteUrl
    ? `${configuredSiteUrl.replace(/\/+$/, "")}/`
    : "https://studentbranches.ieee.org/np-ncit/",
);

export function absoluteSiteUrl(path: string) {
  return new URL(path.replace(/^\/+/, ""), siteBaseUrl).toString();
}
