import NextLink from "@/components/site/link";
import { en as copy } from "@/content/en";
import { FAMILY_SLUGS } from "@/lib/fonts";
import { GET_STARTED, hrefOf } from "@/lib/nav";
import { SITE } from "@/lib/site";
import { SiteLogo } from "./site-logo";

type FooterLink = { label: string; href: string | null; external?: boolean };

const t = copy.site.footer;

/** Each column lists only links that exist yet; a column with none is left out. */
function columns(): { title: string; links: FooterLink[] }[] {
  return [
    {
      title: t.columns.product,
      links: FAMILY_SLUGS.map((slug) => ({ label: copy.families[slug].title, href: `/${slug}` })),
    },
    {
      title: t.columns.resources,
      links: [
        { label: GET_STARTED.page.label, href: GET_STARTED.href },
        { label: t.download, href: hrefOf("download", "page") },
        { label: t.changelog, href: hrefOf("changelog", "page") },
        { label: t.github, href: SITE.repo, external: true },
        { label: t.support, href: SITE.supportUrl, external: true },
      ],
    },
    {
      title: t.columns.ecosystem,
      links: [
        { label: t.lite, href: SITE.ecosystem.lite, external: true },
        { label: t.liteIcons, href: SITE.ecosystem.liteIcons, external: true },
        { label: t.liteLogos, href: SITE.ecosystem.liteLogos, external: true },
      ],
    },
    {
      title: t.columns.legal,
      links: [
        { label: t.license, href: hrefOf("license", "page") },
        { label: t.terms, href: hrefOf("terms", "page") },
        { label: t.privacy, href: hrefOf("privacy", "page") },
      ],
    },
  ]
    .map((column) => ({ ...column, links: column.links.filter((link) => link.href) }))
    .filter((column) => column.links.length > 0);
}

const LINK = "rounded-sm text-small text-fg-muted transition-colors hover:text-fg";

/** Figma `Site / Footer`: `surface` with a `line` top border; logo and tagline, link columns, then the credit row. */
export function Footer() {
  return (
    <footer data-site-footer className="relative z-10 border-t border-line bg-surface">
      <div className="mx-auto flex w-full max-w-360 flex-col gap-12 px-5 pt-16 pb-10 md:px-8 xl:px-20">
        <div className="flex flex-col gap-10 lg:flex-row lg:justify-between">
          <div className="flex max-w-90 flex-col gap-4">
            <NextLink href="/" className="inline-flex self-start rounded-sm">
              <SiteLogo />
            </NextLink>
            <p className="text-small text-fg-muted">{t.tagline}</p>
          </div>
          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4 lg:gap-x-12">
            {columns().map((column) => (
              <nav key={column.title} aria-label={column.title} className="flex flex-col gap-3">
                <h2 className="text-caption font-semibold text-fg">{column.title}</h2>
                <ul className="flex flex-col gap-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      {link.external ? (
                        <a href={link.href!} target="_blank" rel="noopener" className={LINK}>
                          {link.label}
                          <span className="sr-only"> {copy.newTab}</span>
                        </a>
                      ) : (
                        <NextLink href={link.href!} className={LINK}>
                          {link.label}
                        </NextLink>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2 border-t border-line pt-6 text-caption text-fg-muted sm:flex-row sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE.name} · {t.credit} {SITE.author}
          </p>
          <p>{t.openFont}</p>
        </div>
      </div>
    </footer>
  );
}
