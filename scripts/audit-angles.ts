import { chromium } from "@playwright/test";

const routes = [
  { path: "/", name: "home" },
  { path: "/about", name: "about" },
  { path: "/events", name: "events" },
  { path: "/events/ieee-extreme-ncit-hackathon-2026", name: "event-detail" },
  { path: "/events/ieee-extreme-ncit-hackathon-2026/register", name: "event-register" },
  { path: "/blog", name: "blog" },
  { path: "/blog/getting-started-with-quantum-computing-qiskit", name: "blog-detail" },
  { path: "/team", name: "team" },
  { path: "/membership", name: "membership" },
  { path: "/achievements", name: "achievements" },
  { path: "/gallery", name: "gallery" },
  { path: "/contact", name: "contact" },
  { path: "/search", name: "search" },
  { path: "/search?q=quantum", name: "search-results" },
];

async function run() {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });
  const page = await context.newPage();

  console.log("=== DESKTOP AUDIT (1280x800) ===");
  for (const r of routes) {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    const res = await page.goto(`http://localhost:3000${r.path}`, {
      waitUntil: "networkidle",
    });
    const status = res?.status();

    // Check broken images
    const brokenImages = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll("img"));
      return imgs
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.src || img.getAttribute("src") || "unknown");
    });

    // Check sub-12px elements
    const sub12px = await page.evaluate(() => {
      const all = Array.from(document.querySelectorAll("*"));
      const bad: { tag: string; text: string; size: string }[] = [];
      for (const el of all) {
        if (
          el.children.length === 0 &&
          el.textContent &&
          el.textContent.trim().length > 0
        ) {
          const fs = parseFloat(window.getComputedStyle(el).fontSize);
          if (fs < 12) {
            bad.push({
              tag: el.tagName.toLowerCase(),
              text: el.textContent.trim().slice(0, 30),
              size: `${fs}px`,
            });
          }
        }
      }
      return bad;
    });

    // Heading structure
    const headings = await page.evaluate(() => {
      const h1s = Array.from(document.querySelectorAll("h1")).map((h) =>
        h.textContent?.trim()
      );
      const h2s = Array.from(document.querySelectorAll("h2")).map((h) =>
        h.textContent?.trim()
      );
      return { h1Count: h1s.length, h1s, h2Count: h2s.length, h2s: h2s.slice(0, 5) };
    });

    console.log(`Route [${status}] ${r.path}`);
    if (brokenImages.length > 0) {
      console.log(`  ❌ Broken images (${brokenImages.length}):`, brokenImages);
    }
    if (sub12px.length > 0) {
      console.log(`  ⚠️ Sub-12px elements (${sub12px.length}):`, sub12px);
    }
    if (consoleErrors.length > 0) {
      console.log(`  ❌ Console errors:`, consoleErrors);
    }
    if (headings.h1Count !== 1) {
      console.log(`  ⚠️ H1 count is ${headings.h1Count} (expected exactly 1):`, headings.h1s);
    }
  }

  console.log("\n=== MOBILE AUDIT (390x844 - iPhone 14) ===");
  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const mobilePage = await mobileContext.newPage();

  for (const r of [routes[0], routes[2], routes[3], routes[6], routes[7], routes[8], routes[11], routes[12]]) {
    await mobilePage.goto(`http://localhost:3000${r.path}`, {
      waitUntil: "networkidle",
    });

    // Check horizontal scroll / overflow
    const overflow = await mobilePage.evaluate(() => {
      return {
        docScrollWidth: document.documentElement.scrollWidth,
        windowInnerWidth: window.innerWidth,
        hasHorizontalOverflow:
          document.documentElement.scrollWidth > window.innerWidth,
      };
    });

    console.log(`Mobile ${r.path}: overflow=${overflow.hasHorizontalOverflow} (scrollWidth=${overflow.docScrollWidth}, innerWidth=${overflow.windowInnerWidth})`);
  }

  await browser.close();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
