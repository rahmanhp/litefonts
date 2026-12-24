import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CONTENT } from "@/content";
import { OWN_DOCS, PAGE_ENTRIES, getPager, getSidebar } from "@/lib/nav";

/** Pages written in TSX rather than MDX (their own route file). */
const TSX_PAGES = new Set(["pages/download"]);
const root = path.join(process.cwd(), "src/content");
const onDisk = ["docs", "pages"].flatMap((dir) =>
  fs
    .readdirSync(path.join(root, dir))
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => `${dir}/${file.replace(/\.mdx$/, "")}`),
);

describe("content and nav", () => {
  it("has an MDX file in CONTENT for every ready page", () => {
    for (const entry of [...OWN_DOCS, ...PAGE_ENTRIES]) {
      if (TSX_PAGES.has(entry.file)) continue;
      expect(CONTENT, entry.file).toHaveProperty([entry.file]);
      expect(onDisk, entry.file).toContain(entry.file);
    }
  });

  it("lists every MDX file on disk in CONTENT, and nothing else", () => {
    expect(Object.keys(CONTENT).sort()).toEqual([...onDisk].sort());
  });

  it("gives every ready page a unique URL", () => {
    const hrefs = [...OWN_DOCS, ...PAGE_ENTRIES].map((entry) => entry.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });

  it("links only ready pages from the sidebar and the pager", () => {
    const ready = new Set([...OWN_DOCS, ...PAGE_ENTRIES].map((entry) => entry.href));
    for (const group of getSidebar()) for (const item of group.items) expect(ready, item.href).toContain(item.href);
    for (const entry of [...OWN_DOCS, ...PAGE_ENTRIES]) {
      const { prev, next } = getPager(entry);
      for (const link of [prev, next]) if (link) expect(ready, link.href).toContain(link.href);
    }
  });
});
