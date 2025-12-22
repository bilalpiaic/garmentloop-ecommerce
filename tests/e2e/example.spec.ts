import { expect, test } from "@playwright/test";

test.describe("GarmentLoop Homepage", () => {
  test("should display the homepage", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/GarmentLoop/i);
  });

  test("should be responsive on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/");
    // Homepage should be visible on mobile
    await expect(page.locator("body")).toBeVisible();
  });
});

test.describe("Navigation", () => {
  test("should navigate to products page", async ({ page }) => {
    await page.goto("/");
    // This test will be updated when navigation is implemented
    await expect(page.locator("body")).toBeVisible();
  });
});
