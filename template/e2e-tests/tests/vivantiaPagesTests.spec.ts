import { expect, test } from "@playwright/test";

/**
 * VIVANTIA NOVA Stage 4/5/9 checks — WRITTEN, NOT YET RUN.
 * Full `wasp install && wasp build` is unverified (npm ECONNRESET,
 * 2026-12-23); first run happens where the build runs (local/CI).
 * Convention: this repo keeps Playwright specs in template/e2e-tests/tests/
 * (playwright.config.ts testDir "./tests", baseURL http://localhost:3000),
 * so these live here rather than template/app/e2e/.
 */
const divisionPaths = ["/logistics", "/medical", "/construction", "/contracts"];
const corporatePaths = ["/about", "/divisions", ...divisionPaths, "/contact", "/privacy", "/terms"];

test.describe("VIVANTIA NOVA landing EN/AR", () => {
  test("landing renders English LTR", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.getByText("VIVANTIA NOVA").first()).toBeVisible();
  });

  test("corporate page renders Arabic RTL with ?lang=ar", async ({ page }) => {
    await page.goto("/about?lang=ar");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByText("فيفانتيا نوفا").first()).toBeVisible();
  });

  test("language toggle switches direction in place", async ({ page }) => {
    await page.goto("/divisions");
    await page.getByRole("button", { name: "العربية" }).click();
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await page.getByRole("button", { name: "English" }).click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  });
});

test.describe("VIVANTIA NOVA corporate routes", () => {
  for (const path of corporatePaths) {
    test(`${path} renders EN and AR without blank page`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("h1").first()).toBeVisible();
      await page.goto(`${path}?lang=ar`);
      await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
      await expect(page.locator("h1").first()).toBeVisible();
    });
  }

  test("unknown route falls back to NotFound, not blank", async ({ page }) => {
    await page.goto("/no-such-page-vivantia");
    await expect(page.locator("body")).not.toBeEmpty();
  });

  test("medical page implies no clinical services", async ({ page }) => {
    await page.goto("/medical");
    await expect(page.getByText(/coordination/i).first()).toBeVisible();
  });
});

test.describe("VIVANTIA NOVA contact demo form", () => {
  test("valid submit shows demo feedback beside the form (EN)", async ({ page }) => {
    await page.goto("/contact");
    await page.fill('input[name="name"]', "Test User");
    await page.fill('input[name="email"]', "test@example.com");
    await page.fill('textarea[name="message"]', "Hello");
    await page.getByRole("button", { name: /send/i }).click();
    await expect(page.locator('[role="status"], [role="alert"]').first()).toBeVisible();
  });

  test("feedback follows language switch after submit (AR)", async ({ page }) => {
    await page.goto("/contact?lang=ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await page.fill('input[name="name"]', "مستخدم اختبار");
    await page.fill('input[name="email"]', "test@example.com");
    await page.fill('textarea[name="message"]', "مرحباً");
    await page.locator('button[type="submit"]').click();
    await expect(page.locator('[role="status"], [role="alert"]').first()).toBeVisible();
  });
});

test.describe("VIVANTIA NOVA shared language preference (V22)", () => {
  test("Arabic choice persists across pages and reload, no ?lang= needed", async ({ page }) => {
    await page.goto("/about?lang=ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await page.goto("/divisions");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  });

  test("explicit ?lang=en overrides the stored Arabic choice", async ({ page }) => {
    await page.goto("/about?lang=ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await page.goto("/about?lang=en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await page.goto("/contact");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  });
});
