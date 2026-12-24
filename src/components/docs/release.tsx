import { Badge } from "@liteds/react/badge";
import type { ReactNode } from "react";
import { en as copy } from "@/content/en";
import { formatReleaseDate } from "@/lib/release";

/** Figma Changelog release: the date (and "Latest") in a side column, the grouped changes beside it. */
export function Release({ date, latest = false, children }: { date: string; latest?: boolean; children: ReactNode }) {
  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
      <div className="flex flex-row items-center gap-3 sm:flex-col sm:items-start sm:gap-2">
        <time dateTime={date} className="text-body text-fg-muted">
          {formatReleaseDate(date)}
        </time>
        {latest && (
          <Badge variant="default" size="sm">
            {copy.changelog.latest}
          </Badge>
        )}
      </div>
      <div className="[&>h3:first-child]:mt-0 [&>h3]:text-body [&>h3]:font-semibold">{children}</div>
    </div>
  );
}
