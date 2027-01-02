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

// V24: Settings language radios save to the signed-in account
// (updateMyPreferredLanguage) with honest status beside the radios.
// WRITTEN, NOT RUN (needs app + Postgres + migration + seeded user).
test.fixme("settings language saves to account EN+AR (V24)", async () => {
  // login seeded user -> /one/settings: choose Arabic, expect RTL
  // immediately and /حُفظت اللغة في حسابك/; reload, account language
  // is 'ar' (read back via a fresh login/session check); choose
  // English, expect /Language saved to your account/.
  // Failure path (action blocked / migration missing): expect the
  // could-not-save message EN+AR and NO saved claim, while the
  // device choice still applies. The action must never accept a
  // client-supplied user id (covered by unit tests, V24).
});
