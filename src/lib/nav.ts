import { DOCS, PAGES, type NavPage } from "@/content/nav";

/** One ready page with its URL and where its MDX file lives. */
export type NavEntry = {
  kind: "docs" | "page";
  /** MDX file under `src/content/`, without the extension (`docs/overview`, `pages/license`). */
  file: string;
  href: string;
  page: NavPage;
  /** The sidebar group, for docs pages. */
  group: string | null;
};

const docHrefOf = (page: NavPage) => page.href ?? (page.slug ? `/docs/${page.slug}` : "/docs");

/** Every ready docs page in sidebar order (the order Previous / Next follows), links to other pages included. */
export const DOC_ENTRIES: NavEntry[] = DOCS.flatMap((group) =>
  group.pages
    .filter((page) => page.ready)
    .map((page) => ({ kind: "docs" as const, file: `docs/${page.slug || "overview"}`, href: docHrefOf(page), page, group: group.label })),
);

/** Every ready site page (Packages, License, Terms, Privacy, Changelog), in pager order. */
export const PAGE_ENTRIES: NavEntry[] = PAGES.filter((page) => page.ready).map((page) => ({
  kind: "page" as const,
  file: `pages/${page.slug}`,
  href: `/${page.slug}`,
  page,
  group: null,
}));

/** Docs pages with their own MDX file (not the links to site pages such as the Changelog). */
export const OWN_DOCS = DOC_ENTRIES.filter((entry) => !entry.page.href);

export function getDocEntry(slug: string) {
  return OWN_DOCS.find((entry) => entry.page.slug === slug) ?? null;
}

export function getPageEntry(slug: string) {
  return PAGE_ENTRIES.find((entry) => entry.page.slug === slug) ?? null;
}

export function getPager(entry: NavEntry) {
  const list = entry.kind === "docs" ? DOC_ENTRIES : PAGE_ENTRIES;
  const index = list.findIndex((item) => item.href === entry.href);
  return { prev: list[index - 1] ?? null, next: list[index + 1] ?? null };
}

/** The URL of a page if it is ready, otherwise `null` (so nothing links to a page that does not exist yet). */
export function hrefOf(slug: string, kind: "docs" | "page" = "docs") {
  const list = kind === "docs" ? DOC_ENTRIES : PAGE_ENTRIES;
  return list.find((entry) => entry.page.slug === slug)?.href ?? null;
}

/** A serializable tree of ready docs pages for the sidebar and search (client components). */
export type SidebarItem = { label: string; href: string };
export type SidebarGroup = { label: string; items: SidebarItem[] };

export function getSidebar(): SidebarGroup[] {
  return DOCS.map((group) => ({
    label: group.label,
    items: group.pages.filter((page) => page.ready).map((page) => ({ label: page.label, href: docHrefOf(page) })),
  })).filter((group) => group.items.length > 0);
}

/** Every ready page for search: docs first, then the site pages (each once). */
export function getSearchPages(): { label: string; trail: string; href: string }[] {
  const docs = OWN_DOCS.map((entry) => ({ label: entry.page.title ?? entry.page.label, trail: `Docs › ${entry.group}`, href: entry.href }));
  const pages = PAGE_ENTRIES.map((entry) => ({ label: entry.page.title ?? entry.page.label, trail: "Pages", href: entry.href }));
  return [...docs, ...pages];
}
