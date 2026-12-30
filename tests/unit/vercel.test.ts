import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { PLATFORM_COOKIE, PLATFORMS } from "@/lib/platforms";

const config = JSON.parse(fs.readFileSync("vercel.json", "utf8"));
type Redirect = { source: string; destination: string; has?: { key: string; value: string }[] };

/** Vercel skips a build when the command ends with 0. */
function builds(env: string, branch: string, message: string) {
  try {
    execFileSync("sh", ["-c", config.ignoreCommand], { env: { ...process.env, VERCEL_ENV: env, VERCEL_GIT_COMMIT_REF: branch, VERCEL_GIT_COMMIT_MESSAGE: message } });
    return false;
  } catch {
    return true;
  }
}

describe("vercel.json", () => {
  it("builds production, staging and the commits of dev that ask for a preview", () => {
    expect(builds("production", "main", "chore(release): 0.0.2")).toBe(true);
    expect(builds("preview", "staging", "Merge dev")).toBe(true);
    expect(builds("preview", "dev", "fix: something")).toBe(false);
    expect(builds("preview", "dev", "fix: something [preview]")).toBe(true);
  });

  it("opens /setup on the platform in the cookie, for every platform", () => {
    const [byCookie, fallback] = config.redirects.filter((one: Redirect) => one.source === "/setup");
    expect(byCookie.has[0].key).toBe(PLATFORM_COOKIE);
    expect(byCookie.has[0].value).toBe(`(?<platform>${PLATFORMS.map(({ id }) => id).join("|")})`);
    expect(fallback.destination).toBe("/setup/web");
  });
});
