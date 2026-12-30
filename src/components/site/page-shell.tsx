import { ArrowLeftStrokeIcon, ArrowRightStrokeIcon } from "@liteds/icons-react";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@liteds/react/breadcrumb";
import { PageNav, type PageNavItem } from "@liteds/react/page-nav";
import { Fragment, type ReactNode } from "react";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { type PagerItem, getPager } from "@/lib/nav";
import { SITE } from "@/lib/site";
import NextLink from "./link";
import { SlidingNav } from "./motion";
import { PlatformLink } from "./platform-link";

/** Figma docs Pager: a `line` card per direction with a caption and the page name in `link`. */
function PagerLink({ item, direction, alone }: { item: PagerItem; direction: "prev" | "next"; alone: boolean }) {
  const prev = direction === "prev";
  const Icon = prev ? ArrowLeftStrokeIcon : ArrowRightStrokeIcon;
  return (
    <PlatformLink
      href={item.href}
      rel={direction}
      className={cn(
        "group flex items-center justify-between gap-3 rounded-lg border border-line px-5 py-4 transition-colors hover:border-line-strong hover:bg-surface",
        !prev && "flex-row-reverse",
        alone && "sm:col-span-2",
      )}
    >
      <Icon aria-hidden="true" className={cn("size-5 shrink-0 text-fg-subtle transition-[color,translate] group-hover:text-fg-muted", prev ? "group-hover:-translate-x-0.5" : "group-hover:translate-x-0.5")} />
      <span className={cn("flex flex-col gap-0.5", prev ? "items-end text-right" : "items-start text-left")}>
        <span className="text-caption text-fg-muted">{prev ? copy.docs.pager.prev : copy.docs.pager.next}</span>
        <span className="text-body font-medium text-link">{item.label}</span>
      </span>
    </PlatformLink>
  );
}

type PageShellProps = {
  href: string;
  title: string;
  /** What the breadcrumb calls the page, when that is not its title. */
  name?: string;
  /** The font of the title on the page of a font. */
  titleClass?: string;
  description?: string;
  /** Links between Home and this page. One without `href` is only a name. */
  crumbs?: { label: string; href?: string }[];
  /** At the end of the title's row. */
  action?: ReactNode;
  /** Under the lead: the platform tabs and the page's buttons. */
  top?: ReactNode;
  /** "On this page". Without it the page is wider and has no side column. */
  headings?: PageNavItem[];
  children: ReactNode;
};

/**
 * The frame of every page with the sidebar: breadcrumb, H1 and lead, the content, Previous and Next, and "On this page" with
 * "Give feedback" beside it above 1024px (a floating card below).
 */
export function PageShell({ href, title, name, titleClass, description, crumbs = [], action, top, headings = [], children }: PageShellProps) {
  const { prev, next } = getPager(href);
  const rail = headings.length > 0;
  return (
    <div className="flex justify-center px-5 pt-8 pb-32 md:px-8 wide:gap-16 wide:px-16 wide:pt-12 wide:pb-24">
      <main id="content" className={cn("w-full min-w-0", rail ? "wide:max-w-190" : "wide:max-w-260")}>
        <header className="flex flex-col gap-4">
          <Breadcrumb aria-label={copy.docs.breadcrumb}>
            <BreadcrumbList>
              {[{ label: copy.docs.home, href: "/" }, ...crumbs].map((crumb) => (
                <Fragment key={crumb.label}>
                  <BreadcrumbItem>
                    {crumb.href ? (
                      <BreadcrumbLink asChild>
                        <NextLink href={crumb.href}>{crumb.label}</NextLink>
                      </BreadcrumbLink>
                    ) : (
                      crumb.label
                    )}
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                </Fragment>
              ))}
              <BreadcrumbItem>
                <BreadcrumbPage>{name ?? title}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <h1 className={cn("text-display-mobile text-balance text-fg md:text-display", titleClass)}>{title}</h1>
            {action}
          </div>
          {description && <p className="text-body-lg text-pretty text-fg-muted">{description}</p>}
          {top && <div className="mt-2 flex flex-col gap-4">{top}</div>}
        </header>

        {children}

        {(prev || next) && (
          <nav aria-label={copy.docs.pager.label} className="mt-12 grid gap-4 sm:grid-cols-2">
            {prev && <PagerLink item={prev} direction="prev" alone={!next} />}
            {next && <PagerLink item={next} direction="next" alone={!prev} />}
          </nav>
        )}
      </main>

      {rail && (
        <div className="contents wide:block wide:w-50 wide:shrink-0">
          <div className="wide:sticky wide:top-28 wide:flex wide:flex-col wide:gap-4">
            <SlidingNav>
              <PageNav items={headings} label={copy.docs.onThisPage} />
            </SlidingNav>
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
