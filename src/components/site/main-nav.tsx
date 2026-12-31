"use client";

import NextLink from "@/components/site/link";
import { usePathname } from "next/navigation";
import { GET_STARTED, OWN_DOCS } from "@/lib/nav";

export type MainNavLink = { label: string; href: string };

/** The link of the header a path belongs to. The docs and the setup pages are part of Get Started. */
export function sectionOf(pathname: string) {
  const section = `/${pathname.split("/")[1] ?? ""}`;
  return section === "/setup" || OWN_DOCS.some((entry) => entry.href === section) ? GET_STARTED.href : section;
}

/**
 * Figma `Site / Header` nav (above 1024px): the current section is `fg` Semibold, the others
 * `fg-muted` Regular.
 */
export function MainNav({ links, label }: { links: MainNavLink[]; label: string }) {
  const section = sectionOf(usePathname());
  return (
    <nav aria-label={label} className="hidden wide:block">
      <ul className="flex items-center gap-4 whitespace-nowrap xl:gap-7">
        {links.map((link) => {
          const current = sectionOf(link.href) === section;
          return (
            <li key={link.href}>
              <NextLink
                href={link.href}
                aria-current={current ? "page" : undefined}
                className="rounded-sm text-small text-fg-muted transition-colors hover:text-fg aria-[current=page]:font-semibold aria-[current=page]:text-fg"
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
