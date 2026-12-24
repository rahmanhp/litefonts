/** fonts/ → public/downloads: one ZIP per family and one with all three, each with every format and the license. */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { type Zippable, zipSync } from "fflate";
import { en as copy } from "../src/content/en";
import { zipName } from "../src/lib/downloads";
import { FAMILIES, FAMILY_SLUGS, staticFiles } from "../src/lib/fonts";

const root = join(import.meta.dirname, "..");
const out = join(root, "public/downloads");
// A fixed date keeps the ZIPs identical when the fonts are.
const mtime = new Date("2026-01-01T00:00:00Z");
const read = (...path: string[]) => readFileSync(join(root, ...path));

const { title, text, folders } = copy.download.contents;
const readme = [title, text, ...folders.map((folder) => `${folder.name}\n${folder.text}`)].join("\r\n\r\n").replace(/([^\r])\n/g, "$1\r\n");
const notes: Zippable = { "OFL.txt": read("OFL.txt"), "README.txt": new TextEncoder().encode(`${readme}\r\n`) };
const variable = readdirSync(join(root, "fonts")).filter((file) => /\.(ttf|woff2)$/.test(file));

mkdirSync(out, { recursive: true });
const all: Zippable = { ...notes };
for (const slug of FAMILY_SLUGS) {
  const family = FAMILIES[slug];
  const files: Zippable = {};
  for (const file of variable.filter((name) => name.startsWith(family.name.replace(" ", "")))) files[`Variable/${file}`] = read("fonts", file);
  if (Object.keys(files).length !== family.styles.length * 2) throw new Error(`${family.name}: expected a variable TTF and WOFF2 per style`);
  for (const type of ["ttf", "otf", "woff2"]) {
    // Reading a missing file throws, so a ZIP is never short of a weight.
    for (const name of staticFiles(family)) files[`${type.toUpperCase()}/${name}.${type}`] = read("fonts/static", type, `${name}.${type}`);
  }
  for (const [path, data] of Object.entries(files)) all[`${family.name}/${path}`] = data;
  writeFileSync(join(out, zipName(slug)), zipSync({ ...notes, ...files }, { mtime }));
}
writeFileSync(join(out, zipName()), zipSync(all, { mtime }));
console.log(`Made ${FAMILY_SLUGS.length + 1} ZIPs in public/downloads`);
