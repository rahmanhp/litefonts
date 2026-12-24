import { describe, expect, it } from "vitest";
import { bumpVersion, determineBump, resolveNextVersion } from "../prebump.js";

describe("determineBump", () => {
  it("returns patch for fix commits", () => {
    expect(determineBump(["fix: correct tooltip positioning"])).toBe("patch");
  });

  it("returns minor for feat commits", () => {
    expect(determineBump(["feat: add keyboard shortcut help"])).toBe("minor");
  });

  it("returns major for feat! commits", () => {
    expect(determineBump(["feat!: replace logo manifest format"])).toBe("major");
  });

  it("returns major for fix! commits", () => {
    expect(determineBump(["fix!: change history API"])).toBe("major");
  });

  it("returns major for BREAKING CHANGE footer with valid header", () => {
    const message = "feat: redesign the logo browser\n\nBREAKING CHANGE: storage format changed";
    expect(determineBump([message])).toBe("major");
  });

  it("returns major for BREAKING CHANGE footer even without a conventional header", () => {
    const message = "update logo browser\n\nBREAKING CHANGE: manifest format changed";
    expect(determineBump([message])).toBe("major");
  });

  it("returns minor when mixing fix and feat", () => {
    expect(determineBump(["fix: fix tooltip", "feat: add history search"])).toBe("minor");
  });

  it("returns major when mixing fix and feat!", () => {
    expect(determineBump(["fix: fix tooltip", "feat!: redesign the logo browser"])).toBe("major");
  });

  it("returns patch when no commit matches a known type", () => {
    expect(determineBump(["chore: update dependencies"])).toBe("patch");
  });
});

describe("bumpVersion", () => {
  it("increments major and resets minor/patch", () => {
    expect(bumpVersion("0.2.1", "major")).toBe("1.0.0");
  });

  it("increments minor and resets patch", () => {
    expect(bumpVersion("0.2.1", "minor")).toBe("0.3.0");
  });

  it("increments patch only", () => {
    expect(bumpVersion("0.2.1", "patch")).toBe("0.2.2");
  });
});

describe("resolveNextVersion", () => {
  it("uses the commit-based bump when no override is given", () => {
    expect(resolveNextVersion("1.0.0", undefined, ["fix: correct tooltip"])).toBe("1.0.1");
    expect(resolveNextVersion("1.0.0", "", ["feat: add history search"])).toBe("1.1.0");
  });

  it("uses an explicit target version as-is", () => {
    expect(resolveNextVersion("1.0.0", "2.0.0", ["fix: small fix"])).toBe("2.0.0");
  });

  it("applies a bump level override regardless of commit types", () => {
    expect(resolveNextVersion("0.3.0", "major", ["fix: small fix"])).toBe("1.0.0");
    expect(resolveNextVersion("1.0.0", "Minor", ["feat!: breaking change"])).toBe("1.1.0");
  });

  it("rejects an invalid override", () => {
    expect(() => resolveNextVersion("1.0.0", "v2", [])).toThrow(/Invalid RELEASE_AS/);
  });
});
