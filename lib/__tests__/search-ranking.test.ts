import { describe, expect, it } from "vitest";
import { rankSearchResults, scoreSearchResult } from "@/lib/search-ranking";
import type { SearchResult } from "@/lib/search";

function result(overrides: Partial<SearchResult>): SearchResult {
  return {
    type: "post",
    id: 1,
    title: "Untitled",
    description: "No description.",
    url: "/blog/untitled",
    ...overrides,
  };
}

describe("search relevance ranking", () => {
  it("ranks an exact title above a body-only mention", () => {
    const bodyMention = result({ id: 1, title: "Weekend notes", description: "We talked about robotics all weekend." });
    const exactTitle = result({ id: 2, title: "Robotics", description: "Branch news." });
    const ranked = rankSearchResults([bodyMention, exactTitle], "robotics");
    expect(ranked.map((r) => r.id)).toEqual([2, 1]);
  });

  it("ranks a phrase title above scattered term matches", () => {
    const scattered = result({ id: 1, title: "Robotics club visits the design lab", description: "A report." });
    const phrase = result({ id: 2, title: "Design robotics workshop", description: "A report." });
    const ranked = rankSearchResults([scattered, phrase], "design robotics");
    expect(ranked[0].id).toBe(2);
    expect(scoreSearchResult(phrase, "design robotics")).toBeGreaterThan(scoreSearchResult(scattered, "design robotics"));
  });

  it("breaks score ties toward the newest dated result", () => {
    const older = result({ id: 1, title: "Robotics news", date: "2024-01-01T00:00:00.000Z" });
    const newer = result({ id: 2, title: "Robotics news", date: "2026-01-01T00:00:00.000Z" });
    const ranked = rankSearchResults([older, newer], "robotics");
    expect(ranked.map((r) => r.id)).toEqual([2, 1]);
  });

  it("prefers dated results over undated results on a tie", () => {
    const undated = result({ id: 1, title: "Robotics news", date: null });
    const dated = result({ id: 2, title: "Robotics news", date: "2025-06-01T00:00:00.000Z" });
    const ranked = rankSearchResults([undated, dated], "robotics");
    expect(ranked.map((r) => r.id)).toEqual([2, 1]);
  });

  it("does not mutate the input array", () => {
    const input = [result({ id: 1, description: "robotics" }), result({ id: 2, title: "robotics" })];
    const ranked = rankSearchResults(input, "robotics");
    expect(input.map((r) => r.id)).toEqual([1, 2]);
    expect(ranked.map((r) => r.id)).toEqual([2, 1]);
  });
});
