import { expect, test } from "@playwright/test";

/**
 * VIVANTIA NOVA auth forms (Stage 4, Option B, V20) — WRITTEN, NOT RUN.
 * Running needs the app up with Postgres (unavailable in the build
 * sandbox) and a seeded test user; first run happens local/CI.
 * No real credentials: fictional example addresses only.
 */
test.describe("VIVANTIA NOVA login form EN/AR", () => {
  test("login renders English labels, no Wasp English-default form", async ({ page }) => {
    await page.goto("/login");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.getByLabel("Work email")).toBeVisible();
    await expect(page.getByLabel("Password")).toBeVisible();
    await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible();
  });

  test("login renders Arabic RTL labels with ?lang=ar", async ({ page }) => {
    await page.goto("/login?lang=ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByLabel("البريد الإلكتروني للعمل")).toBeVisible();
    await expect(page.getByLabel("كلمة المرور")).toBeVisible();
  });

  test("empty submit shows bilingual field errors beside fields, toggle keeps them", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByText("This field is required.").first()).toBeVisible();
    await page.getByRole("button", { name: "العربية" }).click();
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByText("هذا الحقل مطلوب.").first()).toBeVisible();
  });

  test("wrong credentials show generic error, no existence leak (EN+AR)", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Work email").fill("nobody@example.com");
    await page.getByLabel("Password").fill("wrong-password");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    const alert = page.locator('[role="alert"]').first();
    await expect(alert).toContainText("Email or password is incorrect");
    await expect(alert).not.toContainText(/not found|does not exist/i);
    await page.getByRole("button", { name: "العربية" }).click();
    await expect(page.locator('[role="alert"]').first()).toContainText("غير صحيحة");
  });
});

test.describe("VIVANTIA NOVA signup form EN/AR", () => {
  test("signup renders EN and AR, password hint visible", async ({ page }) => {
    await page.goto("/signup");
    await expect(page.getByLabel("Work email")).toBeVisible();
    await expect(page.getByText(/long, unique password/i)).toBeVisible();
    await page.goto("/signup?lang=ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByLabel("البريد الإلكتروني للعمل")).toBeVisible();
    await expect(page.getByLabel("كلمة المرور")).toBeVisible();
  });

  test("invalid email flagged beside field in Arabic", async ({ page }) => {
    await page.goto("/signup?lang=ar");
    await page.getByLabel("البريد الإلكتروني للعمل").fill("not-an-email");
    await page.getByLabel("كلمة المرور").fill("some-password");
    await page.locator('button[type="submit"]').click();
    await expect(page.getByText("أدخل عنوان بريد إلكتروني صحيحاً.")).toBeVisible();
  });
});

test.describe("VIVANTIA NOVA reset/verify EN/AR (V21)", () => {
  test("request-reset renders EN, generic outcome for unknown email", async ({ page }) => {
    await page.goto("/request-password-reset");
    await expect(page.getByLabel("Work email")).toBeVisible();
    await page.getByLabel("Work email").fill("nobody@example.com");
    await page.getByRole("button", { name: "Send reset link" }).click();
    await expect(page.getByText(/If an account exists for that email/)).toBeVisible();
    await expect(page.locator("body")).not.toContainText(/not found|does not exist/i);
  });

  test("request-reset Arabic RTL, empty submit error follows toggle", async ({ page }) => {
    await page.goto("/request-password-reset?lang=ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByLabel("البريد الإلكتروني للعمل")).toBeVisible();
    await page.locator('button[type="submit"]').click();
    await expect(page.getByText("هذا الحقل مطلوب.")).toBeVisible();
    await page.getByRole("button", { name: "English" }).click();
    await expect(page.getByText("This field is required.")).toBeVisible();
  });

  test("reset page: mismatch flagged beside confirm field EN+AR", async ({ page }) => {
    await page.goto("/password-reset?token=fictional-test-token");
    await page.getByLabel("New password", { exact: true }).fill("new-secret-1");
    await page.getByLabel("Confirm new password").fill("new-secret-2");
    await page.locator('button[type="submit"]').click();
    await expect(page.getByText("The two passwords do not match.")).toBeVisible();
    await page.getByRole("button", { name: "العربية" }).click();
    await expect(page.getByText("كلمتا المرور غير متطابقتين.")).toBeVisible();
  });

  test("reset page without token shows incomplete-link message, no raw error", async ({ page }) => {
    await page.goto("/password-reset");
    await page.getByLabel("New password", { exact: true }).fill("new-secret-1");
    await page.getByLabel("Confirm new password").fill("new-secret-1");
    await page.locator('button[type="submit"]').click();
    await expect(page.getByText(/reset link is incomplete/)).toBeVisible();
  });

  test("verify page without token shows incomplete-link message EN+AR", async ({ page }) => {
    await page.goto("/email-verification");
    await expect(page.getByText(/verification link is incomplete/)).toBeVisible();
    await page.goto("/email-verification?lang=ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByText(/رابط التحقق هذا غير مكتمل/)).toBeVisible();
  });
});

/**
 * V23 account language — WRITTEN, NOT RUN (needs app + Postgres with
 * the User.preferredLanguage migration applied; unavailable in the
 * build sandbox). Signup stores the UI language server-validated;
 * Settings copy must stay honest that changing language there is
 * device-only until the account saving action exists.
 */
test.describe("VIVANTIA NOVA account language (V23)", () => {
  test("signup in Arabic succeeds with Arabic success copy", async ({ page }) => {
    await page.goto("/signup?lang=ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await page.getByLabel("البريد الإلكتروني للعمل").fill("v23-ar@example.invalid");
    await page.getByLabel("كلمة المرور").fill("v23-secret-1");
    await page.locator('button[type="submit"]').click();
    await expect(page.getByText(/تم إنشاء الحساب/)).toBeVisible();
  });

  test("signup in English succeeds with English success copy", async ({ page }) => {
    await page.goto("/signup");
    await page.getByLabel("Work email").fill("v23-en@example.invalid");
    await page.getByLabel("Password").fill("v23-secret-1");
    await page.locator('button[type="submit"]').click();
    await expect(page.getByText(/Account created/)).toBeVisible();
  });

  test.fixme("stored preferredLanguage matches signup UI language (needs DB assert)", async () => {
    // Owed: query the created user in Postgres and assert
    // preferredLanguage is 'ar' / 'en' respectively, and that a
    // tampered value (e.g. 'fr') stored null, never the raw value.
  });
});

/**
 * V25 account language on login — WRITTEN, NOT RUN (needs app +
 * Postgres with the User.preferredLanguage migration applied and a
 * seeded user whose preferredLanguage is 'ar'; unavailable in the
 * build sandbox). Precedence: ?lang= > account > device > English,
 * applied once per login; in-session toggles are never fought.
 */
test.describe("VIVANTIA NOVA account language on login (V25)", () => {
  test.fixme("Arabic account opens in Arabic on a device set to English", async ({ page }) => {
    // Seed: user with preferredLanguage='ar'. Device: localStorage
    // vivantia-nova-lang='en'. Log in, expect html dir=rtl, lang=ar.
    await page.goto("/login");
  });

  test.fixme("explicit ?lang=en wins over an Arabic account", async ({ page }) => {
    // Same seeded user; land on /?lang=en after login, expect ltr/en.
    await page.goto("/?lang=en");
  });

  test.fixme("account with no stored language keeps the device choice", async ({ page }) => {
    // Seed: preferredLanguage=null; device 'ar'; expect rtl after login.
    await page.goto("/login");
  });
});

/**
 * V26 account language in Settings — WRITTEN, NOT RUN (needs app +
 * Postgres with the User.preferredLanguage migration applied and a
 * seeded signed-in user; unavailable in the build sandbox). Settings
 * shows the stored account language (strict en/ar, otherwise "not
 * set") and can clear it back to unknown = bilingual account
 * emails, without changing this device's language; a failed clear
 * is never claimed as cleared.
 */
test.describe("VIVANTIA NOVA account language in Settings (V26)", () => {
  test.fixme("Settings shows the stored account language, or not set", async ({ page }) => {
    // Seed: user with preferredLanguage='ar'. Open /one/settings in
    // English; expect "Account language: Arabic". Seed null instead:
    // expect "Account language: Not set" and the clear button disabled.
    await page.goto("/one/settings");
    await expect(page.getByText(/Account language:/)).toBeVisible();
  });

  test.fixme("clear flow in English keeps this device's language", async ({ page }) => {
    // Seed: preferredLanguage='ar', device 'en'. Click "Clear account
    // language"; expect "Account language: Not set", the cleared
    // status (bilingual emails, device unchanged), html still
    // lang=en/dir=ltr, and the English radio still checked.
    await page.goto("/one/settings");
    await page.getByRole("button", { name: /Clear account language/ }).click();
  });

  test.fixme("clear flow in Arabic keeps this device's language", async ({ page }) => {
    // Seed: preferredLanguage='en', device 'ar'. Open
    // /one/settings?lang=ar; expect "لغة الحساب: الإنجليزية", click
    // "مسح لغة الحساب", expect "لغة الحساب: غير مضبوطة", the Arabic
    // cleared status, and html still lang=ar/dir=rtl.
    await page.goto("/one/settings?lang=ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  });

  test.fixme("failed clear is never claimed as cleared", async ({ page }) => {
    // Force updateMyPreferredLanguage to fail (route abort / DB down):
    // expect the could-not-clear alert EN and AR, the stored account
    // language still displayed, and no cleared status.
    await page.goto("/one/settings");
  });
});
