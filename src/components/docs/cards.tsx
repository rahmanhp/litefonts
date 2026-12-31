import {
  BellStrokeIcon,
  CancelStrokeIcon,
  CheckCircleStrokeIcon,
  CodeStrokeIcon,
  CopyrightStrokeIcon,
  CubeStrokeIcon,
  DownloadStrokeIcon,
  FileTextStrokeIcon,
  GlobeStrokeIcon,
  HeartStrokeIcon,
  InformationStrokeIcon,
  LightbulbStrokeIcon,
  LockStrokeIcon,
  QuestionStrokeIcon,
  RocketStrokeIcon,
  ShieldCheckStrokeIcon,
  SlidersHorizontalStrokeIcon,
  StackTwoStrokeIcon,
  StarStrokeIcon,
  TextAaStrokeIcon,
  WarningStrokeIcon,
} from "@liteds/icons-react";
import type { ReactNode } from "react";
import { ArrowLink } from "@/components/home/section";
import { cn } from "@/lib/cn";
import { hrefOf } from "@/lib/nav";
import { SITE } from "@/lib/site";

const ICONS = {
  type: TextAaStrokeIcon,
  check: CheckCircleStrokeIcon,
  heart: HeartStrokeIcon,
  cancel: CancelStrokeIcon,
  shield: ShieldCheckStrokeIcon,
  copyright: CopyrightStrokeIcon,
  code: CodeStrokeIcon,
  options: SlidersHorizontalStrokeIcon,
  mix: StackTwoStrokeIcon,
  globe: GlobeStrokeIcon,
  file: FileTextStrokeIcon,
  question: QuestionStrokeIcon,
  bell: BellStrokeIcon,
  cube: CubeStrokeIcon,
  star: StarStrokeIcon,
  warning: WarningStrokeIcon,
  idea: LightbulbStrokeIcon,
  info: InformationStrokeIcon,
  lock: LockStrokeIcon,
  download: DownloadStrokeIcon,
  start: RocketStrokeIcon,
} as const;

/** Outside links, so their URLs live in one place (`src/lib/site.ts`). */
const SITE_LINKS = {
  bug: SITE.feedback.bug,
  ideas: SITE.feedback.ideas,
  questions: SITE.feedback.questions,
  tip: SITE.supportUrl,
  lite: SITE.ecosystem.lite,
  liteIcons: SITE.ecosystem.liteIcons,
  liteLogos: SITE.ecosystem.liteLogos,
} as const;

/** Cards in a grid that follows the width of the page column, not of the window: one, then two from 480px, then `cols` (2 or 3) from 640px. */
export function CardGrid({ cols = 3, children }: { cols?: 2 | 3; children: ReactNode }) {
  return (
    <div className="@container mt-5">
      <div className={cn("grid gap-3 @min-[30rem]:grid-cols-2", cols === 3 && "@sm:grid-cols-3")}>{children}</div>
    </div>
  );
}

type DocCardProps = {
  icon: keyof typeof ICONS;
  title: string;
  /** A page of the site, by its slug in `nav.ts`. */
  to?: string;
  /** A link that leaves the site. */
  site?: keyof typeof SITE_LINKS;
  /** The text of the link; it needs `to` or `site`. */
  link?: string;
  children: ReactNode;
};

/** Figma docs card: `surface`, `line` border, radius xl, a 32px icon tile in `link`, a title, a short text and an arrow link. */
export function DocCard({ icon, title, to, site, link, children }: DocCardProps) {
  const Icon = ICONS[icon];
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-line bg-surface p-4">
      <span className="mb-2 flex size-8 items-center justify-center rounded-md border border-line bg-bg text-link">
        <Icon aria-hidden="true" className="size-4" />
      </span>
      <h3 className="text-body font-medium text-fg">{title}</h3>
      <div className="text-small text-fg-muted [&>p]:mt-0 [&>p]:text-small">{children}</div>
      {link && (
        <ArrowLink href={site ? SITE_LINKS[site] : hrefOf(to!)} external={!!site} className="mt-auto pt-2 text-small">
          {link}
        </ArrowLink>
      )}
    </div>
  );
}
