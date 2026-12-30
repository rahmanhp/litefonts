"use client";

import { usePathname } from "next/navigation";
import NextLink from "@/components/site/link";
import { SlidingMark } from "@/components/site/motion";
import { PlatformPicker } from "@/components/site/platform-picker";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { PLATFORMS, platformOf } from "@/lib/platforms";
import { setPlatform, usePlatform } from "@/lib/use-platform";

const TAB = "relative isolate flex h-9 items-center rounded-md px-3 text-small whitespace-nowrap transition-colors";

/**
 * The platforms under the title, as a segmented control: links on a setup page (each platform has its own URL), buttons on
 * a font page, whose code follows the pick. A phone has no room for them, so it shows the picker of the sidebar there.
 */
export function PlatformTabs() {
  const links = platformOf(usePathname()) !== null;
  const current = usePlatform();
  const Outer = links ? "nav" : "div";
  return (
    <>
      <PlatformPicker large className="md:hidden" />
      <Outer role={links ? undefined : "group"} aria-label={copy.docs.platforms} className="hidden overflow-x-auto md:block">
        <ul data-slide className="flex w-max gap-0.5 rounded-lg bg-muted p-1">
          {PLATFORMS.map(({ id, label }) => {
            const active = id === current;
            const className = cn(TAB, active ? "text-fg" : "text-fg-muted hover:text-fg");
            const content = (
              <>
                {active && <SlidingMark group="platform-tabs" className="bg-bg shadow-sm" />}
                {label}
              </>
            );
            return (
              <li key={id}>
                {links ? (
                  <NextLink href={`/setup/${id}`} aria-current={active ? "page" : undefined} className={className}>
                    {content}
                  </NextLink>
                ) : (
                  <button type="button" aria-pressed={active} onClick={() => setPlatform(id)} className={cn(className, "cursor-pointer")}>
                    {content}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </Outer>
    </>
  );
}
