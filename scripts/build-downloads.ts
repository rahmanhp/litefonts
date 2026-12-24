/** fonts/*.ttf → public/downloads: one ZIP per family and one with all three, each with the license. */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { type Zippable, zipSync } from "fflate";
import { zipName } from "../src/lib/downloads";
import { FAMILIES, FAMILY_SLUGS } from "../src/lib/fonts";

const root = join(import.meta.dirname, "..");
const out = join(root, "public/downloads");
// A fixed date keeps the ZIPs identical when the fonts are.
const mtime = new Date("2026-01-01T00:00:00Z");
const license: Zippable = { "OFL.txt": readFileSync(join(root, "OFL.txt")) };
const fonts = readdirSync(join(root, "fonts")).filter((file) => file.endsWith(".ttf"));

mkdirSync(out, { recursive: true });
const all: Zippable = { ...license };
for (const slug of FAMILY_SLUGS) {
  const prefix = FAMILIES[slug].name.replace(" ", "");
  const files = Object.fromEntries(fonts.filter((file) => file.startsWith(prefix)).map((file) => [file, readFileSync(join(root, "fonts", file))]));
  if (Object.keys(files).length !== FAMILIES[slug].styles.length) throw new Error(`${prefix}: expected ${FAMILIES[slug].styles.length} TTF files`);
  Object.assign(all, files);
  writeFileSync(join(out, zipName(slug)), zipSync({ ...license, ...files }, { mtime }));
}
writeFileSync(join(out, zipName()), zipSync(all, { mtime }));
console.log(`Made ${FAMILY_SLUGS.length + 1} ZIPs in public/downloads`);
