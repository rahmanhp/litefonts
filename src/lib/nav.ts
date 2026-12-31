import { DOCS, type NavPage, PAGES, SETUP } from "@/content/nav";
import { isPlatform, type PlatformId } from "./platforms";

/** One ready page with its URL and where its MDX file lives. */
export type NavEntry = {
  kind: "docs" | "setup" | "page";
  /** MDX file under `src/content/`, without the extension (`docs/overview`, `setup/web`, `pages/license`). */
  file: string;
  href: string;
  page: NavPage;
  /** The sidebar group, for docs pages. */
  group: string | null;
};

const docHrefOf = (page: NavPage) => page.href ?? (page.lead ? `/${page.slug}` : `/docs/${page.slug}`);

/** Every ready docs page in sidebar order, links to other pages (Download, the fonts, Changelog) included. */
export const DOC_ENTRIES: NavEntry[] = DOCS.flatMap((group) =>
  group.pages
    .filter((page) => page.ready)
    .map((page) => ({ kind: "docs" as const, file: `docs/${page.slug}`, href: docHrefOf(page), page, group: group.label })),
);

/** The setup page of each platform. */
export const SETUP_ENTRIES: NavEntry[] = SETUP.filter((page) => page.ready).map((page) => ({
  kind: "setup" as const,
  file: `setup/${page.slug}`,
  href: `/setup/${page.slug}`,
  page,
  group: null,
}));

/** Every ready site page (Download, License, Terms, Privacy, Changelog). */
export const PAGE_ENTRIES: NavEntry[] = PAGES.filter((page) => page.ready).map((page) => ({
  kind: "page" as const,
  file: `pages/${page.slug}`,
  href: `/${page.slug}`,
  page,
  group: null,
}));

/** Docs pages with their own MDX file (not the links to site pages such as the Changelog). */
export const OWN_DOCS = DOC_ENTRIES.filter((entry) => !entry.page.href);

/** The pages under `/docs`. */
export const DOCS_PAGES = OWN_DOCS.filter((entry) => !entry.page.lead);

export function getDocEntry(slug: string) {
  return DOCS_PAGES.find((entry) => entry.page.slug === slug) ?? null;
}

export function getSetupEntry(platform: string) {
  return SETUP_ENTRIES.find((entry) => entry.page.slug === platform) ?? null;
}

export function getPageEntry(slug: string) {
  return PAGE_ENTRIES.find((entry) => entry.page.slug === slug) ?? null;
}

/** Previous and Next go through the sidebar from top to bottom, then through the pages that only the footer has. */
export type PagerItem = { label: string; href: string };
const PAGER: PagerItem[] = (() => {
  const items = DOC_ENTRIES.map((entry) => ({ label: entry.page.label, href: entry.href }));
  const setup = SETUP_ENTRIES[0]!;
  // The setup page of the picked platform sits right after the fonts; `PlatformLink` turns the web one into it.
  const after = items.findLastIndex((_, index) => DOC_ENTRIES[index]!.group === DOCS.find((group) => group.slug === "fonts")!.label);
  items.splice(after + 1, 0, { label: setup.page.label, href: setup.href });
  const rest = PAGE_ENTRIES.filter((entry) => !items.some((item) => item.href === entry.href));
  return [...items, ...rest.map((entry) => ({ label: entry.page.label, href: entry.href }))];
})();

export function getPager(href: string): { prev: PagerItem | null; next: PagerItem | null } {
  const own = href.startsWith("/setup/") ? SETUP_ENTRIES[0]!.href : href;
  const index = PAGER.findIndex((item) => item.href === own);
  return { prev: PAGER[index - 1] ?? null, next: (index >= 0 && PAGER[index + 1]) || null };
}

/** The URL of a docs page, a platform's setup page or a site page if it is ready, otherwise `null` (so nothing links to a missing page). */
export function hrefOf(slug: string | PlatformId, kind: "docs" | "page" = "docs") {
  const list = kind === "page" ? PAGE_ENTRIES : isPlatform(slug) ? SETUP_ENTRIES : DOC_ENTRIES;
  return list.find((entry) => entry.page.slug === slug)?.href ?? null;
}

/** The first page of the docs, with a place of its own in the header. */
export const GET_STARTED = OWN_DOCS.find((entry) => entry.page.lead)!;

/** The sidebar: its groups with their pages. A group with a page of its own (`href`) has it on its name, not in the list. */
export type SidebarItem = { label: string; href: string };
export type SidebarGroup = { slug: string; label: string; open?: boolean; href?: string; items: SidebarItem[] };

export const SIDEBAR: SidebarGroup[] = DOCS.map(({ slug, label, open, pages }) => ({
  slug,
  label,
  open,
  href: pages.filter((page) => page.ready && page.lead).map(docHrefOf)[0],
  items: pages.filter((page) => page.ready && !page.lead).map((page) => ({ label: page.label, href: docHrefOf(page) })),
})).filter((group) => group.items.length > 0);
