"use client";

import { usePathname } from "next/navigation";
import NextLink from "@/components/site/link";

export type MainNavLink = { label: string; href: string };

/** The links in the header (above 1024px), only on Home as in Lite: every other page has the sidebar with all of them. */
export function MainNav({ links, label }: { links: MainNavLink[]; label: string }) {
  if (usePathname() !== "/") return null;
  return (
    <nav aria-label={label} className="hidden wide:block">
      <ul className="flex items-center gap-4 whitespace-nowrap xl:gap-7">
        {links.map((link) => (
          <li key={link.href}>
            <NextLink href={link.href} className="rounded-sm text-small font-medium text-fg-muted transition-colors hover:text-fg">
              {link.label}
            </NextLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
