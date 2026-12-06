import { validateAllSiteContent } from "../lib/site-content";

try {
  const result = validateAllSiteContent();
  console.log(
    `Validated site configuration (${result.site.slug}) and ${result.home.sections.length} homepage sections across all site/content/*.json manifests.`,
  );
} catch (error) {
  console.error("Site manifest validation failed:", error);
  process.exit(1);
}
