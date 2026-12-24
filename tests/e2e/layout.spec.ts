import { expect, test } from "@playwright/test";
import { ROUTES, openPage, smokeTag } from "./helpers";

// Desktop, laptop, tablet and mobile. The widths are set by hand, so the desktop project covers them all.
const WIDTHS = [1440, 1024, 768, 375];

for (const path of ROUTES) {
  test(`${path} has no horizontal scroll at any width`, { tag: smokeTag(path) }, async ({ page, isMobile }) => {
    test.skip(isMobile, "The desktop project checks every width.");
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await openPage(page, path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `${path} at ${width}px`).toBeLessThanOrEqual(0);
    }
  });
}
