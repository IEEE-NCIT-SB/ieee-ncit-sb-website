import { test, expect } from "@playwright/test";

test.describe("Institutional Experience & Accessibility", () => {
  test("header search navigates to search page and handles queries", async ({ page }) => {
    await page.goto("/");
    // Click header search button
    const searchLink = page.locator('a[aria-label="Search IEEE NCIT"]');
    await expect(searchLink).toBeVisible();
    await searchLink.click();
    await expect(page).toHaveURL(/.*\/search/);

    // Search for "quantum"
    const searchInput = page.locator('input[type="search"]');
    await searchInput.fill("quantum");
    await page.locator('button[type="submit"]:has-text("Search")').click();

    // Verify results show up
    await expect(page.locator("text=/Showing [1-9][0-9]* matching result/")).toBeVisible();
    await expect(page.getByText("Navigating the Quantum Computing Frontier")).toBeVisible();

    // Search for "chair" (member discovery)
    await searchInput.fill("chair");
    await page.locator('button[type="submit"]:has-text("Search")').click();
    await expect(page.locator("text=/Showing [1-9][0-9]* matching result/")).toBeVisible();
    await expect(page.getByText("Rajan Raj Acharya")).toBeVisible();
  });

  test("team page renders faculty advisor spotlight and tiered sections", async ({ page }) => {
    await page.goto("/team");

    // Branch counselor card
    const advisorSection = page.locator("#faculty-advisor");
    await expect(advisorSection).toBeVisible();
    await expect(advisorSection.getByText("Er. Subash Gautam")).toBeVisible();
    await expect(advisorSection.getByText("Faculty Advisor").first()).toBeVisible();

    // Executive board
    const execBoard = page.locator("#executive-board");
    await expect(execBoard).toBeVisible();
    await expect(execBoard.getByText("Rajan Raj Acharya")).toBeVisible();
    await expect(execBoard.getByText("Executive Board").first()).toBeVisible();

    // Coordinators
    const coordinators = page.locator("#coordinators");
    await expect(coordinators).toBeVisible();
    await expect(coordinators.getByText("Technical Coordinator")).toBeVisible();

    // Committees & Members
    const committees = page.locator("#committees");
    await expect(committees).toBeVisible();
  });

  test("achievements page filters work seamlessly", async ({ page }) => {
    await page.goto("/achievements");
    await expect(page.getByRole("heading", { level: 1, name: /Awards & Achievements/i })).toBeVisible();

    // Check verified IEEE badges
    const verifiedBadges = page.locator("text=Verified IEEE Record");
    await expect(verifiedBadges.first()).toBeVisible();

    // Filter by Competition Award
    await page.locator('button:has-text("Competition Award")').click();
    await expect(page.getByText("IEEE Xtreme 19.0")).toBeVisible();

    // Reset to All
    await page.locator('button:has-text("All")').first().click();
    await expect(page.getByText("IEEE Regional Exemplary Student Branch Award")).toBeVisible();
  });

  test("mobile viewport hamburger menu and search shortcut work", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    // Toggle menu
    const menuBtn = page.locator('button[aria-label="Toggle menu"]');
    await expect(menuBtn).toBeVisible();
    await menuBtn.click();

    // Search bar in mobile menu
    const mobileSearch = page.locator('a:has-text("Search events, articles, team...")');
    await expect(mobileSearch).toBeVisible();
    await mobileSearch.click();
    await expect(page).toHaveURL(/.*\/search/);
  });
});
