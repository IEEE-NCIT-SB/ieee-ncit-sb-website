import { test, expect } from "@playwright/test";

test.describe("Institutional Experience & Accessibility", () => {
  test("header search navigates to search page and handles queries", async ({ page }) => {
    await page.goto("/");
    const searchLink = page.locator('a[aria-label="Search IEEE NCIT"]');
    await expect(searchLink).toBeVisible();
    await searchLink.click();
    await expect(page).toHaveURL(/.*\/search/);

    const searchInput = page.locator('input[type="search"]');
    await searchInput.fill("quantum");
    await page.locator('button[type="submit"]:has-text("Search")').click();

    await expect(
      page.locator("text=/Showing \\d+–\\d+ of \\d+ results|No matching results/"),
    ).toBeVisible();
  });

  test("team page renders heading and branch team content", async ({ page }) => {
    await page.goto("/team");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("achievements page renders truthful recognition heading", async ({ page }) => {
    await page.goto("/achievements");
    await expect(
      page.getByRole("heading", { level: 1, name: /Awards and recognition/i }),
    ).toBeVisible();
  });

  test("mobile viewport menu button and search shortcut work", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const menuBtn = page.locator('button[aria-label="Open main menu"]');
    await expect(menuBtn).toBeVisible();
    await menuBtn.click();

    const mobileSearch = page.locator('a:has-text("Search events, articles, team...")');
    await expect(mobileSearch).toBeVisible();
    await mobileSearch.click();
    await expect(page).toHaveURL(/.*\/search/);
  });
});
