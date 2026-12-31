import { Button } from "@liteds/react/button";
import NextLink from "@/components/site/link";
import { en as copy } from "@/content/en";
import { FAMILY_SLUGS } from "@/lib/fonts";
import { formatReleaseDate } from "@/lib/release";
import { GET_STARTED } from "@/lib/nav";
import { SITE } from "@/lib/site";
import { MainNav } from "./main-nav";
import { SiteLogo } from "./site-logo";
import { SiteMenu } from "./site-menu";
import { SiteSearch } from "./site-search";
import { ThemeToggle } from "./theme-toggle";
import { VersionBadge } from "./version-badge";

const t = copy.site;

const LINKS = [
  { label: GET_STARTED.page.label, href: GET_STARTED.href },
  ...FAMILY_SLUGS.map((slug) => ({ label: t.nav[slug], href: `/${slug}` })),
  { label: t.nav.license, href: "/license" },
];

/**
 * Figma `Site / Header`: a 64px sticky bar on `material/bar` with the bar blur and a `line` bottom border. The logo
 * and its version chip show on every width. Above 1024px the bar also has the section links (the current one
 * Semibold), search, theme and the Download button; up to 1024px the sidebar is in the menu drawer.
 */
export function SiteHeader() {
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
          <SiteSearch />
          <ThemeToggle />
          <Button asChild variant="secondary" className="hidden wide:inline-flex">
            <NextLink href="/download">{t.download}</NextLink>
          </Button>
          <SiteMenu />
        </div>
      </div>
    </header>
  );
}
