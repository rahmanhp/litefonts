"use client";

import { CancelStrokeIcon, HeartStrokeIcon, MagnifyingStrokeIcon, MenuStrokeIcon } from "@liteds/icons-react";
import { Button } from "@liteds/react/button";
import { IconButton } from "@liteds/react/icon-button";
import { NavDrawer, NavDrawerTrigger } from "@liteds/react/nav-drawer";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { en as copy } from "@/content/en";
import { focusFieldWithKeyboardOnly } from "@/lib/keyboard";
import type { SidebarGroup, SidebarItem } from "@/lib/nav";
import { SITE } from "@/lib/site";
import { SidebarLink, SidebarSection } from "./docs-sidebar";
import { ECOSYSTEM } from "./ecosystem";
import { sectionOf } from "./main-nav";

/**
 * Figma `Menu open` frames (up to 1024px): the header's menu button (a cross while open) opens a drawer with "Find a
 * page" (like the docs sidebar), the site's pages, the docs groups on docs pages (every docs page while finding) and the
 * Lite ecosystem; Download and Support sit at the bottom. Site search stays in the header.
 */
export function SiteMenu({ links, docs }: { links: SidebarItem[]; docs: SidebarGroup[] }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const pathname = usePathname();
  const section = sectionOf(pathname);
  const onDocs = section === "/docs";
  const q = query.trim().toLowerCase();
  const matches = (item: SidebarItem) => item.label.toLowerCase().includes(q);
  const shownLinks = links.filter(matches);
  const shownDocs = onDocs || q ? docs.map((group) => ({ ...group, items: group.items.filter(matches) })).filter((group) => group.items.length > 0) : [];
  const ecosystem = ECOSYSTEM.filter(matches);
  const nothing = shownLinks.length === 0 && shownDocs.length === 0 && ecosystem.length === 0;

  return (
    <NavDrawer
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery("");
      }}
      onOpenAutoFocus={focusFieldWithKeyboardOnly}
      title={copy.site.menu.title}
      className="flex flex-col"
      trigger={
        <NavDrawerTrigger asChild>
          <IconButton aria-label={open ? copy.site.menu.close : copy.site.menu.open} className="wide:hidden [&_svg]:size-5">
            {open ? <CancelStrokeIcon aria-hidden="true" /> : <MenuStrokeIcon aria-hidden="true" />}
          </IconButton>
        </NavDrawerTrigger>
      }
    >
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-4 pb-6">
        <div className="relative">
          <MagnifyingStrokeIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-muted" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={copy.site.findPage.placeholder}
            aria-label={copy.site.findPage.label}
            className="h-10 w-full rounded-lg border border-line bg-bg pr-3 pl-9 text-small text-fg transition-colors placeholder:text-fg-muted hover:border-line-strong focus-visible:border-link focus-visible:ring-1 focus-visible:ring-link focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
        </div>
        {nothing ? <p className="mt-4 px-3 py-2 text-small text-fg-muted">{copy.site.findPage.empty}</p> : null}
        {shownLinks.length > 0 ? (
          <nav aria-label={copy.site.mainNav} className="mt-4">
            <ul className="flex flex-col gap-0.5">
              {shownLinks.map((link) => (
                <li key={link.href}>
                  <SidebarLink item={link} current={link.href === "/" ? pathname === "/" : sectionOf(link.href) === section} inset={false} />
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
        {shownDocs.length > 0 ? (
          <div className="mt-4 border-t border-line pt-4">
            <ul aria-label={copy.docs.nav} className="flex flex-col gap-1">
              {shownDocs.map((group) => (
                <SidebarSection key={group.label} label={group.label} items={group.items} pathname={pathname} forceOpen={q.length > 0} />
              ))}
            </ul>
          </div>
        ) : null}
        {ecosystem.length > 0 ? (
          <ul className={cn("mt-4 flex flex-col gap-1", shownDocs.length > 0 && "border-t border-line pt-4")}>
            <SidebarSection label={copy.site.footer.columns.ecosystem} items={ecosystem} pathname={pathname} forceOpen={q.length > 0} external />
          </ul>
        ) : null}
      </div>
      <div className="flex shrink-0 flex-col gap-2 border-t border-line p-4">
        <Button asChild>
          <NextLink href="/download">{copy.site.download}</NextLink>
        </Button>
        <Button asChild variant="secondary">
          <a href={SITE.supportUrl} target="_blank" rel="noopener">
            <HeartStrokeIcon aria-hidden="true" />
            {copy.site.footer.support}
            <span className="sr-only"> {copy.newTab}</span>
          </a>
        </Button>
      </div>
    </NavDrawer>
  );
}
