/** "2026-12-01" → "1 Dec 2026", in UTC so the build machine's time zone never shifts the day. */
export function formatReleaseDate(isoDate: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${isoDate}T00:00:00Z`));
}

/** "today", "yesterday", "2 weeks ago"… from a YYYY-MM-DD release date, in whole days (same rule as Lite). */
export function relativeDays(isoDate: string, now: Date = new Date()) {
  const released = Date.parse(`${isoDate}T00:00:00Z`);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.max(0, Math.round((today - released) / 86_400_000));
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  if (days < 7) return rtf.format(-days, "day");
  if (days < 30) return rtf.format(-Math.floor(days / 7), "week");
  if (days < 365) return rtf.format(-Math.floor(days / 30), "month");
  return rtf.format(-Math.floor(days / 365), "year");
}
