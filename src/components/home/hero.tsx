import { ArrowRightStrokeIcon, DownloadSimpleStrokeIcon } from "@liteds/icons-react";
import { Button } from "@liteds/react/button";
import NextLink from "@/components/site/link";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { FAMILIES, FAMILY_SLUGS, WEIGHTS, styleCount } from "@/lib/fonts";
import { characterCount } from "@/lib/glyphs";
import { GET_STARTED } from "@/lib/nav";
import { SITE } from "@/lib/site";
import { GUTTER } from "./section";

const t = copy.home;

/** The headline, two actions, then the name of each family in its own letters on a `primary` band (each opens its page). */
export function Hero() {
  const stats = [
    { value: FAMILY_SLUGS.length, label: t.stats.families },
    { value: FAMILY_SLUGS.reduce((sum, slug) => sum + styleCount(slug), 0), label: t.stats.styles },
    { value: WEIGHTS.length, label: t.stats.weights },
    { value: Math.max(...FAMILY_SLUGS.map(characterCount)).toLocaleString("en-US"), label: t.stats.characters },
  ];
  return (
    <div className={cn(GUTTER, "flex flex-col gap-10 pt-10 md:pt-18")}>
      <a
        href={SITE.ecosystem.lite}
        target="_blank"
        rel="noopener"
        className="inline-flex items-center gap-2.5 self-start rounded-full border border-line bg-bg py-1 pr-3.5 pl-1 text-small text-fg transition-colors hover:border-line-strong"
      >
        <span className="rounded-full bg-primary-subtle px-2.5 py-0.5 text-caption font-medium text-link">{t.badge.label}</span>
        {t.badge.text}
        <ArrowRightStrokeIcon aria-hidden="true" className="size-4 text-fg-muted" />
        <span className="sr-only"> {copy.newTab}</span>
      </a>

      <h1 className="text-display-hero-mobile md:text-display-hero-tablet lg:text-display-hero-laptop xl:text-display-hero">
        {t.title.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </h1>

      <div className="flex max-w-150 flex-col gap-8">
        <p className="text-body-lg text-pretty text-fg-muted">{t.lead}</p>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <NextLink href="/download">
              <DownloadSimpleStrokeIcon aria-hidden="true" />
              {t.download}
            </NextLink>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <NextLink href={GET_STARTED.href}>{t.install}</NextLink>
          </Button>
        </div>
      </div>

      <ul className="grid overflow-hidden rounded-xl bg-primary text-primary-fg md:grid-cols-3">
        {FAMILY_SLUGS.map((slug) => (
          <li key={slug} className="min-w-0">
            <NextLink href={`/${slug}`} className="flex h-full flex-col gap-2 px-6 py-6 transition-colors hover:bg-primary-hover focus-visible:-outline-offset-4 focus-visible:outline-primary-fg md:px-8 md:py-10">
              <span aria-hidden="true" className={cn("text-[5.5rem] leading-none font-medium tracking-tight md:text-[4rem] lg:text-[5.5rem] xl:text-[7.5rem]", FAMILIES[slug].className)}>
                {copy.site.nav[slug]}
              </span>
              <span className="mt-4 text-h5">{FAMILIES[slug].name}</span>
              <span className="text-small">{copy.families[slug].use}</span>
            </NextLink>
          </li>
        ))}
      </ul>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col-reverse gap-1 border-t border-line pt-4">
            <dt className="text-small text-fg-muted">{stat.label}</dt>
            <dd className="text-h1 text-fg">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
