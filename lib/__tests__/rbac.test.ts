import { describe, expect, it } from "vitest";
import { canAccessDashboard, canManageRoles, hasRole, isAdmin } from "@/lib/rbac";
import { sanitizeHtml } from "@/lib/sanitize";
import { contentToSafeHtml, looksLikeHtml } from "@/lib/content";
import { rateLimit } from "@/lib/rate-limit";
import { slugify } from "@/lib/utils";
import { escapeHtml } from "@/lib/email";
import { getImageKeyPrefix, sanitizeUploadFolder } from "@/lib/rustfs";

describe("rbac", () => {
  it("enforces role hierarchy", () => {
    expect(hasRole("member", "officer")).toBe(false);
    expect(hasRole("officer", "officer")).toBe(true);
    expect(hasRole("admin", "officer")).toBe(true);
    expect(canAccessDashboard("member")).toBe(false);
    expect(canAccessDashboard("officer")).toBe(true);
    expect(canAccessDashboard("admin")).toBe(true);
    expect(canManageRoles("member")).toBe(false);
    expect(canManageRoles("officer")).toBe(false);
    expect(canManageRoles("admin")).toBe(true);
    expect(isAdmin("officer")).toBe(false);
    expect(isAdmin("admin")).toBe(true);
  });
});

describe("sanitizeHtml", () => {
  it("strips script tags", () => {
    const dirty = '<p>Hello</p><script>alert(1)</script><a href="https://ieee.org">IEEE</a>';
    const clean = sanitizeHtml(dirty);
    expect(clean).toContain("<p>Hello</p>");
    expect(clean).toContain("IEEE");
    expect(clean).not.toContain("script");
  });
});

describe("contentToSafeHtml", () => {
  it("renders markdown headings and emphasis", () => {
    const html = contentToSafeHtml("## Hello\n\nThis is **bold**.");
    expect(html).toContain("<h2");
    expect(html).toContain("<strong>bold</strong>");
    expect(html).not.toContain("script");
  });

  it("keeps existing HTML and strips scripts", () => {
    const html = contentToSafeHtml('<p>Hi</p><script>alert(1)</script>');
    expect(html).toContain("<p>Hi</p>");
    expect(html).not.toContain("script");
    expect(looksLikeHtml("<p>Hi</p>")).toBe(true);
    expect(looksLikeHtml("## Hello")).toBe(false);
  });
});

describe("rateLimit", () => {
  it("blocks after limit", () => {
    const key = `test-${Date.now()}`;
    expect(rateLimit(key, 2, 60_000).ok).toBe(true);
    expect(rateLimit(key, 2, 60_000).ok).toBe(true);
    expect(rateLimit(key, 2, 60_000).ok).toBe(false);
  });
});

describe("slugify", () => {
  it("creates url-safe slugs", () => {
    expect(slugify("Hello World!")).toBe("hello-world");
    expect(slugify("  IEEE NCIT 2026  ")).toBe("ieee-ncit-2026");
  });
});

describe("escapeHtml", () => {
  it("escapes HTML metacharacters", () => {
    expect(escapeHtml(`<script>alert("x" & 'y')</script>`)).toBe(
      "&lt;script&gt;alert(&quot;x&quot; &amp; &#39;y&#39;)&lt;/script&gt;",
    );
  });
});

describe("rustfs helpers", () => {
  it("only extracts prefixes for known variant keys", () => {
    expect(getImageKeyPrefix("events/123-banner_original.jpg")).toBe("events/123-banner");
    expect(getImageKeyPrefix("events/123-banner_thumb.webp")).toBe("events/123-banner");
    expect(getImageKeyPrefix("plain-key.jpg")).toBeNull();
    expect(getImageKeyPrefix("")).toBeNull();
  });

  it("sanitizes upload folder names", () => {
    expect(sanitizeUploadFolder("../events/2026")).toBe("events2026");
    expect(sanitizeUploadFolder("...")).toBe("general");
  });
});
