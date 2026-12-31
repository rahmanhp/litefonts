import { expect, test } from "@playwright/test";
import { openPage } from "./helpers";

test.use({ permissions: ["clipboard-read", "clipboard-write"] });
const clipboard = (page: import("@playwright/test").Page) => page.evaluate(() => navigator.clipboard.readText());

test("the preview has a theme and devices of its own", { tag: "@smoke" }, async ({ page, isMobile }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await openPage(page, "/sans");
  const preview = page.getByRole("region", { name: "Lite Sans at work" });
  const stage = preview.getByRole("group", { name: "Lite Sans at work" });
  const title = stage.getByText("Invoice 1041");
  const siteColor = await page.locator("body").evaluate((body) => getComputedStyle(body).color);
  await expect(title).toHaveCSS("color", siteColor);
  await preview.getByRole("button", { name: "Show this preview in Dark" }).click();
  await expect(title).toHaveCSS("color", "rgb(250, 250, 250)");
  expect(await page.locator("body").evaluate((body) => getComputedStyle(body).color)).toBe(siteColor);

  await preview.getByRole("button", { name: isMobile ? "Tablet" : "Mobile" }).click();
  await expect(preview.getByRole("button", { name: isMobile ? "Tablet" : "Mobile" })).toHaveAttribute("aria-pressed", "true");
  if (isMobile) await preview.getByRole("button", { name: "Total" }).click();
  else await title.hover();
  await expect(preview).toContainText(isMobile ? "Bold 700 at 20px" : "SemiBold 600 at 24px");

  await preview.getByRole("tab", { name: "Code" }).click();
  await expect(preview.getByRole("tabpanel")).toContainText('@import "@liteds/fonts/sans.css"');
  await expect(preview.getByRole("group", { name: "Device" })).toHaveCount(0);
});

test("the explanation at the bottom of the preview is not cut off", async ({ page, isMobile }) => {
  test.skip(isMobile, "On a touch screen the legend under the preview explains the parts.");
  await openPage(page, "/serif");
  // Scrolled so far that there is no room above the quote, the last part of the preview.
  await page.locator("[data-part=quote]").evaluate((node) => window.scrollBy({ top: node.getBoundingClientRect().top - 120, behavior: "instant" }));
  await page.locator("[data-part=quote]").hover();
  const tip = page.locator('[data-slot="preview-tip"]');
  await expect(tip).toContainText("Quote");
  const whole = await tip.evaluate((node: HTMLElement) => {
    node.style.pointerEvents = "auto";
    const { left, bottom } = node.getBoundingClientRect();
    return node.contains(document.elementFromPoint(left + 8, bottom - 4));
  });
  expect(whole).toBe(true);
});

test("the buttons copy the prompt, the code and the page for the picked platform", async ({ page }) => {
  await page.context().addCookies([{ name: "liteds-platform", value: "apple", url: "http://localhost:3100" }]);
  await openPage(page, "/mono");
  const actions = page.getByRole("group", { name: "Page actions" });
  await actions.getByRole("button", { name: "Copy prompt" }).click();
  await expect.poll(() => clipboard(page)).toContain("Use Lite Mono in my Apple app (SwiftUI).");
  await actions.getByRole("button", { name: "Copy code" }).click();
  await expect.poll(() => clipboard(page)).toContain("struct Example: View");
  await actions.getByRole("button", { name: "Copy page" }).click();
  await expect.poll(() => clipboard(page)).toMatch(/^# Lite Mono[\s\S]*## Install[\s\S]*Source: http/);
  // v0 makes websites, so it is there for the web alone.
  await expect(actions.getByRole("link", { name: /in Claude/ })).toHaveAttribute("href", /claude\.ai\/new\?q=Use%20Lite%20Mono/);
  await expect(actions.getByRole("link", { name: /in v0/ })).toHaveCount(0);
});

test("the share menu has real links and copies the address", async ({ page }) => {
  await openPage(page, "/serif");
  await page.getByRole("button", { name: "Share" }).click();
  await expect(page.getByRole("menuitem", { name: /^LinkedIn/ })).toHaveAttribute("href", /linkedin\.com.*%2Fserif$/);
  await page.getByRole("menuitem", { name: "Copy link" }).click();
  await expect.poll(() => clipboard(page)).toMatch(/\/serif$/);
});
