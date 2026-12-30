import { expect, test } from "@playwright/test";
import { openPage } from "./helpers";

test("the type tester switches family and keeps typed text", { tag: "@smoke" }, async ({ page }) => {
  await openPage(page, "/");
  const text = page.getByRole("textbox", { name: "Text to try" });
  await page.getByRole("switch", { name: "Italic" }).click();
  await expect(text).toHaveCSS("font-style", "italic");
  await expect(text).toHaveCSS("font-family", /Lite Sans/);
  await page.getByRole("radio", { name: "Serif" }).click();
  await expect(text).toHaveCSS("font-family", /Lite Serif/);
  await expect(text).toHaveValue(/quiet hour/);
  await text.fill("Halo 100");
  await expect(text).toHaveCSS("font-style", "italic");
  await page.getByRole("switch", { name: "Slashed zero" }).click();
  await expect(text).toHaveCSS("font-feature-settings", '"zero"');
  await page.getByRole("radio", { name: "Sans" }).click();
  await page.getByRole("switch", { name: "Italic" }).click();
  await expect(text).toHaveCSS("font-style", "normal");
  await expect(text).toHaveValue("Halo 100");
  await page.getByRole("slider", { name: "Weight" }).press("End");
  await expect(text).toHaveCSS("font-weight", "800");
});

test("the character viewer shows a character with its measurements", { tag: "@smoke" }, async ({ page }) => {
  await openPage(page, "/sans");
  const list = page.getByRole("group", { name: "Characters", exact: true });
  const details = page.getByRole("region", { name: "Characters", exact: true }).locator("figcaption");
  await list.getByRole("button", { name: /^Q / }).click();
  await expect(details).toContainText("latin capital letter Q");
  await expect(details).toContainText("U+0051");
  await expect(details).toContainText("Redrawn for Lite");
  await expect(details).toContainText("1447");
  await page.keyboard.press("ArrowRight");
  await expect(details).toContainText("latin capital letter R");
  await page.getByRole("combobox", { name: "Show" }).click();
  await page.getByRole("option", { name: "Cyrillic" }).click();
  await expect(details).toContainText("cyrillic");
});

test("an English page loads only Latin font files", async ({ page }) => {
  const files: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes(".woff2")) files.push(request.url().split("/").pop()!);
  });
  await openPage(page, "/setup/web");
  expect(files.length).toBeGreaterThan(0);
  expect(files.filter((file) => !/^lite-(sans|mono)-(latin|symbols)\./.test(file))).toEqual([]);
});

test("code blocks are set in Lite Mono", async ({ page }) => {
  await openPage(page, "/download");
  await expect(page.locator("pre code").first()).toHaveCSS("font-family", /^"Lite Mono"/);
});
