import { test, expect } from "@playwright/test";

test.describe("public smoke", () => {
  test("homepage loads with IEEE branding", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText(/IEEE/i).first()).toBeVisible();
  });

  test("events page loads", async ({ page }) => {
    await page.goto("/events");
    await expect(page).toHaveURL(/events/);
  });

  test("blog page loads", async ({ page }) => {
    await page.goto("/blog");
    await expect(page).toHaveURL(/blog/);
  });

  test("team page loads", async ({ page }) => {
    await page.goto("/team");
    await expect(page).toHaveURL(/team/);
  });

  test("health endpoint", async ({ request }) => {
    const res = await request.get("/api/health");
    // May be 200 or 503 depending on DB, but route must exist
    expect([200, 503]).toContain(res.status());
  });
});
