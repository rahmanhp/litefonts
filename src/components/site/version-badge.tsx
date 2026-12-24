"use client";

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@liteds/react/tooltip";
import { useRef, useState, useSyncExternalStore } from "react";
import { en as copy } from "@/content/en";
import { relativeDays } from "@/lib/release";

const noopSubscribe = () => () => {};

/**
 * Figma `Site / Header` › `Version`: the version chip next to the logo, as on the Lite site. Hover, focus or a tap (touch
 * screens have no hover) shows the date of the latest release; "… ago" is worked out on the client only, so hydration
 * matches the static HTML.
 */
export function VersionBadge({ version, updated, isoDate }: { version: string; updated: string; isoDate: string }) {
  const [open, setOpen] = useState(false);
  const wasOpen = useRef(false);
  const ago = useSyncExternalStore(
    noopSubscribe,
    () => relativeDays(isoDate),
    () => null,
  );

  return (
    <TooltipProvider>
      <Tooltip open={open} onOpenChange={setOpen}>
        <TooltipTrigger
          asChild
          onPointerDown={() => {
            wasOpen.current = open;
          }}
          onClick={() => setOpen(!wasOpen.current)}
        >
          <button type="button" className="shrink-0 cursor-default rounded-full bg-muted px-2 py-0.5 text-caption font-medium text-fg-muted hover:text-fg">
            <span className="sr-only">{copy.site.version} </span>v{version}
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom">{copy.site.lastUpdated(updated, ago)}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
