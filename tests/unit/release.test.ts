import { describe, expect, it } from "vitest";
import { formatReleaseDate, relativeDays } from "@/lib/release";

describe("release date", () => {
  it("formats the date in English, in UTC", () => {
    expect(formatReleaseDate("2026-11-30")).toBe("30 Nov 2026");
    expect(formatReleaseDate("2026-12-01")).toBe("1 Dec 2026");
  });
});

describe("relative release date", () => {
  const now = new Date(2026, 11, 17);
  it("counts whole days, then weeks, months and years", () => {
    expect(relativeDays("2026-12-17", now)).toBe("today");
    expect(relativeDays("2026-12-16", now)).toBe("yesterday");
    expect(relativeDays("2026-12-03", now)).toBe("2 weeks ago");
    expect(relativeDays("2026-10-01", now)).toBe("2 months ago");
    expect(relativeDays("2025-12-01", now)).toBe("last year");
  });
  it("never shows a date in the future", () => {
    expect(relativeDays("2026-12-20", now)).toBe("today");
  });
});
