import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { SITE } from "@/lib/site";

describe("sitemap lastModified", () => {
  it("is the live release's date (SITE.releaseDate) on every URL, not the build time", () => {
    const expected = new Date(`${SITE.releaseDate}T00:00:00Z`).toISOString();
    const entries = sitemap();
    expect(entries.length).toBeGreaterThan(0);
    for (const entry of entries) expect(new Date(entry.lastModified!).toISOString()).toBe(expected);
  });

  it("is the same on every build", () => {
    const first = sitemap().map((entry) => String(entry.lastModified));
    const second = sitemap().map((entry) => String(entry.lastModified));
    expect(second).toEqual(first);
  });

  it("lists Home, the font pages and every ready doc and page", () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain(SITE.url);
    for (const path of ["/sans", "/mono", "/serif", "/docs/get-started", "/setup/web", "/setup/apple", "/download", "/license", "/terms", "/privacy", "/changelog"]) {
      expect(urls).toContain(`${SITE.url}${path}`);
    }
    expect(new Set(urls).size).toBe(urls.length);
    expect(sitemap().find((entry) => entry.url === SITE.url)?.priority).toBe(1);
  });
});
