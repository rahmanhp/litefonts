// Version bumps for `release` (commit-and-tag-version). Every published version moves together: the site
// (package.json, the lockfile, src/lib/site.ts with `releaseDate` set to today in Asia/Jakarta) and the npm
// packages. Gradle and MSBuild read the version from package.json. CHANGELOG.md is written by hand.
// No local tag: cloud sessions can't push tags, so the "Tag releases" workflow tags `chore(release): x.y.z` commits
// once `main` is pushed.
const updater = require.resolve("./scripts/version-file.js");

module.exports = {
  skip: {
    changelog: true,
    tag: true,
  },
  scripts: {
    prebump: "node scripts/prebump.js",
  },
  bumpFiles: [
    { filename: "package.json", type: "json" },
    { filename: "package-lock.json", type: "json" },
    { filename: "packages/fonts/package.json", type: "json" },
    { filename: "packages/fonts-react-native/package.json", type: "json" },
    { filename: "src/lib/site.ts", updater },
  ],
};
