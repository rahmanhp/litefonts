import { Button } from "@liteds/react/button";
import NextLink from "next/link";
import { en as copy } from "@/content/en";
import { getHeadings } from "@/lib/docs";
import { FAMILY_SLUGS } from "@/lib/fonts";
import { DOC_ENTRIES, OWN_DOCS, PAGE_ENTRIES, getSidebar } from "@/lib/nav";
import { formatReleaseDate } from "@/lib/release";
import { SITE } from "@/lib/site";
import { MainNav } from "./main-nav";
import { SiteLogo } from "./site-logo";
import { SiteMenu } from "./site-menu";
import { SiteSearch, type SearchPage } from "./site-search";
import { ThemeToggle } from "./theme-toggle";
import { VersionBadge } from "./version-badge";

const t = copy.site;

const LINKS = [
  ...FAMILY_SLUGS.map((slug) => ({ label: t.nav[slug], href: `/${slug}` })),
  { label: t.nav.docs, href: "/docs" },
  { label: t.nav.license, href: "/license" },
];

/** Pages for search, with their `## ` sections, read from the MDX files at build time. */
function searchPages(): SearchPage[] {
  return [
    ...FAMILY_SLUGS.map((slug) => ({ label: copy.families[slug].title, trail: t.search.fonts, href: `/${slug}`, sections: [] })),
    ...OWN_DOCS.map((entry) => ({
      label: entry.page.title ?? entry.page.label,
      trail: `${copy.docs.docs} › ${entry.group}`,
      href: entry.href,
      sections: getHeadings(entry.file),
    })),
    ...PAGE_ENTRIES.map((entry) => ({
      label: entry.page.title ?? entry.page.label,
      trail: ["changelog", "download"].includes(entry.page.slug) ? copy.docs.docs : t.footer.columns.legal,
      href: entry.href,
      sections: entry.page.slug === "download" ? [] : getHeadings(entry.file),
    })),
  ];
}

/**
 * Figma `Site / Header`: a 64px sticky bar on `material/bar` with the bar blur and a `line` bottom border. The logo
 * and its version chip show on every width. Above 1024px the bar also has the section links (the current one
 * Semibold), search, theme and the Download button; up to 1024px the links move into the menu drawer.
 */
export function SiteHeader() {
  const changelog = DOC_ENTRIES.find((entry) => entry.page.href === "/changelog");
  const menuLinks = [
    { label: copy.docs.home, href: "/" },
    ...LINKS,
    ...(changelog ? [{ label: changelog.page.label, href: changelog.href }] : []),
  ];

  return (
    <header className="sticky top-0 z-50 h-16 border-b border-line bg-material-bar backdrop-blur-bar">
      <a
        href="#content"
        className="sr-only rounded-md bg-bg px-3 py-2 text-small font-medium text-fg shadow-md focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-10"
      >
        {t.skip}
      </a>
      <div className="flex h-full items-center gap-10 px-4 md:px-8">
        <div className="flex shrink-0 items-center gap-2.5">
          <NextLink href="/" className="inline-flex rounded-sm">
            <SiteLogo />
          </NextLink>
          <VersionBadge version={SITE.version} updated={formatReleaseDate(SITE.releaseDate)} isoDate={SITE.releaseDate} />
        </div>
        <MainNav links={LINKS} label={t.mainNav} />
        <div className="ml-auto flex items-center gap-2">
          <SiteSearch pages={searchPages()} />
          <ThemeToggle />
          <Button asChild variant="secondary" className="hidden wide:inline-flex">
            <NextLink href="/download">{t.download}</NextLink>
          </Button>
          <SiteMenu links={menuLinks} docs={getSidebar()} />
        </div>
      </div>
    </header>
  );
}
