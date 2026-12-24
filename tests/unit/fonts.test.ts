import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { CHARACTER_GROUPS, type CharacterGroup, FAMILIES, FAMILY_SLUGS, charactersOf } from "@/lib/fonts";
import { getFace, getNames, readableName } from "@/lib/glyphs";

vi.mock("server-only", () => ({}));

const pkg = path.join(process.cwd(), "packages/fonts");
const read = (file: string) => fs.readFileSync(path.join(pkg, file), "utf-8");

describe("the package", () => {
  it("has a file for every rule and a rule for every file", () => {
    const used = FAMILY_SLUGS.flatMap((slug) => [...read(`${slug}.css`).matchAll(/url\("\.\/files\/([^"]+)"\)/g)].map((match) => match[1]!));
    expect(used.sort()).toEqual(fs.readdirSync(path.join(pkg, "files")).sort());
  });

  it("covers every character once per style in its unicode ranges", () => {
    for (const slug of FAMILY_SLUGS) {
      for (const style of FAMILIES[slug].styles) {
        const seen = new Set<number>();
        for (const rule of read(`${slug}.css`).split("@font-face").slice(1)) {
          if (!rule.includes(`font-style: ${style};`)) continue;
          for (const range of rule.match(/unicode-range: ([^;]+);/)![1]!.split(",")) {
            const [from, to = from] = range.trim().slice(2).split("-");
            for (let code = parseInt(from!, 16); code <= parseInt(to!, 16); code++) {
              expect(seen.has(code), `${slug} ${style} U+${code.toString(16)}`).toBe(false);
              seen.add(code);
            }
          }
        }
        for (const char of getFace(slug, style).chars) expect(seen.has(char.codePointAt(0)!), `${slug} ${style} ${char}`).toBe(true);
      }
    }
  });

  it("imports every family from index.css and ships the font license", () => {
    for (const slug of FAMILY_SLUGS) expect(read("index.css")).toContain(`@import "./${slug}.css";`);
    expect(read("LICENSE")).toBe(fs.readFileSync("OFL.txt", "utf-8"));
  });
});

describe("the character viewer's data", () => {
  it("has characters in every group of every family, each with a name", () => {
    for (const slug of FAMILY_SLUGS) {
      for (const style of FAMILIES[slug].styles) {
        const face = getFace(slug, style);
        for (const group of Object.keys(CHARACTER_GROUPS) as CharacterGroup[]) expect(charactersOf(face, group).length, `${slug} ${style} ${group}`).toBeGreaterThan(0);
        expect(Object.values(getNames(face.chars)).filter((name) => !name)).toEqual([]);
      }
    }
  });
});

describe("readableName", () => {
  it("keeps the case of a Latin capital and lowercases the rest", () => {
    expect(readableName("LATIN CAPITAL LETTER R")).toBe("latin capital letter R");
    expect(readableName("LATIN CAPITAL LETTER A WITH ACUTE")).toBe("latin capital letter A with acute");
    expect(readableName("LATIN CAPITAL LETTER THORN")).toBe("latin capital letter thorn");
    expect(readableName("LATIN SMALL LETTER A")).toBe("latin small letter a");
  });
});
