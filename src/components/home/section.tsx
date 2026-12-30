import { ArrowRightStrokeIcon } from "@liteds/icons-react";
import NextLink from "@/components/site/link";
import type { ReactNode } from "react";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";

/** Page gutters of the Home (Figma: 80px at 1440, 32px on tablets, 20px on phones), centered at 1440px. */
export const GUTTER = "mx-auto w-full max-w-360 px-5 md:px-8 xl:px-20";

/** Section titles: Display/Section, one size per breakpoint. */
export const SECTION_TITLE =
  "text-display-section-mobile text-balance md:text-display-section-tablet lg:text-display-section-laptop xl:text-display-section";

/** A Home section (Figma `Section / …`): 128px above, then eyebrow, title and lead, then the content 48px below. */
export function HomeSection({
  id,
  eyebrow,
  title,
  lead,
  aside,
  children,
  className,
}: {
  id: string;
  eyebrow: string;
  title: string;
  lead?: string;
  /** Shown at the end of the heading row above 1024px (a link or tabs), under the heading below it. */
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section aria-labelledby={`${id}-title`} className={cn(GUTTER, "flex flex-col gap-12 pt-24 lg:pt-32", className)}>
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex max-w-190 flex-col gap-4">
          <p className="text-small font-medium text-link">{eyebrow}</p>
          <h2 id={`${id}-title`} className={SECTION_TITLE}>
            {title}
          </h2>
          {lead && <p className="text-body-lg text-pretty text-fg-muted">{lead}</p>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}

/** "Read more →" style link in `link`; renders nothing until its page exists (`href` null). */
export function ArrowLink({ href, children, external, className }: { href: string | null; children: ReactNode; external?: boolean; className?: string }) {
  if (!href) return null;
  const classes = cn("inline-flex items-center gap-1.5 self-start rounded-sm text-body font-medium text-link hover:underline [&_svg]:size-4", className);
  const content = (
    <>
      {children}
      <ArrowRightStrokeIcon aria-hidden="true" />
    </>
  );
  return external ? (
    <a href={href} target="_blank" rel="noopener" className={classes}>
      {content}
      <span className="sr-only"> {copy.newTab}</span>
    </a>
  ) : (
    <NextLink href={href} className={classes}>
      {content}
    </NextLink>
  );
}

/** A 40px tile with a `link` icon (Figma card icons). */
export function IconTile({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("flex size-12 items-center justify-center rounded-lg border border-line bg-bg text-link [&_svg]:size-5", className)}>
      {children}
    </span>
  );
}
