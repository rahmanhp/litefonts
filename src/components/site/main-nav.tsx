"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

export type MainNavLink = { label: string; href: string };

/** The section a path belongs to: `/icons/heart` → `/icons`, `/docs/react` → `/docs`. */
export function sectionOf(pathname: string) {
  return `/${pathname.split("/")[1] ?? ""}`;
}

/**
 * Figma `Site / Header` nav (above 1024px, and in the menu below it): the current section is `fg` Semibold, the others
 * `fg-muted` Regular.
 */
export function MainNav({ links, label, vertical = false }: { links: MainNavLink[]; label: string; vertical?: boolean }) {
  const section = sectionOf(usePathname());
  return (
    <nav aria-label={label} className={vertical ? undefined : "hidden wide:block"}>
      <ul className={cn("flex", vertical ? "flex-col gap-0.5" : "items-center gap-7")}>
        {links.map((link) => {
          const current = sectionOf(link.href) === section;
          return (
            <li key={link.href}>
              <NextLink
                href={link.href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "rounded-sm text-small text-fg-muted transition-colors hover:text-fg aria-[current=page]:font-semibold aria-[current=page]:text-fg",
                  vertical && "flex min-h-11 items-center rounded-md px-3 text-body hover:bg-muted",
                )}
              >
                {link.label}
              </NextLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
