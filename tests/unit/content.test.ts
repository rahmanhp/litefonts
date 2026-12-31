import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CONTENT } from "@/content";
import { FAMILY_SLUGS } from "@/lib/fonts";
import { PLATFORMS } from "@/lib/platforms";
import { OWN_DOCS, PAGE_ENTRIES, SETUP_ENTRIES, SIDEBAR, getDocEntry, getPager, hrefOf } from "@/lib/nav";

/** Pages written in TSX rather than MDX (their own route file). */
const TSX_PAGES = new Set(["pages/download"]);
const root = path.join(process.cwd(), "src/content");
const onDisk = ["docs", "setup", "pages"].flatMap((dir) =>
  fs
    .readdirSync(path.join(root, dir))
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => `${dir}/${file.replace(/\.mdx$/, "")}`),
);

const PAGES = [...OWN_DOCS, ...SETUP_ENTRIES, ...PAGE_ENTRIES];

describe("content and nav", () => {
  it("has an MDX file in CONTENT for every ready page", () => {
    for (const entry of PAGES) {
      if (TSX_PAGES.has(entry.file)) continue;
      expect(CONTENT, entry.file).toHaveProperty([entry.file]);
      expect(onDisk, entry.file).toContain(entry.file);
    }
  });

  it("lists every MDX file on disk in CONTENT, and nothing else", () => {
    expect(Object.keys(CONTENT).sort()).toEqual([...onDisk].sort());
  });

  it("gives every ready page a unique URL", () => {
    const hrefs = PAGES.map((entry) => entry.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });

  it("links only ready pages from the sidebar and the pager", () => {
    const ready = new Set([...PAGES.map((entry) => entry.href), ...FAMILY_SLUGS.map((slug) => `/${slug}`)]);
    for (const group of SIDEBAR) for (const item of [group, ...group.items]) expect(ready, item.href).toContain(item.href);
    for (const entry of PAGES) {
      const { prev, next } = getPager(entry.href);
      for (const link of [prev, next]) if (link) expect(ready, link.href).toContain(link.href);
    }
  });

  it("has a page for every section, and a section for every page but setup", () => {
    for (const group of SIDEBAR) expect(getDocEntry(group.slug === "start" ? "get-started" : group.slug)?.href, group.label).toBe(group.href);
    for (const entry of PAGES) if (entry.kind !== "setup") expect(entry.group, entry.href).not.toBeNull();
  });

  it("links from the text only to pages that exist", () => {
    const pages = new Set(["/", ...PAGES.map((entry) => entry.href), ...FAMILY_SLUGS.map((slug) => `/${slug}`)]);
    for (const file of onDisk) {
      const text = fs.readFileSync(`src/content/${file}.mdx`, "utf8");
      for (const [, href] of text.matchAll(/\]\((\/[^)#]*)/g)) expect(pages, `${file}: ${href}`).toContain(href);
      for (const [, slug] of text.matchAll(/ to="([^"]+)"/g)) expect(hrefOf(slug!), `${file}: ${slug}`).not.toBeNull();
    }
  });

  it("has a setup page for every platform", () => {
    expect(SETUP_ENTRIES.map((entry) => entry.page.slug)).toEqual(PLATFORMS.map(({ id }) => id));
  });

  it("goes from the fonts to setup and on to the docs with Previous and Next, on every platform", () => {
    expect(getPager("/serif").next?.href).toBe("/setup/web");
    for (const entry of SETUP_ENTRIES) {
      const { prev, next } = getPager(entry.href);
      expect([prev?.href, next?.href]).toEqual(["/serif", "/typography"]);
    }
  });
});
