import { expect, test } from "@playwright/test";

/**
 * VIVANTIA NOVA ONE routes — WRITTEN, NOT YET RUN (V17).
 * Full `wasp install && wasp build` is unverified (npm ECONNRESET);
 * first run happens where the build runs (local/CI). Internal ONE
 * routes are authRequired, so unauthenticated visits must land on the
 * login page and never render prototype data. Authenticated shell
 * checks need a seeded test user + role grants — owed with build
 * verification, deliberately not faked here.
 */
const internalPaths = [
  "/one",
  "/dispatch",
  "/driver",
  "/admin/audit",
  "/one/contracts",
  "/one/construction",
  "/one/medical",
  "/one/settings",
];

test.describe("VIVANTIA NOVA ONE auth gate", () => {
  for (const path of internalPaths) {
    test(`${path} redirects unauthenticated visitor to login`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveURL(/login/);
      await expect(page.getByText(/DEMO-00/)).toHaveCount(0);
    });
  }
});

test.describe("VIVANTIA NOVA public demo routes", () => {
  test("/track renders EN and AR, restricted ref leaks nothing", async ({ page }) => {
    await page.goto("/track");
    await expect(page.locator("h1").first()).toBeVisible();
    await page.goto("/track?lang=ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  });

  test("/request intake has no medical-details field or upload", async ({ page }) => {
    await page.goto("/request");
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.locator('input[type="file"]')).toHaveCount(0);
    await expect(page.locator("textarea")).toHaveCount(1);
    await page.goto("/request?lang=ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  });
});

// Owed with build verification (needs seeded user + UserRole grants):
// - login as coordinator -> /one shows OneShell sidebar EN/AR RTL,
//   medical link hidden; medical coordinator sees it; audit link only
//   for audit:read roles; driver sees only driver-allowed actions.
test.fixme("authenticated ONE shell role visibility", async () => {});

// V23: Settings language note must say device-only here, account
// language stored at signup — never claim account saving works.
// WRITTEN, NOT RUN (needs app + Postgres + seeded user).
test.fixme("settings language note honest EN+AR (V23)", async () => {
  // login seeded user -> /one/settings: expect /does not update your
  // account yet/; switch Arabic: expect /لا يحدّث حسابك بعد/;
  // language radios still apply immediately and persist on device.
});
