#!/usr/bin/env node
// Prints the notes of one release, as the site's changelog shows them, for its GitHub Release.
// Usage: node scripts/release-notes.js <x.y.z> [--date]
// The same file lives in rahmanhp/lite, rahmanhp/liteicons and rahmanhp/litefonts. It reads the site's changelog
// page (src/content/pages/changelog.mdx) when there is one, else CHANGELOG.md, which Lite's site reads directly.
const fs = require("node:fs");
const path = require("node:path");

const [version, flag] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+$/.test(version ?? "")) {
  console.error("Usage: node scripts/release-notes.js <x.y.z> [--date]");
  process.exit(1);
}

const root = path.join(__dirname, "..");
const file = ["src/content/pages/changelog.mdx", "CHANGELOG.md"]
  .map((name) => path.join(root, name))
  .find((name) => fs.existsSync(name));
const lines = fs.readFileSync(file, "utf-8").split("\n");

// `## 0.0.1` (site changelog page) or `## [0.0.1](…) (2026-12-19)` / `## [0.0.1] — 2026-12-19` (CHANGELOG.md).
const escaped = version.replace(/\./g, "\\.");
const heading = new RegExp(`^## \\[?${escaped}(\\]|\\s|$)`);
const start = lines.findIndex((line) => heading.test(line));
if (start === -1) {
  console.error(`No ${version} in ${path.relative(root, file)}`);
  process.exit(1);
}
const next = lines.findIndex((line, i) => i > start && line.startsWith("## "));
const section = lines.slice(start + 1, next === -1 ? undefined : next);

if (flag === "--date") {
  const text = [lines[start], ...section].join("\n");
  const date = text.match(/date="(\d{4}-\d{2}-\d{2})"/)?.[1] ?? text.match(/\d{4}-\d{2}-\d{2}/)?.[0];
  if (!date) {
    console.error(`No date for ${version}`);
    process.exit(1);
  }
  console.log(date);
} else {
  const notes = section
    .filter((line) => !/^\s*<\/?Release\b/.test(line))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  console.log(notes);
}
