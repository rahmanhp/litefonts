import type { Metadata } from "next";
import { en as copy } from "@/content/en";
import type { NavEntry } from "./nav";
import { SITE, absoluteUrl } from "./site";

/** The one share image of the site (`src/app/og.png/route.tsx`). */
export const SHARE_IMAGE = { url: "/og.png", width: 1200, height: 630, type: "image/png", alt: copy.meta.title };

/** Title, description, canonical and share cards of a page. */
export function pageSocial(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: `${title} · ${SITE.name}`, description, url: absoluteUrl(path), siteName: SITE.name, type: "website", images: [SHARE_IMAGE] },
    twitter: { card: "summary_large_image", title: `${title} · ${SITE.name}`, description, images: [SHARE_IMAGE] },
  };
}

export function pageMeta(entry: NavEntry): Metadata {
  return pageSocial(entry.page.title ?? entry.page.label, entry.page.description || copy.meta.description, entry.href);
}
