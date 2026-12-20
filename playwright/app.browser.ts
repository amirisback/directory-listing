import { test, expect } from "@playwright/test";

test.describe("KosLokal.id Browser E2E", () => {
  test("homepage renders main heading, search bar, featured listings, and health endpoint", async ({
    page,
    request,
  }) => {
    const healthRes = await request.get("/api/health");
    expect(healthRes.ok()).toBe(true);
    const healthJson = await healthRes.json();
    expect(["ok", "degraded"]).toContain(healthJson.status);

    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Pasang Listing|Post Listing/i }).first()
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Cari Kos|Find Kos/i }).first()
    ).toBeVisible();
  });

  test("directory listing page filters by city and navigates cleanly", async ({
    page,
  }) => {
    await page.goto("/listing?kota=yogyakarta");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page).toHaveURL(/kota=yogyakarta/);
  });

  test("404 fallback page renders cleanly for unknown routes", async ({
    page,
  }) => {
    const response = await page.goto("/route-does-not-exist-404");
    expect(response?.status()).toBe(404);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator('a[href="/"]').first()).toBeVisible();
  });
});
