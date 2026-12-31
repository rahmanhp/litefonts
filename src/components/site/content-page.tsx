import { notFound } from "next/navigation";
import type { ComponentProps, ReactNode } from "react";
import { CONTENT } from "@/content";
import { en as copy } from "@/content/en";
import { getHeadings } from "@/lib/docs";
import { DOCS_HOME, type NavEntry } from "@/lib/nav";
import { InlineCode } from "@/mdx-components";
import { PageShell } from "./page-shell";

const docs = { label: copy.docs.docs, href: DOCS_HOME };

/** A page written in MDX: docs, setup, License, Terms, Privacy and Changelog. `top` goes under the lead. */
export async function ContentPage({ entry, top }: { entry: NavEntry; top?: ReactNode }) {
  const load = CONTENT[entry.file];
  if (!load) notFound();
  const { default: Content } = await load();
  const { href, kind, page } = entry;
  // The platform is not in the breadcrumb of a setup page: its tabs are right under the title.
  const crumbs = href === DOCS_HOME ? [{ label: docs.label }] : kind === "page" ? [] : [docs];

  return (
    <PageShell href={href} title={page.title ?? page.label} name={kind === "setup" ? page.label : undefined} description={page.description} crumbs={crumbs} top={top} headings={getHeadings(entry.file)}>
      <div className="mt-12">
        {/* Inline code links to its docs page, but never to the page it is on. */}
        <Content components={{ code: (props: ComponentProps<"code">) => <InlineCode {...props} currentHref={href} /> }} />
      </div>
    </PageShell>
  );
}
