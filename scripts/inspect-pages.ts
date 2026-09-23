import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const ARTIFACT_DIR = "/Users/pablo/.gemini/antigravity-cli/brain/44802266-522c-4746-9f77-de33365c7608/scratch/screenshots";
mkdirSync(ARTIFACT_DIR, { recursive: true });

const ROUTES = [
  { path: "/", name: "01_home" },
  { path: "/about", name: "02_about" },
  { path: "/events", name: "03_events" },
  { path: "/events?filter=completed", name: "03b_events_completed" },
  { path: "/events/ncit-tech-summit-2026", name: "04_event_detail" },
  { path: "/events/ncit-tech-summit-2026/register", name: "04b_event_register" },
  { path: "/membership", name: "05_membership" },
  { path: "/team", name: "06_team" },
  { path: "/achievements", name: "07_achievements" },
  { path: "/gallery", name: "08_gallery" },
  { path: "/blog", name: "09_blog" },
  { path: "/blog/quantum-computing-frontier", name: "10_blog_detail" },
  { path: "/contact", name: "11_contact" },
];

async function inspect() {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();

  console.log("==================================================");
  console.log("IEEE NCIT STUDENT BRANCH — UI/UX & A11Y INSPECTION");
  console.log("==================================================\n");

  const results: Array<{
    route: string;
    title: string;
    h1: string;
    axNodeCount: number;
    sub12pxElements: number;
    screenshotPath: string;
  }> = [];

  for (const route of ROUTES) {
    const url = `http://localhost:3000${route.path}`;
    await page.goto(url, { waitUntil: "networkidle" });

    // Gently scroll down to trigger intersection animations, then return to top for clean full-page capture
    await page.evaluate(async () => {
      window.scrollTo(0, document.body.scrollHeight / 2);
      await new Promise((r) => setTimeout(r, 150));
      window.scrollTo(0, document.body.scrollHeight);
      await new Promise((r) => setTimeout(r, 150));
      window.scrollTo(0, 0);
      await new Promise((r) => setTimeout(r, 200));
    });

    const title = await page.title();
    const h1 = (await page.locator("h1").first().textContent())?.trim() || "No H1";

    // Accessibility tree snapshot (ARIA axi)
    const ariaSnapshot = await page.locator("body").ariaSnapshot();
    const axNodeCount = ariaSnapshot.split("\n").filter((l) => l.trim().startsWith("-")).length;

    // Check for microtext violations (text < 12px)
    const microtextCount = await page.evaluate(() => {
      let count = 0;
      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_ELEMENT,
        null
      );
      while (walker.nextNode()) {
        const el = walker.currentNode as HTMLElement;
        if (el.childNodes.length === 1 && el.childNodes[0].nodeType === Node.TEXT_NODE) {
          const text = el.textContent?.trim();
          if (text && text.length > 2) {
            const size = parseFloat(window.getComputedStyle(el).fontSize);
            if (size < 12) count++;
          }
        }
      }
      return count;
    });

    const screenshotPath = join(ARTIFACT_DIR, `${route.name}.png`);
    await page.addStyleTag({ content: "header { position: static !important; }" });
    await page.screenshot({ path: screenshotPath, fullPage: true });

    results.push({
      route: route.path,
      title,
      h1,
      axNodeCount,
      sub12pxElements: microtextCount,
      screenshotPath,
    });

    console.log(`✓ [${route.name}] ${route.path}`);
    console.log(`  Page Title: ${title}`);
    console.log(`  Main H1:    ${h1}`);
    console.log(`  AX Nodes:   ${axNodeCount}`);
    console.log(`  Sub-12px:   ${microtextCount} elements`);
    console.log(`  Screenshot: ${screenshotPath}\n`);
  }

  await browser.close();

  console.log("==================================================");
  console.log("INSPECTION SUMMARY:");
  console.table(
    results.map((r) => ({
      Route: r.route,
      "H1 Heading": r.h1.slice(0, 30),
      "AX Nodes": r.axNodeCount,
      "Sub-12px Text": r.sub12pxElements === 0 ? "✓ 0 (Clean)" : `⚠ ${r.sub12pxElements}`,
    }))
  );
  console.log("==================================================");
}

inspect().catch((err) => {
  console.error("Inspection error:", err);
  process.exit(1);
});
