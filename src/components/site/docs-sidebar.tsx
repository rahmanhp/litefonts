"use client";

import { ChevronDownStrokeIcon, ChevronRightStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-react";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { SIDEBAR, type SidebarGroup, type SidebarItem, inSection } from "@/lib/nav";
import { usePlatform } from "@/lib/use-platform";
import { ECOSYSTEM } from "./ecosystem";
import NextLink from "./link";
import { Collapse } from "./motion";
import { NavIcon } from "./nav-icons";
import { PlatformPicker } from "./platform-picker";
import { Shortcut } from "./shortcut";

const t = copy.site.findPage;
const SETUP = "setup";
/** The section of the picked platform sits under the fonts. */
const PLATFORM_AT = SIDEBAR.findIndex((group) => group.slug === "typography");

const ROW = "flex min-h-9 items-center gap-3 rounded-md py-2 text-small transition-colors hover:bg-muted";
const CURRENT = "aria-[current=page]:bg-primary-subtle aria-[current=page]:text-link";
const SECTION = cn(ROW, "pl-3 font-medium text-fg");
const ITEM = cn(ROW, "pr-3 pl-10 text-fg-muted hover:text-fg");

/**
 * A section with its icon. The name opens its page and the arrow shows what is inside; a section that is only a page, such
 * as Support, has no arrow. The Lite ecosystem has no page here, so its whole row opens the list.
 */
function Section({ slug, label, href, startsOpen, holdsCurrent = false, forceOpen, children }: { slug: string; label: string; href?: string; startsOpen?: boolean; holdsCurrent?: boolean; forceOpen: boolean; children: ReactNode }) {
  const id = useId();
  const pathname = usePathname();
  const [open, setOpen] = useState(startsOpen || holdsCurrent);
  const [moves, setMoves] = useState(false);
  // A new page in another section opens that section (the sidebar stays mounted between pages).
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setMoves(false);
    if (holdsCurrent) setOpen(true);
  }
  const expanded = forceOpen || open;
  const Chevron = expanded ? ChevronDownStrokeIcon : ChevronRightStrokeIcon;
  const active = href === pathname;
  const toggle = {
    type: "button",
    "aria-expanded": expanded,
    "aria-controls": id,
    onClick: () => {
      setMoves(true);
      setOpen(!expanded);
    },
  } as const;
  const name = (
    <>
      <NavIcon slug={slug} className="size-4 shrink-0" />
      <span className="flex-1">{label}</span>
    </>
  );
  return (
    <li>
      {href ? (
        // The 2px between the name and the arrow show that they are two buttons, each with its own hover.
        <div className="flex items-stretch gap-0.5">
          <NextLink href={href} aria-current={active ? "page" : undefined} className={cn(SECTION, "min-w-0 flex-1 rounded-r-none pr-2", CURRENT)}>
            {name}
          </NextLink>
          <button
            {...toggle}
            aria-label={t.show(label)}
            className={cn("inline-flex w-9 shrink-0 cursor-pointer items-center justify-center rounded-r-md transition-colors", active ? "bg-primary-subtle text-link hover:text-fg" : "text-fg-muted hover:bg-muted hover:text-fg")}
          >
            <Chevron aria-hidden="true" className="size-4" />
          </button>
        </div>
      ) : (
        <button {...toggle} className={cn(SECTION, "w-full cursor-pointer pr-2.5 text-left")}>
          {name}
          <Chevron aria-hidden="true" className="size-4 shrink-0 text-fg-muted" />
        </button>
      )}
      <Collapse id={id} open={expanded} moves={moves && !forceOpen}>
        <ul className="mt-0.5 flex flex-col gap-0.5">{children}</ul>
      </Collapse>
    </li>
  );
}

/**
 * The sidebar of every page but Home: "Find a page" (focus with /), then the sections with their pages, then the Lite
 * ecosystem. What differs by platform (Setup) is one part between two lines, under the platform picker. The section of
 * the current page and the fonts start open. Used inline above 1024px and in the menu drawer up to 1024px.
 */
export function DocsSidebar({ className }: { className?: string }) {
  const pathname = usePathname();
  const platform = usePlatform();
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const q = query.trim().toLowerCase();
  const matches = (item: { label: string }) => item.label.toLowerCase().includes(q);
  // A section whose own name matches shows all its pages.
  const search = (groups: SidebarGroup[]) =>
    q ? groups.map((group) => (matches(group) ? group : { ...group, items: group.items.filter(matches) })).filter((group) => matches(group) || group.items.length > 0) : groups;
  const before = search(SIDEBAR.slice(0, PLATFORM_AT));
  const after = search(SIDEBAR.slice(PLATFORM_AT));
  const setup: SidebarItem = { label: copy.docs.setup, href: `/setup/${platform}` };
  const showSetup = matches(setup);
  const ecosystemLabel = copy.site.footer.columns.ecosystem;
  const ecosystem = matches({ label: ecosystemLabel }) ? ECOSYSTEM : ECOSYSTEM.filter(matches);
  const empty = before.length + after.length + ecosystem.length === 0 && !showSetup;

  const section = (group: SidebarGroup) => group.items.length === 0 ? (
    <li key={group.slug}>
      <NextLink href={group.href} aria-current={group.href === pathname ? "page" : undefined} className={cn(SECTION, "pr-3", CURRENT)}>
        <NavIcon slug={group.slug} className="size-4 shrink-0" />
        {group.label}
      </NextLink>
    </li>
  ) : (
    <Section key={group.slug} slug={group.slug} label={group.label} href={group.href} startsOpen={group.open} holdsCurrent={inSection(group, pathname)} forceOpen={q.length > 0}>
      {group.items.map((item) => (
        <li key={item.href}>
          <NextLink href={item.href} aria-current={item.href === pathname ? "page" : undefined} className={cn(ITEM, CURRENT)}>
            {item.label}
          </NextLink>
        </li>
      ))}
    </Section>
  );

  // The current page can be below the fold on a short screen. Only the list scrolls, never the page.
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = list.current;
    const current = box?.querySelector<HTMLElement>("[aria-current=page]");
    if (!box || !current) return;
    const [outer, own] = [box.getBoundingClientRect(), current.getBoundingClientRect()];
    if (own.top < outer.top || own.bottom > outer.bottom) box.scrollTop += own.top - outer.top - outer.height / 3;
  }, [pathname]);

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
    <nav aria-label={copy.docs.nav} className={cn("flex min-h-0 flex-1 flex-col", className)}>
      {/* The search stays put; only the list below it scrolls. */}
      <div className="relative mx-5 mt-6 shrink-0 md:mx-8">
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
      <div ref={list} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-3 pb-8 md:px-8">
        {empty ? (
          <p className="px-3 py-2 text-small text-fg-muted">{t.empty}</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {before.map(section)}
            {showSetup && (
              <li className="my-2 border-y border-line py-4 first:mt-0 first:border-t-0 first:pt-0">
                {!q && <PlatformPicker className="mb-2 w-full" />}
                <NextLink href={setup.href} aria-current={setup.href === pathname ? "page" : undefined} className={cn(SECTION, "pr-3", CURRENT)}>
                  <NavIcon slug={SETUP} className="size-4 shrink-0" />
                  {setup.label}
                </NextLink>
              </li>
            )}
            {after.map(section)}
            {ecosystem.length > 0 && (
              <Section slug="ecosystem" label={ecosystemLabel} forceOpen={q.length > 0}>
                {ecosystem.map((item) => (
                  <li key={item.href}>
                    <a href={item.href} target="_blank" rel="noopener" className={ITEM}>
                      {item.label}
                      <span className="sr-only"> {copy.newTab}</span>
                    </a>
                  </li>
                ))}
              </Section>
            )}
          </ul>
        )}
      </div>
    </nav>
  );
}
