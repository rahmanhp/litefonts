import { readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FAMILIES, FAMILY_SLUGS, staticFiles } from "@/lib/fonts";

describe("static files", () => {
  const expected = FAMILY_SLUGS.flatMap((slug) => staticFiles(FAMILIES[slug])).sort();

  it("names every weight and italic", () => {
    expect(expected).toHaveLength(42);
    expect(expected).toContain("LiteSans-Italic");
    expect(expected).toContain("LiteMono-SemiBoldItalic");
    expect(expected).toContain("LiteSerif-Italic");
  });

  it.each(["ttf", "otf", "woff2"])("has all of them as %s", (type) => {
    const files = readdirSync(join(process.cwd(), "fonts/static", type)).map((file) => file.replace(`.${type}`, ""));
    expect(files.sort()).toEqual(expected);
  });
});
