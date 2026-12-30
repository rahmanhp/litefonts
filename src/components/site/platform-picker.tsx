"use client";

import { CaretUpDownStrokeIcon } from "@liteds/icons-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@liteds/react/select";
import { usePathname, useRouter } from "next/navigation";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { PLATFORMS, type PlatformId, platformOf } from "@/lib/platforms";
import { setPlatform, usePlatform } from "@/lib/use-platform";
import { PlatformIcon } from "./nav-icons";

/** Changes the platform. On a setup page it opens the same page of the other platform; anywhere else the page stays and follows the pick. */
export function PlatformPicker({ className, large }: { className?: string; large?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const platform = usePlatform();
  const pick = (value: string) => {
    if (platformOf(pathname)) router.push(`/setup/${value}`);
    else setPlatform(value as PlatformId);
  };
  return (
    <Select value={platform} onValueChange={pick}>
      {/* Two arrows stand in for the chevron of Select, as in Lite. */}
      <SelectTrigger size="lg" aria-label={copy.docs.platform} className={cn("text-small [&>svg:last-child]:hidden", className)}>
        <SelectValue />
        <CaretUpDownStrokeIcon aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
      </SelectTrigger>
      <SelectContent>
        {PLATFORMS.map(({ id, label }) => (
          <SelectItem key={id} value={id} className={cn("data-[state=checked]:text-link", large ? "h-11" : "h-9")}>
            <span className="flex items-center gap-3">
              <PlatformIcon platform={id} className="size-4 shrink-0" />
              {label}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
