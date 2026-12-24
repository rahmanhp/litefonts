import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import { SITE } from "@/lib/site";

describe("robots", () => {
  it("blocks Vercel previews and allows production", () => {
    const before = process.env.VERCEL_ENV;
    try {
      process.env.VERCEL_ENV = "preview";
      expect(robots().rules).toEqual({ userAgent: "*", disallow: "/" });
      process.env.VERCEL_ENV = "production";
      expect(robots().sitemap).toBe(`${SITE.url}/sitemap.xml`);
    } finally {
      if (before === undefined) delete process.env.VERCEL_ENV;
      else process.env.VERCEL_ENV = before;
    }
  });
});

describe("site", () => {
  it("keeps the version in step with package.json", async () => {
    const pkg = await import("../../package.json");
    expect(SITE.version).toBe(pkg.version);
    expect(SITE.releaseDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
