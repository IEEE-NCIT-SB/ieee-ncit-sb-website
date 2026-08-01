import { clubConfig } from "@/config/club.config";

/** College-domain allowlist from `config/club.config.ts`. */
export function isAllowedEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const domains = clubConfig.auth.allowedDomains;
  if (!domains.length) return true;
  const domain = email.split("@")[1]?.toLowerCase();
  return !!domain && (domains as readonly string[]).includes(domain);
}

export function allowedDomainsLabel(): string {
  const domains = clubConfig.auth.allowedDomains as readonly string[];
  return domains.length ? domains.map((d) => `@${d}`).join(" / ") : "any domain";
}
