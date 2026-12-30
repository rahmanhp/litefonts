"use client";

import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { isPlatform, PLATFORM_COOKIE, type PlatformId, platformOf } from "./platforms";

const CHANGE = "liteds:platform-change";
/** The pick when cookies are off, kept until the page is left. */
let memory: PlatformId = "web";

function read(): PlatformId {
  const saved = document.cookie.split("; ").find((one) => one.startsWith(`${PLATFORM_COOKIE}=`))?.split("=")[1];
  return isPlatform(saved) ? saved : memory;
}

function subscribe(onChange: () => void) {
  // Another tab, or a page the browser kept for Back, may have an older pick.
  const events = [CHANGE, "pageshow", "focus"];
  for (const name of events) window.addEventListener(name, onChange);
  return () => {
    for (const name of events) window.removeEventListener(name, onChange);
  };
}

/** Remembers a platform for the pages that are the same on all of them, and for `/setup`. */
export function setPlatform(platform: PlatformId) {
  if (platform === read()) return;
  memory = platform;
  document.cookie = `${PLATFORM_COOKIE}=${platform};path=/;max-age=31536000;samesite=lax`;
  window.dispatchEvent(new Event(CHANGE));
}

/** The platform of the page, or on a page without one the last platform someone looked at or picked. */
export function usePlatform(): PlatformId {
  const own = platformOf(usePathname());
  const last = useSyncExternalStore(subscribe, read, () => "web" as const);
  // Only a new page counts, so a pick is not undone while its page still loads.
  useEffect(() => {
    if (own) setPlatform(own);
  }, [own]);
  return own ?? last;
}
