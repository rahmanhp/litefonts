import { expect, test, type Page } from "@playwright/test";
import { openPage } from "./helpers";

const bar = (page: Page, axis: "x" | "y") => page.locator(`[data-scroll-bar="${axis}"]`);

test.beforeEach(({ isMobile }) => {
  test.skip(isMobile, "A touch screen keeps the bars of the browser, which float already.");
});

test("the bar of the page shows while it scrolls, and can be dragged", { tag: "@smoke" }, async ({ page }) => {
  await openPage(page, "/docs/weights");
  await expect(bar(page, "y")).toHaveCSS("opacity", "0");
  await page.mouse.move(720, 500);
  await page.mouse.wheel(0, 300);
  await expect(bar(page, "y")).toHaveAttribute("data-on", "");
  // It rests a moment later.
  await expect(bar(page, "y")).not.toHaveAttribute("data-on", "");
  // At the edge of the window it comes back, to be dragged.
  await page.mouse.move(1435, 500);
  await expect(bar(page, "y")).toHaveAttribute("data-on", "");
  const from = await page.evaluate(() => window.scrollY);
  const box = (await bar(page, "y").boundingBox())!;
  await page.mouse.move(box.x + 5, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + 5, box.y + box.height / 2 + 100, { steps: 5 });
  await page.mouse.up();
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(from + 200);
});

test("the sidebar shows its bar under the pointer and keeps its width", async ({ page }) => {
  // The sidebar is short, so the window has to be too.
  await page.setViewportSize({ width: 1440, height: 420 });
  await openPage(page, "/docs/weights");
  const sidebar = page.locator("aside, nav").filter({ has: page.getByRole("link", { name: "Setup", exact: true }) }).first();
  const link = sidebar.getByRole("link", { name: "Setup", exact: true });
  const width = (await link.boundingBox())!.width;
  await link.hover();
  await expect(bar(page, "y")).toHaveAttribute("data-on", "");
  const box = (await bar(page, "y").boundingBox())!;
  expect(box.x).toBeLessThan(400);
  expect((await link.boundingBox())!.width).toBe(width);
});

test("dragging a bar in a dialog does not close it", async ({ page }) => {
  await openPage(page, "/docs/get-started");
  await page.setViewportSize({ width: 1440, height: 500 });
  await page.keyboard.press("ControlOrMeta+k");
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("combobox").fill("a");
  await dialog.getByRole("option").first().hover();
  await expect(bar(page, "y")).toHaveAttribute("data-on", "");
  const box = (await bar(page, "y").boundingBox())!;
  await page.mouse.move(box.x + 5, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + 5, box.y + box.height / 2 + 40, { steps: 5 });
  await page.mouse.up();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("option").first()).not.toBeInViewport();
});
