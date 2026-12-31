import { ArrowRightStrokeIcon, DownloadSimpleStrokeIcon } from "@liteds/icons-react";
import { Button } from "@liteds/react/button";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ByPlatform } from "@/components/docs/by-platform";
import { Code } from "@/components/docs/code";
import { PageActions, type PageActionsData, PromptBox } from "@/components/docs/page-actions";
import { PlatformTabs } from "@/components/docs/platform-tabs";
import { PreviewFrame } from "@/components/docs/preview-frame";
import { Check, Instead, UseCard, UseCards } from "@/components/docs/use-cards";
import { CharacterViewer } from "@/components/fonts/character-viewer";
import { FONT_PREVIEWS } from "@/components/fonts/previews";
import { FeatureList, WeightList } from "@/components/fonts/samples";
import { TypeTester } from "@/components/fonts/type-tester";
import { ArrowLink } from "@/components/home/section";
import NextLink from "@/components/site/link";
import { PageShell } from "@/components/site/page-shell";
import { en as copy } from "@/content/en";
import { FONT_PAGES } from "@/content/font-pages";
import { cn } from "@/lib/cn";
import { zipHref } from "@/lib/downloads";
import { type Snippet, installSnippet, previewSnippet, promptFor, usageSnippet } from "@/lib/font-code";
import { FAMILIES, FAMILY_SLUGS, type FamilySlug, WEIGHTS, styleCount } from "@/lib/fonts";
import { characterCount, getFace, getNames } from "@/lib/glyphs";
import { FONTS } from "@/lib/nav";
import { PLATFORMS, type PlatformId } from "@/lib/platforms";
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

const SECTIONS = [
  { id: "install", label: t.installTitle },
  { id: "use", label: t.use.title },
  { id: "try", label: t.tryTitle },
  { id: "characters", label: t.charactersTitle },
  { id: "weights", label: t.weightsTitle },
  { id: "options", label: t.featuresTitle },
  { id: "reading", label: t.readingTitle },
  { id: "prompt", label: t.prompt.title },
  { id: "other", label: t.otherTitle },
];

function Section({ id, lead, children }: { id: string; lead?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-12 border-t border-line pt-8">
      <h2 id={id} className="scroll-mt-24 text-h2 text-fg">
        {SECTIONS.find((section) => section.id === id)!.label}
      </h2>
      {lead && <p className="mt-2 text-body text-pretty text-fg-muted">{lead}</p>}
      {children}
    </section>
  );
}

const forEachPlatform = <T,>(make: (platform: PlatformId) => T) => Object.fromEntries(PLATFORMS.map(({ id }) => [id, make(id)])) as Record<PlatformId, T>;
const box = ({ code, language }: Snippet, className?: string) => <Code code={code} language={language} className={className} />;

/** The page of a font: at work in a preview, how to install it, when to use it, then everything in it. Code follows the picked platform. */
export default async function FamilyPage({ params }: { params: Promise<Params> }) {
  const family = familyOf(await params);
  if (!family) notFound();
  const { slug, name, className, styles, basedOn } = family;
  const text = copy.families[slug];
  const page = FONT_PAGES[slug];
  const normal = getFace(slug, "normal");
  const faces = { normal, ...(styles.includes("italic") && { italic: getFace(slug, "italic") }) };
  const [usage, preview] = [usageSnippet(slug), previewSnippet(slug)];
  const actions: PageActionsData = forEachPlatform((id) => ({ prompt: promptFor(slug, id), code: preview[id].code }));
  const Preview = FONT_PREVIEWS[slug];

  return (
    <PageShell
      href={`/${slug}`}
      title={name}
      crumbs={[FONTS]}
      titleClass={className}
      description={text.description}
      headings={SECTIONS}
      action={
        <Button asChild variant="secondary">
          <a href={zipHref(slug)} download aria-label={t.download(name)}>
            <DownloadSimpleStrokeIcon aria-hidden="true" />
            {copy.site.download}
          </a>
        </Button>
      }
      top={
        <>
          <p className="-mt-3 text-small text-fg-muted">{t.facts(WEIGHTS.length, styleCount(slug), characterCount(slug))}</p>
          <PlatformTabs />
          <PageActions data={actions} />
        </>
      }
    >
      <div data-md="preview" className="mt-6">
        <PreviewFrame
          label={t.preview(name)}
          parts={page.parts}
          hint={t.previewHint}
          note={t.previewNote}
          // The code box without its own frame.
          code={<div className="*:rounded-none *:border-0"><ByPlatform>{forEachPlatform((id) => box(preview[id]))}</ByPlatform></div>}
        >
          <Preview />
        </PreviewFrame>
      </div>

      <Section id="install">
        <p className="mt-5 text-body text-fg-muted">{t.installText.package}</p>
        <ByPlatform>{forEachPlatform((id) => box(installSnippet[id], "mt-3"))}</ByPlatform>
        <p className="mt-5 text-body text-fg-muted">{t.installText.use}</p>
        <ByPlatform>{forEachPlatform((id) => box(usage[id], "mt-3"))}</ByPlatform>
        <div className="mt-4">
          <ByPlatform>
            {forEachPlatform((id) => (
              <ArrowLink href={`/setup/${id}`}>{t.guide}</ArrowLink>
            ))}
          </ByPlatform>
        </div>
      </Section>

      <Section id="use">
        <UseCards>
          <UseCard title={t.use.pick}>
            {page.use.map((line) => (
              <Check key={line}>{line}</Check>
            ))}
          </UseCard>
          <UseCard title={t.use.other}>
            {page.other.map(({ when, family: other }) => (
              <Instead key={other}>
                {when}. {t.use.instead}{" "}
                <NextLink href={`/${other}`} className="rounded-sm text-link underline decoration-link/40 underline-offset-4 hover:decoration-current">
                  {FAMILIES[other].name}
                </NextLink>
                .
              </Instead>
            ))}
          </UseCard>
        </UseCards>
      </Section>

      <Section id="try">
        <div data-md="skip" className="mt-5">
          <TypeTester family={slug} />
        </div>
      </Section>

      <Section id="characters" lead={t.charactersLead}>
        <div data-md="skip" className="@container mt-5">
          <CharacterViewer family={slug} faces={faces} names={getNames(normal.chars)} />
        </div>
      </Section>

      <Section id="weights" lead={t.weightsLead}>
        <WeightList family={slug} />
      </Section>

      <Section id="options" lead={t.featuresLead}>
        <FeatureList family={slug} />
      </Section>

      <Section id="reading">
        <div className={cn("mt-5 flex flex-col gap-5 text-pretty text-fg", className)}>
          <p className="text-h2 font-regular">{text.text}</p>
          <p className="text-body">{text.text}</p>
          <p className="text-small text-fg-muted">{text.text}</p>
        </div>
      </Section>

      <Section id="prompt" lead={t.prompt.text(name)}>
        <PromptBox data={actions} />
      </Section>

      <Section id="other">
        <ul className="mt-5 grid gap-4 sm:grid-cols-2">
          {FAMILY_SLUGS.filter((other) => other !== slug).map((other) => (
            <li key={other}>
              <NextLink href={`/${other}`} className="group flex h-full items-center justify-between gap-4 rounded-xl border border-line bg-surface p-5 transition-colors hover:border-line-strong">
                <span className="min-w-0">
                  <span className={cn("block text-h3 text-fg", FAMILIES[other].className)}>{FAMILIES[other].name}</span>
                  <span className="mt-1 block text-small text-fg-muted">{copy.families[other].use}</span>
                </span>
                <ArrowRightStrokeIcon aria-hidden="true" className="size-5 shrink-0 text-fg-muted transition-[color,translate] group-hover:translate-x-0.5 group-hover:text-fg" />
              </NextLink>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-small text-fg-muted">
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
    </PageShell>
  );
}
