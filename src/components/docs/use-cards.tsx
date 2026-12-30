import { ArrowRightStrokeIcon, CheckCircleStrokeIcon } from "@liteds/icons-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** "When to use": what a font is for beside what to pick instead (`UseCard` with `Check` or `Instead` lines). */
export function UseCards({ children }: { children: ReactNode }) {
  return <div className="mt-5 grid gap-4 sm:grid-cols-2">{children}</div>;
}

export function UseCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl bg-surface p-5">
      <h3 className="text-h6 text-fg">{title}</h3>
      <ul className="mt-3 flex flex-col gap-3 text-small text-fg-muted">{children}</ul>
    </section>
  );
}

function Line({ icon: Icon, tone, children }: { icon: typeof ArrowRightStrokeIcon; tone: string; children: ReactNode }) {
  return (
    <li className="flex gap-2.5">
      <Icon aria-hidden="true" className={cn("mt-[calc((1lh-1.125rem)/2)] size-4.5 shrink-0", tone)} />
      <span className="min-w-0">{children}</span>
    </li>
  );
}

export const Check = ({ children }: { children: ReactNode }) => <Line icon={CheckCircleStrokeIcon} tone="text-success">{children}</Line>;
export const Instead = ({ children }: { children: ReactNode }) => <Line icon={ArrowRightStrokeIcon} tone="text-link">{children}</Line>;
