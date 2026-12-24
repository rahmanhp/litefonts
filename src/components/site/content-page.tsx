import { ArrowLeftStrokeIcon, ArrowRightStrokeIcon } from "@liteds/icons-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@liteds/react/breadcrumb";
import { PageNav } from "@liteds/react/page-nav";
import NextLink from "next/link";
import { notFound } from "next/navigation";
import type { ComponentProps, ReactNode } from "react";
import { CONTENT } from "@/content";
import { en as copy } from "@/content/en";
import { getHeadings } from "@/lib/docs";
import { type NavEntry, getPager } from "@/lib/nav";
import { SITE } from "@/lib/site";
import { InlineCode } from "@/mdx-components";

/** Figma docs Pager: a `line` card per direction with a caption and the page name in `link`. */
function PagerLink({ entry, direction, alone }: { entry: NavEntry; direction: "prev" | "next"; alone: boolean }) {
  const prev = direction === "prev";
  const Icon = prev ? ArrowLeftStrokeIcon : ArrowRightStrokeIcon;
  return (
    <NextLink
      href={entry.href}
      rel={direction}
      className={`group flex items-center justify-between gap-3 rounded-lg border border-line px-5 py-4 transition-colors hover:border-line-strong hover:bg-surface ${prev ? "" : "flex-row-reverse"} ${alone ? "sm:col-span-2" : ""}`}
    >
      <Icon aria-hidden="true" className="size-5 shrink-0 text-fg-subtle transition-colors group-hover:text-fg-muted" />
      <span className={`flex flex-col gap-0.5 ${prev ? "items-end text-right" : "items-start text-left"}`}>
        <span className="text-caption text-fg-muted">{prev ? copy.docs.pager.prev : copy.docs.pager.next}</span>
        <span className="text-body font-medium text-link">{entry.page.label}</span>
      </span>
    </NextLink>
  );
}

/**
 * A docs or legal page (Figma Application Docs, License, Terms, Privacy, Changelog): breadcrumb, H1 and lead, the MDX
 * content, the pager, and "On this page" with "Give feedback" beside it above 1024px (a floating card below).
 */
export async function ContentPage({ entry, children }: { entry: NavEntry; children?: ReactNode }) {
  const load = CONTENT[entry.file];
  if (!load) notFound();
  const { default: Content } = await load();
  const headings = getHeadings(entry.file);
  const { prev, next } = getPager(entry);
  const title = entry.page.title ?? entry.page.label;

  return (
    <div className="flex justify-center px-5 pt-8 pb-32 md:px-8 wide:gap-16 wide:px-16 wide:pt-12 wide:pb-24">
      <main id="content" className="w-full min-w-0 wide:max-w-190">
        <header className="flex flex-col gap-4">
          <Breadcrumb aria-label={copy.docs.breadcrumb}>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <NextLink href="/">{copy.docs.home}</NextLink>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              {entry.kind === "docs" && entry.href !== "/docs" && (
                <>
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <NextLink href="/docs">{copy.docs.docs}</NextLink>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                </>
              )}
              {entry.href === "/docs" && (
                <>
                  <BreadcrumbItem>{copy.docs.docs}</BreadcrumbItem>
                  <BreadcrumbSeparator />
                </>
              )}
              <BreadcrumbItem>
                <BreadcrumbPage>{title}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <h1 className="text-display-mobile text-balance text-fg md:text-display">{title}</h1>
          {entry.page.description && <p className="text-body-lg text-pretty text-fg-muted">{entry.page.description}</p>}
        </header>

        <div className="mt-12">
          {/* Inline code links to its docs page, but never to the page it is on. */}
          <Content components={{ code: (props: ComponentProps<"code">) => <InlineCode {...props} currentHref={entry.href} /> }} />
          {children}
        </div>

        {(prev || next) && (
          <nav aria-label={copy.docs.pager.label} className="mt-12 grid gap-4 sm:grid-cols-2">
            {prev && <PagerLink entry={prev} direction="prev" alone={!next} />}
            {next && <PagerLink entry={next} direction="next" alone={!prev} />}
          </nav>
        )}
      </main>

      {headings.length > 0 && (
        <div className="contents wide:block wide:w-50 wide:shrink-0">
          <div className="wide:sticky wide:top-28 wide:flex wide:flex-col wide:gap-4">
            <PageNav items={headings} label={copy.docs.onThisPage} />
            <div className="hidden flex-col items-start gap-2 wide:flex">
              <a href={SITE.feedback.issues} target="_blank" rel="noopener" className="rounded-sm text-small text-link hover:underline">
                {copy.docs.feedback}
                <span className="sr-only"> {copy.newTab}</span>
              </a>
              <a href={SITE.feedback.discussions} target="_blank" rel="noopener" className="rounded-sm text-small text-link hover:underline">
                {copy.docs.discussions}
                <span className="sr-only"> {copy.newTab}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
