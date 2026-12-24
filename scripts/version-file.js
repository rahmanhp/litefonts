// commit-and-tag-version updater for src/lib/site.ts: reads and writes `version`, and sets `releaseDate`
// to today's date in Asia/Jakarta (the release is pushed to main the same day; adjust it if not).
"use strict";

const VERSION = /version: "(\d+\.\d+\.\d+)"/;
const DATE = /releaseDate: "(\d{4}-\d{2}-\d{2})"/;

function today() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

module.exports.readVersion = (contents) => contents.match(VERSION)[1];
module.exports.writeVersion = (contents, version) =>
  contents.replace(VERSION, `version: "${version}"`).replace(DATE, `releaseDate: "${today()}"`);
