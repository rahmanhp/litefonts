#!/usr/bin/env node
"use strict";

const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

function getLastTag() {
  try {
    return execSync("git describe --tags --abbrev=0", { stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  } catch {
    return null;
  }
}

function getCommitMessages(lastTag) {
  const range = lastTag ? `${lastTag}..HEAD` : "HEAD";
  const delimiter = "===COMMIT-END===";
  const output = execSync(`git log ${range} --pretty=%B${delimiter}`).toString();
  return output
    .split(delimiter)
    .map((message) => message.trim())
    .filter(Boolean);
}

const HEADER_PATTERN = /^(\w+)(\([^)]*\))?(!)?:\s/;

function determineBump(messages) {
  let hasBreaking = false;
  let hasFeature = false;
  let hasFix = false;

  messages.forEach((message) => {
    if (/BREAKING CHANGE:/.test(message)) hasBreaking = true;

    const header = message.split("\n")[0];
    const match = header.match(HEADER_PATTERN);
    if (!match) return;

    const [, type, , bang] = match;
    if (bang === "!") hasBreaking = true;
    if (type === "feat") hasFeature = true;
    if (type === "fix") hasFix = true;
  });

  if (hasBreaking) return "major";
  if (hasFeature) return "minor";
  if (hasFix) return "patch";
  return "patch";
}

function getCurrentVersion() {
  const pkgPath = path.join(__dirname, "..", "package.json");
  return JSON.parse(fs.readFileSync(pkgPath, "utf8")).version;
}

function bumpVersion(currentVersion, level) {
  const [major, minor, patch] = currentVersion.split(".").map(Number);
  if (level === "major") return `${major + 1}.0.0`;
  if (level === "minor") return `${major}.${minor + 1}.0`;
  return `${major}.${minor}.${patch + 1}`;
}

const BUMP_LEVELS = ["major", "minor", "patch"];
const VERSION_PATTERN = /^\d+\.\d+\.\d+$/;

// commit-and-tag-version always replaces --release-as with whatever this script prints,
// so an explicit target has to be applied here. RELEASE_AS accepts a full version
// ("1.2.0") or a bump level ("major" | "minor" | "patch").
function resolveNextVersion(currentVersion, releaseAs, messages) {
  if (releaseAs) {
    const target = releaseAs.trim().toLowerCase();
    if (VERSION_PATTERN.test(target)) return target;
    if (BUMP_LEVELS.includes(target)) return bumpVersion(currentVersion, target);
    throw new Error(`Invalid RELEASE_AS "${releaseAs}": use x.y.z or major | minor | patch`);
  }
  return bumpVersion(currentVersion, determineBump(messages));
}

if (require.main === module) {
  const lastTag = getLastTag();
  const messages = getCommitMessages(lastTag);
  process.stdout.write(resolveNextVersion(getCurrentVersion(), process.env.RELEASE_AS, messages));
}

module.exports = { determineBump, bumpVersion, resolveNextVersion };
