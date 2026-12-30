"use client";

import type { ReactNode } from "react";
import type { PlatformId } from "@/lib/platforms";
import { usePlatform } from "@/lib/use-platform";

/** What differs by platform on a page that is the same for all of them. It shows the version of the picked platform. */
export function ByPlatform({ children }: { children: Record<PlatformId, ReactNode> }) {
  return children[usePlatform()];
}
