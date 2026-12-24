import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FAMILIES, FAMILY_SLUGS, staticFiles } from "@/lib/fonts";
import { GENERATED_FOLDERS, androidName, collection, nativeFiles, withItalicAngle } from "../../scripts/build-native";

const files = nativeFiles();

describe("the native packages", () => {
  it("are up to date with fonts/ (npm run native:build)", () => {
    for (const [path, content] of files) expect(existsSync(path) && readFileSync(path).equals(content), path).toBe(true);
    for (const folder of GENERATED_FOLDERS) for (const file of readdirSync(folder)) expect(files.has(`${folder}/${file}`), `${folder}/${file}`).toBe(true);
  });

  it("name Android resources the way Android allows", () => {
    expect(androidName("LiteSans-ExtraLight")).toBe("lite_sans_extralight");
    expect(androidName("LiteMono-Italic")).toBe("lite_mono_italic");
    expect(androidName("LiteSerif-SemiBoldItalic")).toBe("lite_serif_semibold_italic");
  });

  it("keep every table of a font inside a collection", () => {
    const fonts = ["fonts/LiteMono[wght].ttf", "fonts/LiteMono-Italic[wght].ttf"].map((file) => readFileSync(file));
    const all = collection(fonts);
    fonts.forEach((font, index) => {
      const start = all.readUInt32BE(12 + index * 4);
      for (let table = 0; table < font.readUInt16BE(4); table++) {
        const entry = 12 + table * 16;
        const [offset, length] = [font.readUInt32BE(entry + 8), font.readUInt32BE(entry + 12)];
        const moved = all.readUInt32BE(start + entry + 8);
        expect(all.subarray(moved, moved + length).equals(font.subarray(offset, offset + length))).toBe(true);
      }
    });
  });

  it("change only the italic angle for Windows", () => {
    const font = readFileSync("fonts/LiteSerif-Italic[opsz,wght].ttf");
    const changed = withItalicAngle(font, -9);
    const different = [...font.keys()].filter((at) => font[at] !== changed[at]);
    expect(changed.length).toBe(font.length);
    // At most the checksum and the angle, four bytes each.
    expect(different.length).toBeGreaterThan(0);
    expect(different.length).toBeLessThanOrEqual(8);
  });

  it("list every weight for React Native, each with its file", () => {
    const folder = join(process.cwd(), "packages/fonts-react-native");
    const require = createRequire(join(folder, "index.js"));
    // Metro turns a font file into a number; here it becomes its path.
    require.extensions[".ttf"] = (module, file) => { module.exports = file; };
    const all = require("./index.js") as Record<string, Record<string, string>>;
    for (const slug of FAMILY_SLUGS) {
      const fonts = all[`lite${FAMILIES[slug].name.slice(5)}`]!;
      expect(Object.keys(fonts)).toEqual(staticFiles(FAMILIES[slug]));
      for (const [name, file] of Object.entries(fonts)) expect(file).toBe(join(folder, "fonts", `${name}.ttf`));
    }
  });

  it("have the version of the website", () => {
    const version = (file: string) => (JSON.parse(readFileSync(file, "utf-8")) as { version: string }).version;
    for (const name of ["fonts", "fonts-react-native"]) expect(version(`packages/${name}/package.json`)).toBe(version("package.json"));
  });
});
