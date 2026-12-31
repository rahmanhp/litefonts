import { getHeadings } from "@/lib/docs";
import { en as copy } from "@/content/en";
import { FAMILY_SLUGS } from "@/lib/fonts";
import { OWN_DOCS, PAGE_ENTRIES, SETUP_ENTRIES } from "@/lib/nav";

/** Every page with its `## ` sections, for the search. A static file it loads when it opens, so pages don't carry the list. */
export const dynamic = "force-static";

export type SearchPage = { label: string; trail: string; href: string; sections: { id: string; label: string }[] };

const t = copy.site;

export function GET() {
  const pages: SearchPage[] = [
    ...FAMILY_SLUGS.map((slug) => ({ label: copy.families[slug].title, trail: t.search.fonts, href: `/${slug}`, sections: [] })),
    ...SETUP_ENTRIES.map((entry) => ({ label: entry.page.title!, trail: copy.docs.setup, href: entry.href, sections: getHeadings(entry.file) })),
    ...OWN_DOCS.map((entry) => ({
      label: entry.page.title ?? entry.page.label,
      trail: entry.page.lead ? copy.docs.docs : `${copy.docs.docs} › ${entry.group}`,
      href: entry.href,
      sections: getHeadings(entry.file),
    })),
    ...PAGE_ENTRIES.map((entry) => ({
      label: entry.page.title ?? entry.page.label,
      trail: ["changelog", "download"].includes(entry.page.slug) ? copy.docs.docs : t.footer.columns.legal,
      href: entry.href,
      sections: entry.page.slug === "download" ? [] : getHeadings(entry.file),
    })),
  ];
  return Response.json(pages);
}
