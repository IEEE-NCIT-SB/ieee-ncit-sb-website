import { describe, expect, it } from "vitest";
import { htmlToPlainText } from "@/lib/content";

describe("htmlToPlainText", () => {
  it("strips HTML tags from TipTap-style bodies", () => {
    expect(htmlToPlainText("<h2>Workshop</h2><p>Join <strong>us</strong> Saturday.</p>")).toBe(
      "Workshop Join us Saturday.",
    );
  });

  it("converts Markdown bodies to plain text", () => {
    expect(htmlToPlainText("## Agenda\n\n- Bring a **laptop**\n- See [details](https://example.com/a)")).toBe(
      "Agenda Bring a laptop See details",
    );
  });

  it("decodes common entities and collapses whitespace", () => {
    expect(htmlToPlainText("<p>IEEE &amp; NCIT&#39;s   branch</p>")).toBe("IEEE & NCIT's branch");
  });

  it("returns empty string for blank input", () => {
    expect(htmlToPlainText(null)).toBe("");
    expect(htmlToPlainText(undefined)).toBe("");
    expect(htmlToPlainText("   ")).toBe("");
  });
});
