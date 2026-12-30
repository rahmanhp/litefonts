import { Badge } from "@liteds/react/badge";
import { Button } from "@liteds/react/button";
import NextLink from "@/components/site/link";
import { OpenSearchButton } from "@/components/site/open-search-button";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { FAMILIES, FAMILY_SLUGS } from "@/lib/fonts";

const t = copy.notFound;

/** What happened, two ways on (home or search) and the three fonts. */
export default function NotFound() {
  return (
    <main id="content" className="mx-auto flex w-full max-w-260 flex-1 flex-col items-center px-5 py-20 text-center md:px-8 md:py-28">
      <Badge variant="secondary" className="bg-primary-subtle text-link">
        {t.badge}
      </Badge>
      <h1 className="mt-5 text-display-mobile text-fg md:text-display">{t.title}</h1>
      <p className="mt-4 max-w-160 text-body-lg text-fg-muted">{t.text}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button size="lg" asChild>
          <NextLink href="/">{t.home}</NextLink>
        </Button>
        <OpenSearchButton label={t.search} />
      </div>

      <h2 className="mt-16 text-small font-medium text-fg-muted">{t.popular}</h2>
      <ul className="mt-4 grid w-full gap-4 text-left md:grid-cols-3">
        {FAMILY_SLUGS.map((slug) => (
          <li key={slug}>
            <NextLink href={`/${slug}`} className="flex h-full flex-col gap-2 rounded-lg border border-line bg-surface p-6 transition-colors hover:bg-muted">
              <span className={cn("text-h2 text-fg", FAMILIES[slug].className)}>{FAMILIES[slug].name}</span>
              <span className="text-small text-fg-muted">{copy.families[slug].use}</span>
            </NextLink>
          </li>
        ))}
      </ul>
    </main>
  );
}
