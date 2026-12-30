"use client";

import type { ComponentProps } from "react";
import { usePlatform } from "@/lib/use-platform";
import NextLink from "./link";

/** A link that leads to the setup page of the platform someone picked when it points at `/setup/web`. Any other link stays as it is. */
export function PlatformLink({ href, ...props }: Omit<ComponentProps<typeof NextLink>, "href"> & { href: string }) {
  const platform = usePlatform();
  return <NextLink href={href === "/setup/web" ? `/setup/${platform}` : href} {...props} />;
}
