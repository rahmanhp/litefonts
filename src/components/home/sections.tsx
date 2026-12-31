import { CodeStrokeIcon, CubeStrokeIcon, DownloadSimpleStrokeIcon, DownloadStrokeIcon, GridFourStrokeIcon, SparkleStrokeIcon, StarStrokeIcon, TextAaStrokeIcon } from "@liteds/icons-react";
import { Badge } from "@liteds/react/badge";
import NextLink from "@/components/site/link";
import type { ReactNode } from "react";
import { Code } from "@/components/docs/code";
import { TypeTester } from "@/components/fonts/type-tester";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { FAMILIES, FAMILY_SLUGS, WEIGHTS } from "@/lib/fonts";
import { zipHref } from "@/lib/downloads";
import { GET_STARTED, hrefOf } from "@/lib/nav";
import { SITE } from "@/lib/site";
import { ArrowLink, GUTTER, HomeSection, IconTile } from "./section";

const t = copy.home;
const CARD = "flex min-w-0 flex-col gap-3 rounded-xl border border-line bg-surface p-6";

export function Try() {
  return (
    <HomeSection id="try" eyebrow={t.tester.eyebrow} title={t.tester.title} lead={t.tester.lead}>
      <TypeTester />
    </HomeSection>
  );
}

/** One row per family: its sample at every weight, with its use, a link to its page and its ZIP. */
export function Families() {
  return (
    <HomeSection id="families" eyebrow={t.families.eyebrow} title={t.families.title} lead={t.families.lead}>
      <div className="divide-y divide-line border-y border-line">
        {FAMILY_SLUGS.map((slug) => {
          const { name, className, styles } = FAMILIES[slug];
          const text = copy.families[slug];
          return (
            <article key={slug} className="grid gap-6 py-10 lg:grid-cols-[20rem_1fr] lg:gap-12">
              <div className="flex flex-col gap-2">
                <h3 className="text-h3 text-fg">{name}</h3>
                <p className="text-body text-fg-muted">{text.description}</p>
                <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-2 pt-2">
                  <ArrowLink href={`/${slug}`}>{t.families.open(name)}</ArrowLink>
                  <a href={zipHref(slug)} download className="inline-flex items-center gap-1.5 rounded-sm text-body font-medium text-link hover:underline">
                    <DownloadSimpleStrokeIcon aria-hidden="true" className="size-4" />
                    {t.families.download}
                    <span className="sr-only"> {name}</span>
                  </a>
                </div>
              </div>
              <div className={cn("min-w-0 text-fg", className)}>
                <p className="text-display-mobile text-balance wrap-anywhere md:text-display-section-tablet lg:text-display-section">
                  {styles.includes("italic") && slug === "serif" ? <em>{text.sample}</em> : text.sample}
                </p>
                <p aria-hidden="true" className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-h3 text-fg-muted">
                  {WEIGHTS.map((weight) => (
                    <span key={weight.value} style={{ fontWeight: weight.value }}>
                      Aa
                    </span>
                  ))}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </HomeSection>
  );
}

/** The three families in one layout: an article with inline code and a quote, and a table of the package's files. */
export function Together() {
  const { article, table } = t.together;
  return (
    <HomeSection id="together" eyebrow={t.together.eyebrow} title={t.together.title} lead={t.together.lead}>
      <div className="grid gap-4 lg:grid-cols-2">
        <article className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-6 md:p-10">
          <p className="text-small font-medium text-link">{article.kicker}</p>
          <h3 className="font-serif text-display-mobile text-balance text-fg">{article.title}</h3>
          <p className="text-body-lg text-pretty text-fg">
            {article.body[0]}
            <code className="font-mono">{article.body[1]}</code>
            {article.body[2]}
          </p>
          <p className="mt-auto pt-6 font-serif text-h3 font-regular text-pretty text-fg-muted italic">{article.quote}</p>
        </article>
        <div className="flex min-w-0 flex-col rounded-xl border border-line bg-surface p-6 md:p-10">
          <table className="w-full text-left text-body">
            <caption className="pb-4 text-left text-h5 text-fg">{table.caption}</caption>
            <thead className="text-small text-fg-muted">
              <tr>
                {table.head.map((label, index) => (
                  <th key={label} scope="col" className={cn("py-3 pr-4 font-medium last:pr-0", index === 2 && "text-right")}>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line border-y border-line">
              {table.rows.map(([file, range, size]) => (
                <tr key={file}>
                  <td className="py-3.5 pr-4 font-mono text-fg">{file}</td>
                  <td className="py-3.5 pr-4 text-fg-muted">{range}</td>
                  <td className="py-3.5 text-right whitespace-nowrap text-fg tabular-nums">{size}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-auto pt-6 text-small text-fg-muted">{table.note}</p>
        </div>
      </div>
    </HomeSection>
  );
}

function UseCard({ icon, title, text, link, href, children }: { icon: ReactNode; title: string; text: string; link: string; href: string | null; children?: ReactNode }) {
  return (
    <div className={CARD}>
      <IconTile className="size-10">{icon}</IconTile>
      <h3 className="mt-3 text-h5 font-semibold text-fg">{title}</h3>
      <p className="text-small text-fg-muted">{text}</p>
      {children}
      <ArrowLink href={href} className="mt-auto pt-4 text-small">
        {link}
      </ArrowLink>
    </div>
  );
}

export function Use() {
  return (
    <HomeSection id="use" eyebrow={t.use.eyebrow} title={t.use.title}>
      <div className="grid gap-4 lg:grid-cols-3">
        <UseCard icon={<SparkleStrokeIcon />} title={t.use.npm.title} text={t.use.npm.text} link={t.use.npm.link} href={hrefOf("web")}>
          <Code code={`npm install ${SITE.package}`} language="bash" className="mt-2" />
        </UseCard>
        <UseCard icon={<CodeStrokeIcon />} title={t.use.react.title} text={t.use.react.text} link={t.use.react.link} href={`${hrefOf("web")}#nextjs-and-react`}>
          <Code code={`import "${SITE.package}/sans.css";`} language="tsx" className="mt-2" />
        </UseCard>
        <UseCard icon={<DownloadStrokeIcon />} title={t.use.desktop.title} text={t.use.desktop.text} link={t.use.desktop.link} href={hrefOf("desktop")} />
        <div className={cn(CARD, "lg:col-span-3")}>
          <h3 className="text-h5 font-semibold text-fg">{t.use.apps.title}</h3>
          <p className="text-small text-fg-muted">{t.use.apps.text}</p>
          <div className="flex flex-wrap gap-x-6 gap-y-3 pt-2">
            {Object.entries(t.use.apps.platforms).map(([slug, name]) => (
              <ArrowLink key={slug} href={hrefOf(slug)} className="text-small">
                {name}
              </ArrowLink>
            ))}
          </div>
        </div>
      </div>
    </HomeSection>
  );
}

function SiteCard({ title, text, link, href, icon }: { title: string; text: string; link: string; href: string; icon: ReactNode }) {
  return (
    <div className={CARD}>
      <IconTile className="size-10 border-0 bg-primary text-primary-fg">{icon}</IconTile>
      <h3 className="mt-3 text-h5 font-semibold text-fg">{title}</h3>
      <p className="text-small text-fg-muted">{text}</p>
      <ArrowLink href={href} external className="mt-auto pt-4 text-small">
        {link}
      </ArrowLink>
    </div>
  );
}

/** The four Lite sites in their fixed order; Lite Fonts has "You’re here". */
export function Ecosystem() {
  const e = t.ecosystem;
  const lite = { ...e.lite, icon: <CubeStrokeIcon />, href: SITE.ecosystem.lite };
  const others = [
    { ...e.icons, icon: <StarStrokeIcon />, href: SITE.ecosystem.liteIcons },
    { ...e.logos, icon: <GridFourStrokeIcon />, href: SITE.ecosystem.liteLogos },
  ];
  return (
    <HomeSection id="ecosystem" eyebrow={e.eyebrow} title={e.title} lead={e.lead}>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <SiteCard {...lite} />
        <div className="flex flex-col gap-3 rounded-xl border border-link bg-primary-subtle p-6">
          <div className="flex items-start justify-between">
            <IconTile className="size-10 border-0 bg-primary text-primary-fg">
              <TextAaStrokeIcon />
            </IconTile>
            <Badge size="sm" className="bg-primary text-primary-fg">
              {e.here}
            </Badge>
          </div>
          <h3 className="mt-3 text-h5 font-semibold text-fg">{e.fonts.title}</h3>
          <p className="text-small text-fg-muted">{e.fonts.text}</p>
          <p className="mt-auto pt-4 text-small text-fg-muted">{e.fonts.host}</p>
        </div>
        {others.map((item) => (
          <SiteCard key={item.title} {...item} />
        ))}
      </div>
    </HomeSection>
  );
}

/** Letters around the call to action, drawn by the fonts themselves. Decoration only. */
const LETTERS = [
  { char: "Q", className: "font-serif -top-10 left-2 text-[11rem]" },
  { char: "&", className: "font-serif italic -bottom-16 left-1/6 hidden text-[14rem] lg:block" },
  { char: "g", className: "font-sans -top-16 right-1/6 hidden text-[12rem] lg:block" },
  { char: "0", className: "font-mono -right-2 -bottom-12 text-[11rem]" },
];

export function CallToAction() {
  const c = t.cta;
  return (
    <section aria-labelledby="cta-title" className={cn(GUTTER, "py-24 lg:py-32")}>
      <div className="relative isolate flex flex-col items-center gap-6 overflow-hidden rounded-xl bg-primary px-6 py-24 text-center text-primary-fg md:px-20">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 leading-none select-none">
          {LETTERS.map((letter) => (
            <span key={letter.char} className={cn("absolute opacity-15", letter.className)}>
              {letter.char}
            </span>
          ))}
        </div>
        <h2 id="cta-title" className="max-w-240 text-display-cta-mobile text-balance md:text-display-cta-tablet lg:text-display-cta-laptop xl:text-display-cta">
          {c.title}
        </h2>
        <p className="max-w-150 text-body-lg text-pretty">{c.text}</p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-7 gap-y-4">
          <NextLink href="/download" className="inline-flex h-11 items-center rounded-md bg-bg px-5 text-body font-medium text-fg transition-colors hover:bg-muted">
            {c.download}
          </NextLink>
          <NextLink href={GET_STARTED.href} className="rounded-sm text-body font-medium underline underline-offset-4">
            {c.install}
          </NextLink>
        </div>
      </div>
    </section>
  );
}
