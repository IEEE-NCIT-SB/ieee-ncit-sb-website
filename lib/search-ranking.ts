import type { SearchResult } from "@/lib/search";

/**
 * Relevance scoring for site search (pure — no DB, unit-testable).
 *
 * A title that says the query beats a body that merely mentions it, and
 * an exact-phrase title beats a scattered-words title. Ties break toward
 * the newest dated result, then a stable title order so pagination never
 * shuffles between identical queries.
 */

function normalize(value: string): string {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

function termsOf(query: string): string[] {
  return normalize(query)
    .split(/[^a-z0-9]+/)
    .filter((term) => term.length > 1);
}

/** Higher is more relevant. Exported for tests and debugging. */
export function scoreSearchResult(result: SearchResult, query: string): number {
  const phrase = normalize(query);
  if (!phrase) return 0;
  const terms = termsOf(query);

  const title = normalize(result.title);
  const badge = normalize(result.badge ?? "");
  const description = normalize(result.description);

  let score = 0;
  if (title === phrase) score += 120;
  else if (title.includes(phrase)) score += 80;
  if (badge.includes(phrase)) score += 30;
  if (description.includes(phrase)) score += 25;

  for (const term of terms) {
    if (title.includes(term)) score += 30;
    if (badge.includes(term)) score += 15;
    if (description.includes(term)) score += 10;
  }
  return score;
}

const TYPE_ORDER: Record<SearchResult["type"], number> = {
  event: 0,
  post: 1,
  member: 2,
  page: 3,
};

/** Returns a new ranked array; the input order is preserved for exact ties. */
export function rankSearchResults(results: SearchResult[], query: string): SearchResult[] {
  return results
    .map((result, index) => ({ result, index, score: scoreSearchResult(result, query) }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const dateA = a.result.date ? Date.parse(a.result.date) : Number.NaN;
      const dateB = b.result.date ? Date.parse(b.result.date) : Number.NaN;
      const aDated = Number.isFinite(dateA);
      const bDated = Number.isFinite(dateB);
      if (aDated && bDated && dateA !== dateB) return dateB - dateA;
      if (aDated !== bDated) return aDated ? -1 : 1;
      const typeDelta = TYPE_ORDER[a.result.type] - TYPE_ORDER[b.result.type];
      if (typeDelta !== 0) return typeDelta;
      return a.index - b.index;
    })
    .map(({ result }) => result);
}
