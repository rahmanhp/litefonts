import {
  CancelStrokeIcon,
  CheckCircleStrokeIcon,
  CodeStrokeIcon,
  CopyrightStrokeIcon,
  HeartStrokeIcon,
  ShieldCheckStrokeIcon,
  TextAaStrokeIcon,
} from "@liteds/icons-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const ICONS = {
  type: TextAaStrokeIcon,
  check: CheckCircleStrokeIcon,
  heart: HeartStrokeIcon,
  cancel: CancelStrokeIcon,
  shield: ShieldCheckStrokeIcon,
  copyright: CopyrightStrokeIcon,
  code: CodeStrokeIcon,
} as const;

/** Cards in a responsive grid: one column on phones, `cols` from 640px in the content column. */
export function CardGrid({ cols = 3, children }: { cols?: 2 | 3; children: ReactNode }) {
  return <div className={cn("mt-5 grid gap-3 sm:grid-cols-2", cols === 3 && "sm:grid-cols-3")}>{children}</div>;
}

/** Figma docs card: `surface`, `line` border, radius xl, a 32px icon tile in `link`, a title and a short text. */
export function DocCard({ icon, title, children }: { icon: keyof typeof ICONS; title: string; children: ReactNode }) {
  const Icon = ICONS[icon];
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-line bg-surface p-4">
      <span className="mb-2 flex size-8 items-center justify-center rounded-md border border-line bg-bg text-link">
        <Icon aria-hidden="true" className="size-4" />
      </span>
      <h3 className="text-body font-medium text-fg">{title}</h3>
      <div className="text-small text-fg-muted [&>p]:mt-0 [&>p]:text-small">{children}</div>
    </div>
  );
}
