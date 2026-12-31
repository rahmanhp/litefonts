import { getHeadings } from "@/lib/docs";
import { en as copy } from "@/content/en";
import { FAMILY_SLUGS } from "@/lib/fonts";
import { FONTS, OWN_DOCS, PAGE_ENTRIES, SETUP_ENTRIES } from "@/lib/nav";

/** Every page with its `## ` sections, for the search. A static file it loads when it opens, so pages don't carry the list. */
export const dynamic = "force-static";

export type SearchPage = { label: string; trail: string; href: string; sections: { id: string; label: string }[] };

export function GET() {
  const pages: SearchPage[] = [
    ...FAMILY_SLUGS.map((slug) => ({ label: copy.families[slug].title, trail: FONTS.label, href: `/${slug}`, sections: [] })),
    ...SETUP_ENTRIES.map((entry) => ({ label: entry.page.title!, trail: copy.docs.setup, href: entry.href, sections: getHeadings(entry.file) })),
    ...[...OWN_DOCS, ...PAGE_ENTRIES].map((entry) => ({
      label: entry.page.title ?? entry.page.label,
      // The section it is in; the page of a section has none.
      trail: entry.page.lead ? "" : entry.group!.label,
      href: entry.href,
      sections: entry.page.slug === "download" ? [] : getHeadings(entry.file),
    })),
  ];
  return Response.json(pages);
}
