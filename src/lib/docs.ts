import fs from "node:fs";
import path from "node:path";
import { slug } from "github-slugger";
import type { PageNavItem } from "@liteds/react/page-nav";
import type { ReactNode } from "react";
import { isValidElement } from "react";

/** Stands for the current version in the code of a docs page, so install snippets never go stale. */
export const VERSION_MARK = "%VERSION%";

/** Plain text of rendered MDX children, for heading ids. */
export function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

/** The id of a section heading; the MDX `h2` and "On this page" both use it, so links always match. */
export function headingId(text: string) {
  return slug(text);
}

/**
 * Server only, at build time: the `## ` headings of an MDX file (`docs/react`, `pages/license`), for "On this page"
 * and search. Markdown inside a heading (code, emphasis, links) is reduced to its text.
 */
export function getHeadings(file: string): PageNavItem[] {
  const source = fs.readFileSync(path.join(process.cwd(), "src/content", `${file}.mdx`), "utf-8");
  const withoutCode = source.replace(/```[\s\S]*?```/g, "");
  return [...withoutCode.matchAll(/^## (.+)$/gm)].map(([, raw]) => {
    const label = raw
      .replace(/`([^`]*)`/g, "$1")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/[*_]/g, "")
      .trim();
    return { id: headingId(label), label };
  });
}
