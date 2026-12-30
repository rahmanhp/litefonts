import { describe, expect, it } from "vitest";
import { FAMILIES, FAMILY_SLUGS, staticFiles } from "@/lib/fonts";
import { installSnippet, previewSnippet, promptFor, usageSnippet } from "@/lib/font-code";
import { PLATFORMS } from "@/lib/platforms";
import { SITE } from "@/lib/site";

describe("code of the font pages", () => {
  it.each(FAMILY_SLUGS)("names only styles of Lite %s that the React Native package has", (slug) => {
    const files = staticFiles(FAMILIES[slug]);
    const names = [previewSnippet(slug), usageSnippet(slug)].flatMap((all) => [...all["react-native"].code.matchAll(/fontFamily: "([^"]+)"/g)].map(([, name]) => name));
    expect(names.length).toBeGreaterThan(2);
    for (const name of names) expect(files).toContain(name);
  });

  it("installs the released version", () => {
    for (const id of ["apple", "android"] as const) expect(installSnippet[id].code).toContain(SITE.version);
  });

  it("writes a prompt for every font and platform, with the setup page and the code", () => {
    for (const slug of FAMILY_SLUGS) {
      for (const { id } of PLATFORMS) {
        const prompt = promptFor(slug, id);
        expect(prompt).toContain(`${SITE.url}/setup/${id}`);
        expect(prompt).toContain(usageSnippet(slug)[id].code);
        expect(prompt).not.toMatch(/undefined|%VERSION%/);
        // It has to fit in the link of "Open in".
        expect(encodeURIComponent(prompt).length).toBeLessThan(3000);
      }
    }
  });
});
