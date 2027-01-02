import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * VIVANTIA NOVA accessibility checks (Stage 9) — WRITTEN, NOT YET RUN.
 * Requires devDependency "@axe-core/playwright" in template/e2e-tests
 * (NOT currently in its package.json — add where installs run; do not
 * claim an axe pass until this spec has actually executed green).
 * Target: WCAG 2.2 AA, EN + AR RTL.
 */
const paths = ["/", "/about", "/divisions", "/logistics", "/medical", "/construction", "/contracts", "/contact"];

for (const path of paths) {
  for (const lang of ["en", "ar"] as const) {
    test(`axe: ${path} (${lang}) has no serious/critical violations`, async ({ page }) => {
      await page.goto(lang === "ar" && path !== "/" ? `${path}?lang=ar` : path);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
        .analyze();
      const blocking = results.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical",
      );
      expect(blocking, JSON.stringify(blocking.map((v) => v.id))).toEqual([]);
    });
  }
}
