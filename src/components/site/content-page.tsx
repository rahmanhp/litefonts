import { notFound } from "next/navigation";
import type { ComponentProps, ReactNode } from "react";
import { CONTENT } from "@/content";
import { getHeadings } from "@/lib/docs";
import { GET_STARTED, type NavEntry } from "@/lib/nav";
import { InlineCode } from "@/mdx-components";
import { PageShell } from "./page-shell";

/** A page written in MDX: docs, setup, License, Terms, Privacy and Changelog. `top` goes under the lead. */
export async function ContentPage({ entry, top }: { entry: NavEntry; top?: ReactNode }) {
  const load = CONTENT[entry.file];
  if (!load) notFound();
  const { default: Content } = await load();
  const { group, href, page } = entry;
  // As in Lite: the section, a link when it has a page. A page that is its own section, such as Get Started, has none.
  const crumbs = group && !page.lead ? [{ label: group, href: group === GET_STARTED.group ? GET_STARTED.href : undefined }] : [];

  return (
    <PageShell href={href} title={page.title ?? page.label} name={entry.kind === "docs" || entry.kind === "setup" ? page.label : undefined} description={page.description} crumbs={crumbs} top={top} headings={getHeadings(entry.file)}>
      <div className="mt-12">
        {/* Inline code links to its docs page, but never to the page it is on. */}
        <Content components={{ code: (props: ComponentProps<"code">) => <InlineCode {...props} currentHref={href} /> }} />
      </div>
    </PageShell>
  );
}
