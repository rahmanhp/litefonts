import type { Page } from "@playwright/test";

/** Every public route. Add new pages here so the page and accessibility tests cover them. */
export const ROUTES = [
  "/",
  "/sans",
  "/mono",
  "/serif",
  "/download",
  "/docs",
  "/docs/css",
  "/docs/react",
  "/docs/tailwind",
  "/docs/desktop",
  "/docs/swift",
  "/docs/android",
  "/docs/windows",
  "/docs/react-native",
  "/docs/weights",
  "/docs/features",
  "/docs/mixing",
  "/docs/languages",
  "/docs/credits",
  "/docs/faq",
  "/license",
  "/terms",
  "/privacy",
  "/changelog",
] as const;

/** One route per kind of page: the ones the smoke set (`@smoke`) checks on every push to `dev`. */
const SMOKE_ROUTES: readonly string[] = ["/", "/sans", "/serif", "/download", "/docs", "/docs/css"] satisfies (typeof ROUTES)[number][];

/** Tags a per-route test as `@smoke` when its route is in the smoke set. */
export const smokeTag = (path: string) => (SMOKE_ROUTES.includes(path) ? ["@smoke"] : []);

/** Opens a page with Vercel's scripts stubbed (they only exist on Vercel) and waits for it to hydrate. */
export async function openPage(page: Page, path: string) {
  await page.route("**/_vercel/**", (route) => route.fulfill({ status: 204, body: "" }));
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}

/** Saves a theme the way the header's toggle does, before the page loads. */
export async function useTheme(page: Page, theme: "light" | "dark") {
  await page.addInitScript((t) => localStorage.setItem("liteds:theme", t), theme);
}
