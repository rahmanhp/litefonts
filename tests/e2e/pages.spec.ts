import { expect, test } from "@playwright/test";
import { ROUTES, openPage, smokeTag } from "./helpers";

test.describe("every page", () => {
  for (const path of ROUTES) {
    test(`${path} renders one h1, a description and a canonical URL`, { tag: smokeTag(path) }, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{40,}/);
      const canonical = path === "/" ? "https://litefonts.vercel.app" : `https://litefonts.vercel.app${path}`;
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
    });
  }

  test("an unknown page answers 404 with ways on", { tag: "@smoke" }, async ({ page }) => {
    expect((await page.goto("/docs/not-a-page"))?.status()).toBe(404);
    const res = await page.goto("/not-a-page");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
    await expect(page.getByRole("main").getByRole("link", { name: /Lite Serif/ })).toHaveAttribute("href", "/serif");
    await page.getByRole("button", { name: "Search docs" }).last().click();
    await expect(page.getByRole("dialog", { name: "Search" })).toBeVisible();
  });
});

test.describe("downloads", () => {
  test("every ZIP on the Download page exists", { tag: "@smoke" }, async ({ page, request }) => {
    await openPage(page, "/download");
    const links = page.getByRole("main").locator("a[download]");
    await expect(links).toHaveCount(4);
    for (const href of await links.evaluateAll((all) => all.map((link) => link.getAttribute("href")!))) {
      const response = await request.head(href);
      expect(response.status(), href).toBe(200);
      expect(response.headers()["content-type"]).toContain("zip");
    }
  });

  test("Home offers the download page and the ZIP of each family", async ({ page }) => {
    await openPage(page, "/");
    const main = page.getByRole("main");
    await expect(main.getByRole("link", { name: "Download fonts" })).toHaveAttribute("href", "/download");
    for (const family of ["Sans", "Mono", "Serif"]) {
      await expect(main.getByRole("link", { name: `Download Lite ${family}`, exact: true })).toHaveAttribute("href", `/downloads/lite-${family.toLowerCase()}.zip`);
    }
  });
});

test.describe("SEO files", () => {
  test("the sitemap lists every page", { tag: "@smoke" }, async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    for (const path of ROUTES) expect(xml).toContain(`<loc>https://litefonts.vercel.app${path === "/" ? "" : path}</loc>`);
    expect(xml.match(/<url>/g)).toHaveLength(ROUTES.length);
  });

  test("robots points to the sitemap", async ({ request }) => {
    const txt = await (await request.get("/robots.txt")).text();
    expect(txt).toContain("Sitemap: https://litefonts.vercel.app/sitemap.xml");
  });

  test("the IndexNow key file is served as plain text at the site root", async ({ request }) => {
    const key = "290ff73bf6b2bd2299d1ebb34115bb10";
    const response = await request.get(`/${key}.txt`, { maxRedirects: 0 });
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("text/plain");
    expect((await response.text()).trim()).toBe(key);
  });
});

test.describe("static files", () => {
  test("every page shares one image, and it exists", async ({ page, request }) => {
    for (const path of ["/", "/sans", "/setup/web"]) {
      await page.goto(path);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", "https://litefonts.vercel.app/og.png");
    }
    const image = await request.get("/og.png");
    expect(image.headers()["content-type"]).toBe("image/png");
  });

  test("the file that verifies the site for Google answers", async ({ request }) => {
    const response = await request.get("/google15f00b94d0e2a82c.html", { maxRedirects: 0 });
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain("google-site-verification");
  });
});

test.describe("header", () => {
  test("shows the version, and the release date on tap or hover", async ({ page }) => {
    await openPage(page, "/");
    const chip = page.getByRole("banner").getByRole("button", { name: /^Version v\d+\.\d+\.\d+$/ });
    await expect(chip).toBeVisible();
    await chip.click();
    await expect(page.getByRole("tooltip")).toContainText("Last updated");
  });
});

test("addresses of earlier versions lead to their new page", async ({ page }) => {
  for (const [from, to] of [
    ["", "/get-started"],
    ["get-started", "/get-started"],
    ["css", "/setup/web"],
    ["web", "/setup/web"],
    ["react", "/setup/web#nextjs-and-react"],
    ["tailwind", "/setup/web#tailwind-css"],
    ["swift", "/setup/apple"],
    ["android", "/setup/android"],
    ["windows", "/setup/windows"],
    ["react-native", "/setup/react-native"],
    ["desktop", "/desktop"],
    ["weights#optical-size", "/weights#optical-size"],
    ["features", "/letter-options"],
    ["mixing", "/mixing"],
    ["languages", "/languages"],
    ["credits", "/credits"],
    ["faq", "/faq"],
  ] as const) {
    await openPage(page, `/docs/${from}`.replace(/\/$/, ""));
    await expect(page).toHaveURL((url) => `${url.pathname}${url.hash}` === to);
    const id = to.split("#")[1];
    if (id) await expect(page.locator(`#${id}`)).toBeInViewport();
  }
});
