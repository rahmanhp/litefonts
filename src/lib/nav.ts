import { DOCS, type NavPage, PAGES, SETUP } from "@/content/nav";
import { isPlatform, type PlatformId } from "./platforms";

/** A section of the site. Its name always leads to its page. */
export type NavSection = { slug: string; label: string; href: string };

/** One ready page with its URL and where its MDX file lives. */
export type NavEntry = {
  kind: "docs" | "setup" | "page";
  /** MDX file under `src/content/`, without the extension (`docs/overview`, `setup/web`, `pages/license`). */
  file: string;
  href: string;
  page: NavPage;
  /** The section it is in. A setup page has none: it is on its own in the sidebar. */
  group: NavSection | null;
};

const docHrefOf = (page: NavPage) => page.href ?? `/${page.slug}`;

const sectionOf = ({ slug, label, pages }: (typeof DOCS)[number]): NavSection => ({ slug, label, href: docHrefOf(pages.find((page) => page.lead)!) });

/** Every ready docs page in sidebar order, links to other pages (Download, the fonts, Changelog, License) included. */
export const DOC_ENTRIES: NavEntry[] = DOCS.flatMap((group) =>
  group.pages
    .filter((page) => page.ready)
    .map((page) => ({ kind: "docs" as const, file: `docs/${page.slug}`, href: docHrefOf(page), page, group: sectionOf(group) })),
);

/** The setup page of each platform. */
export const SETUP_ENTRIES: NavEntry[] = SETUP.filter((page) => page.ready).map((page) => ({
  kind: "setup" as const,
  file: `setup/${page.slug}`,
  href: `/setup/${page.slug}`,
  page,
  group: null,
}));

/** Every ready site page (Download, License, Terms, Privacy, Changelog), with its place in the sidebar. */
export const PAGE_ENTRIES: NavEntry[] = PAGES.filter((page) => page.ready).map((page) => {
  const { href, group } = DOC_ENTRIES.find((entry) => entry.page.slug === page.slug)!;
  return { kind: "page" as const, file: `pages/${page.slug}`, href, page, group };
});

/** Docs pages with their own MDX file (not the links to site pages such as the Changelog). */
export const OWN_DOCS = DOC_ENTRIES.filter((entry) => !entry.page.href);

export function getDocEntry(slug: string) {
  return OWN_DOCS.find((entry) => entry.page.slug === slug) ?? null;
}

export function getSetupEntry(platform: string) {
  return SETUP_ENTRIES.find((entry) => entry.page.slug === platform) ?? null;
}

export function getPageEntry(slug: string) {
  return PAGE_ENTRIES.find((entry) => entry.page.slug === slug) ?? null;
}

/** Previous and Next go through the sidebar from top to bottom. */
export type PagerItem = { label: string; href: string };
const PAGER: PagerItem[] = (() => {
  const items = DOC_ENTRIES.map((entry) => ({ label: entry.page.label, href: entry.href }));
  const setup = SETUP_ENTRIES[0]!;
  // The setup page of the picked platform sits right after the fonts; `PlatformLink` turns the web one into it.
  items.splice(DOC_ENTRIES.findLastIndex((entry) => entry.group?.slug === "fonts") + 1, 0, { label: setup.page.label, href: setup.href });
  return items;
})();

export function getPager(href: string): { prev: PagerItem | null; next: PagerItem | null } {
  const own = href.startsWith("/setup/") ? SETUP_ENTRIES[0]!.href : href;
  const index = PAGER.findIndex((item) => item.href === own);
  return { prev: PAGER[index - 1] ?? null, next: (index >= 0 && PAGER[index + 1]) || null };
}

/** The URL of a page or a platform's setup page if it is ready, otherwise `null` (so nothing links to a missing page). */
export function hrefOf(slug: string | PlatformId) {
  return (isPlatform(slug) ? SETUP_ENTRIES : DOC_ENTRIES).find((entry) => entry.page.slug === slug)?.href ?? null;
}

/** The section of the three fonts, whose pages are not MDX files. */
export const FONTS = DOC_ENTRIES.find((entry) => entry.page.slug === "fonts")!.group!;

/** The first page of the docs. */
export const GET_STARTED = getDocEntry("get-started")!;

/** The sidebar: its sections with their pages. The page of the section itself (`href`) is on its name, not in the list. */
export type SidebarItem = { label: string; href: string };
export type SidebarGroup = NavSection & { open?: boolean; items: SidebarItem[] };

export const SIDEBAR: SidebarGroup[] = DOCS.map((group) => ({
  ...sectionOf(group),
  open: group.open,
  items: group.pages.filter((page) => page.ready && !page.lead).map((page) => ({ label: page.label, href: docHrefOf(page) })),
}));

/** The sections in the header, on every page. Support and Legal are only in the sidebar and the footer. */
export const HEADER_SECTIONS = SIDEBAR.filter(({ slug }) => slug !== "support" && slug !== "legal");

/** Whether a page is the page of the section or one of the pages in it. */
export const inSection = (section: SidebarGroup, href: string) => section.href === href || section.items.some((item) => item.href === href);
