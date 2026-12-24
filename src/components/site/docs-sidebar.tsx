"use client";

import { ChevronDownStrokeIcon, ChevronRightStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-react";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import type { SidebarGroup, SidebarItem } from "@/lib/nav";
import { ECOSYSTEM } from "./ecosystem";
import { Shortcut } from "./shortcut";

const t = copy.site.findPage;

/** Figma `Site / Sidebar Item`: 36px; Active is `primary-subtle` with `link` text. */
export function SidebarLink({ item, current, inset = true }: { item: SidebarItem; current: boolean; inset?: boolean }) {
  return (
    <NextLink
      href={item.href}
      aria-current={current ? "page" : undefined}
      className={cn(
        "flex min-h-9 items-center rounded-md py-2 pr-3 text-small text-fg-muted transition-colors hover:bg-muted hover:text-fg aria-[current=page]:bg-primary-subtle aria-[current=page]:text-link",
        inset ? "pl-5" : "pl-3",
      )}
    >
      {item.label}
    </NextLink>
  );
}

/**
 * Figma `Site / Sidebar Group`: a 36px toggle with a chevron (down when open), then its items. Only the section of the
 * current page and the Lite ecosystem start open; nothing is stored, so a reload goes back to that.
 */
export function SidebarSection({
  label,
  items,
  pathname,
  forceOpen = false,
  external = false,
}: {
  label: string;
  items: SidebarItem[];
  pathname: string;
  forceOpen?: boolean;
  /** Links that leave the site (the Lite ecosystem): new tab, announced to screen readers. */
  external?: boolean;
}) {
  const id = useId();
  const holdsCurrent = items.some((item) => item.href === pathname);
  const [open, setOpen] = useState(external || holdsCurrent);
  // A new page in another section opens that section (the sidebar stays mounted between docs pages).
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    if (holdsCurrent) setOpen(true);
  }
  const expanded = forceOpen || open;
  const Chevron = expanded ? ChevronDownStrokeIcon : ChevronRightStrokeIcon;
  return (
    <li>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={id}
        onClick={() => setOpen(!expanded)}
        className="flex min-h-9 w-full items-center gap-2 rounded-md py-2 pr-3 pl-3 text-left text-small font-medium text-fg transition-colors hover:bg-muted"
      >
        <span className="flex-1">{label}</span>
        <Chevron aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
      </button>
      <ul id={id} hidden={!expanded} className="mt-0.5 flex flex-col gap-0.5">
        {items.map((item) => (
          <li key={item.href}>
            {external ? (
              <a
                href={item.href}
                target="_blank"
                rel="noopener"
                className="flex min-h-9 items-center rounded-md py-2 pr-3 pl-5 text-small text-fg-muted transition-colors hover:bg-muted hover:text-fg"
              >
                {item.label}
                <span className="sr-only"> {copy.newTab}</span>
              </a>
            ) : (
              <SidebarLink item={item} current={item.href === pathname} />
            )}
          </li>
        ))}
      </ul>
    </li>
  );
}

/**
 * Figma `Site / Sidebar` of the Docs: "Find a page" (focus with /), then one collapsible group per section and the
 * Lite ecosystem last. Used inline above 1024px; up to 1024px the menu drawer has the same field and groups.
 */
export function DocsSidebar({ groups }: { groups: SidebarGroup[] }) {
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const q = query.trim().toLowerCase();
  const shown = q
    ? groups.map((group) => ({ ...group, items: group.items.filter((item) => item.label.toLowerCase().includes(q)) })).filter((group) => group.items.length > 0)
    : groups;
  const ecosystem = ECOSYSTEM.filter((item) => item.label.toLowerCase().includes(q));

  // "/" focuses the field when it is visible (never the copy in a closed drawer).
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (event.key !== "/" || target.closest("input, textarea, select, [contenteditable=true]")) return;
      if (!input.current || input.current.offsetParent === null) return;
      event.preventDefault();
      input.current.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <nav aria-label={copy.docs.nav} className="flex min-h-0 flex-1 flex-col">
      <div className="relative mx-5 mt-6 mb-3 shrink-0">
        <MagnifyingStrokeIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-muted" />
        <input
          ref={input}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t.placeholder}
          aria-label={t.label}
          aria-keyshortcuts="/"
          className="h-9 w-full rounded-md border border-line bg-bg pr-10 pl-9 text-small text-fg transition-colors placeholder:text-fg-muted hover:border-line-strong focus-visible:border-link focus-visible:ring-1 focus-visible:ring-link focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        <Shortcut keys="/" className="absolute top-1/2 right-2 -translate-y-1/2" />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-8">
        {shown.length === 0 && ecosystem.length === 0 ? (
          <p className="px-3 py-2 text-small text-fg-muted">{t.empty}</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {shown.map((group) => (
              <SidebarSection key={group.label} label={group.label} items={group.items} pathname={pathname} forceOpen={q.length > 0} />
            ))}
            {ecosystem.length > 0 ? (
              <SidebarSection label={copy.site.footer.columns.ecosystem} items={ecosystem} pathname={pathname} forceOpen={q.length > 0} external />
            ) : null}
          </ul>
        )}
      </div>
    </nav>
  );
}
