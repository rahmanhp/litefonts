import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { ROUTES, openPage, smokeTag, useTheme } from "./helpers";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
const PAGES = [...ROUTES, "/not-a-page"];

const summary = (violations: { id: string; impact?: string | null; nodes: { target: unknown[] }[] }[]) =>
  violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`);

for (const theme of ["light", "dark"] as const) {
  test.describe(`accessibility (${theme})`, () => {
    test.beforeEach(async ({ page }) => useTheme(page, theme));

    for (const url of PAGES) {
      test(`${url} has no WCAG A/AA violations`, { tag: smokeTag(url) }, async ({ page }) => {
        await openPage(page, url);
        const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
        expect(summary(violations)).toEqual([]);
      });
    }

    test("the search dialog and the character groups have no violations", async ({ page }) => {
      await openPage(page, "/serif");
      await page.getByRole("button", { name: "Search docs" }).first().click();
      await expect(page.getByRole("dialog")).toBeVisible();
      const dialog = await new AxeBuilder({ page }).include("[role=dialog]").withTags(TAGS).analyze();
      expect(summary(dialog.violations)).toEqual([]);
      await page.keyboard.press("Escape");
      await page.getByRole("combobox", { name: "Show" }).click();
      await page.getByRole("option", { name: "Redrawn for Lite" }).click();
      // The page is hidden from assistive technology until the list has closed.
      await expect(page.locator("[role=listbox]")).toHaveCount(0);
      await expect(page.locator("main")).not.toHaveAttribute("aria-hidden", "true");
      const viewer = await new AxeBuilder({ page }).include("[aria-labelledby=characters]").withTags(TAGS).analyze();
      expect(summary(viewer.violations)).toEqual([]);
    });
  });
}
