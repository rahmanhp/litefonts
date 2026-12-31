"use client";

import { usePathname } from "next/navigation";
import { en as copy } from "@/content/en";
import { HEADER_SECTIONS, inSection } from "@/lib/nav";
import NextLink from "./link";

/** The section links of the header on every page, above 1024px (below that they are in the drawer). The section of the page is marked. */
export function SiteNav() {
  const pathname = usePathname();
  return (
    <nav aria-label={copy.site.mainNav} className="hidden wide:block">
      <ul className="flex items-center gap-5 whitespace-nowrap xl:gap-7">
        {HEADER_SECTIONS.map((section) => (
          <li key={section.slug}>
            <NextLink
              href={section.href}
              aria-current={inSection(section, pathname) ? "true" : undefined}
              className="rounded-sm text-small font-medium text-fg-muted transition-colors hover:text-fg aria-[current=true]:text-fg"
            >
              {section.label}
            </NextLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
