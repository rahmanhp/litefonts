import { ArrowRightStrokeIcon, DownloadSimpleStrokeIcon } from "@liteds/icons-react";
import { Button } from "@liteds/react/button";
import type { Metadata } from "next";
import NextLink from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { CharacterViewer } from "@/components/fonts/character-viewer";
import { FeatureList, WeightList } from "@/components/fonts/samples";
import { TypeTester } from "@/components/fonts/type-tester";
import { GUTTER } from "@/components/home/section";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { zipHref } from "@/lib/downloads";
import { FAMILIES, FAMILY_SLUGS, type FamilySlug, WEIGHTS, styleCount } from "@/lib/fonts";
import { characterCount, getFace, getNames } from "@/lib/glyphs";
import { pageSocial } from "@/lib/seo";

const t = copy.family;
type Params = { family: string };

// One static page per family; any other path is a 404.
export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return FAMILY_SLUGS.map((family) => ({ family }));
}

const familyOf = ({ family }: Params) => FAMILIES[family as FamilySlug] ?? null;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const family = familyOf(await params);
  if (!family) return {};
  const { title, description } = copy.families[family.slug];
  return pageSocial(title, description, `/${family.slug}`);
}

function Section({ id, title, lead, children }: { id: string; title: string; lead?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className={cn(GUTTER, "pt-20 lg:pt-28")}>
      <h2 id={id} className="scroll-mt-24 text-display-section-mobile text-fg md:text-display-section-tablet">
        {title}
      </h2>
      {lead && <p className="mt-3 max-w-160 text-body-lg text-pretty text-fg-muted">{lead}</p>}
      <div className="mt-8">{children}</div>
    </section>
  );
}

export default async function FamilyPage({ params }: { params: Promise<Params> }) {
  const family = familyOf(await params);
  if (!family) notFound();
  const { slug, name, className, styles, basedOn } = family;
  const text = copy.families[slug];
  const normal = getFace(slug, "normal");
  const faces = { normal, ...(styles.includes("italic") && { italic: getFace(slug, "italic") }) };
  const stats = [
    { label: t.stats.characters, value: characterCount(slug).toLocaleString("en-US") },
    { label: t.stats.styles, value: styleCount(slug) },
    { label: t.stats.weights, value: `${WEIGHTS[0].value} to ${WEIGHTS.at(-1)!.value}` },
  ];

  return (
    <main id="content" className="pb-24 lg:pb-32">
      <div className="border-b border-line bg-surface">
        <div className={cn(GUTTER, "flex flex-col gap-10 pt-12 pb-12 md:pt-18")}>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-160">
              <h1 className={cn("text-display-hero-mobile text-fg md:text-display-hero-tablet lg:text-display-hero-laptop", className)}>{name}</h1>
              <p className="mt-4 text-body-lg text-pretty text-fg-muted">{text.description}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <a href={zipHref(slug)} download>
                  <DownloadSimpleStrokeIcon aria-hidden="true" />
                  {t.download(name)}
                </a>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <NextLink href="/docs">{t.install}</NextLink>
              </Button>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-6 md:grid-cols-3">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse gap-1 border-t border-line pt-4">
                <dt className="text-small text-fg-muted">{stat.label}</dt>
                <dd className="text-h3 text-fg">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <Section id="try" title={t.tryTitle}>
        <TypeTester family={slug} />
      </Section>

      <Section id="characters" title={t.charactersTitle} lead={t.charactersLead}>
        <CharacterViewer family={slug} faces={faces} names={getNames(normal.chars)} />
      </Section>

      <Section id="weights" title={t.weightsTitle} lead={styles.includes("italic") ? t.weightsLead.both : t.weightsLead.upright}>
        <WeightList family={slug} className="mt-0" />
      </Section>

      <Section id="options" title={t.featuresTitle} lead={t.featuresLead}>
        <FeatureList family={slug} className="mt-0 lg:grid-cols-4" />
      </Section>

      <Section id="reading" title={t.readingTitle}>
        <div className={cn("grid gap-8 text-fg md:grid-cols-[3fr_2fr] lg:gap-16", className)}>
          <p className="text-h2 font-regular text-pretty">{text.text}</p>
          <div className="flex flex-col gap-5 text-pretty">
            <p className="text-body-lg">{text.text}</p>
            <p className="text-body">{text.text}</p>
            <p className="text-small text-fg-muted">{text.text}</p>
          </div>
        </div>
      </Section>

      <Section id="other" title={t.otherTitle}>
        <ul className="grid gap-4 md:grid-cols-2">
          {FAMILY_SLUGS.filter((other) => other !== slug).map((other) => (
            <li key={other}>
              <NextLink href={`/${other}`} className="group flex h-full items-center justify-between gap-4 rounded-xl border border-line bg-surface p-6 transition-colors hover:border-line-strong">
                <span className="min-w-0">
                  <span className={cn("block text-h2 text-fg", FAMILIES[other].className)}>{FAMILIES[other].name}</span>
                  <span className="mt-1 block text-small text-fg-muted">{copy.families[other].use}</span>
                </span>
                <ArrowRightStrokeIcon aria-hidden="true" className="size-5 shrink-0 text-fg-muted transition-colors group-hover:text-fg" />
              </NextLink>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-small text-fg-muted">
          {t.basedOn[0]}
          {name}
          {t.basedOn[1]}
          <a href={basedOn.href} target="_blank" rel="noopener" className="rounded-sm text-link underline underline-offset-4">
            {basedOn.name}
            <span className="sr-only"> {copy.newTab}</span>
          </a>
          {t.basedOn[2]}
        </p>
      </Section>
    </main>
  );
}
