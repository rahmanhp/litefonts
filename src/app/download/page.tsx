import { DownloadSimpleStrokeIcon } from "@liteds/icons-react";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@liteds/react/breadcrumb";
import { Button } from "@liteds/react/button";
import NextLink from "next/link";
import type { ReactNode } from "react";
import { Code } from "@/components/docs/code";
import { ArrowLink } from "@/components/home/section";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { zipHref } from "@/lib/downloads";
import { FAMILIES, FAMILY_SLUGS } from "@/lib/fonts";
import { getPageEntry, hrefOf } from "@/lib/nav";
import { pageMeta } from "@/lib/seo";
import { SITE } from "@/lib/site";

const t = copy.download;

export const metadata = pageMeta(getPageEntry("download")!);

function Card({ eyebrow, title, titleClass, text, className, children }: { eyebrow: string; title: string; titleClass?: string; text: string; className?: string; children: ReactNode }) {
  return (
    <section className={cn("flex min-w-0 flex-col gap-2 rounded-xl border border-line bg-surface p-6", className)}>
      <p className="text-small text-fg-muted">{eyebrow}</p>
      <h2 className={cn("text-h2 text-fg wrap-anywhere", titleClass)}>{title}</h2>
      <p className="text-body text-fg-muted">{text}</p>
      <div className="mt-auto flex flex-col gap-4 pt-4">{children}</div>
    </section>
  );
}

function ZipButton({ href, label, primary }: { href: string; label: string; primary?: boolean }) {
  return (
    <Button asChild variant={primary ? "primary" : "secondary"} className="self-start">
      <a href={href} download>
        <DownloadSimpleStrokeIcon aria-hidden="true" />
        {label}
      </a>
    </Button>
  );
}

/** ZIPs with every format (all or one family), what is in them, then the npm package, how to install on a computer and the packages for apps. */
export default function DownloadPage() {
  return (
    <main id="content" className="mx-auto w-full max-w-260 flex-1 px-5 pt-10 pb-20 md:px-8">
      <Breadcrumb aria-label={copy.docs.breadcrumb}>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <NextLink href="/">{copy.docs.home}</NextLink>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{t.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <h1 className="mt-4 text-display-mobile text-fg md:text-display">{t.title}</h1>
      <p className="mt-4 max-w-180 text-body-lg text-pretty text-fg-muted">{t.description}</p>

      <div className="mt-10 grid gap-4 md:grid-cols-6">
        <Card eyebrow={t.all.eyebrow} title={t.all.title} text={t.all.text} className="md:col-span-6">
          <ZipButton href={zipHref()} label={t.zip(t.all.title)} primary />
        </Card>
        {FAMILY_SLUGS.map((slug) => (
          <Card key={slug} eyebrow={t.family.eyebrow} title={FAMILIES[slug].name} titleClass={FAMILIES[slug].className} text={t.family.text[slug]} className="md:col-span-2">
            <ZipButton href={zipHref(slug)} label={t.zip(FAMILIES[slug].name)} />
          </Card>
        ))}
        <Card eyebrow={t.contents.eyebrow} title={t.contents.title} text={t.contents.text} className="md:col-span-6">
          <dl className="grid gap-x-8 gap-y-4 md:grid-cols-2">
            {t.contents.folders.map((folder) => (
              <div key={folder.name} className="flex flex-col gap-1 border-t border-line pt-4">
                <dt className="text-body font-semibold text-fg">{folder.name}</dt>
                <dd className="text-body text-fg-muted">{folder.text}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <Card eyebrow={t.npm.eyebrow} title={t.npm.title} text={t.npm.text} className="md:col-span-3">
          <Code code={`npm install ${SITE.package}`} language="bash" />
          <ArrowLink href={hrefOf("css")} className="text-small">
            {t.npm.docs}
          </ArrowLink>
        </Card>
        <Card eyebrow={t.install.eyebrow} title={t.install.title} text={t.install.text} className="md:col-span-3">
          <ArrowLink href={hrefOf("desktop")} className="text-small">
            {t.install.docs}
          </ArrowLink>
        </Card>
        <Card eyebrow={t.apps.eyebrow} title={t.apps.title} text={t.apps.text} className="md:col-span-6">
          <dl className="grid gap-x-8 gap-y-4 md:grid-cols-2">
            {Object.entries(t.apps.platforms).map(([slug, item]) => (
              <div key={slug} className="flex flex-col gap-1 border-t border-line pt-4">
                <dt className="font-mono text-body font-semibold wrap-anywhere text-fg">{item.name}</dt>
                <dd className="text-body text-fg-muted">{item.text}</dd>
                <dd>
                  <ArrowLink href={hrefOf(slug)} className="text-small">
                    {item.docs}
                  </ArrowLink>
                </dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
    </main>
  );
}
