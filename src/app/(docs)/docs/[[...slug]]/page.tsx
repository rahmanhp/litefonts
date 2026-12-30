import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentPage } from "@/components/site/content-page";
import { OWN_DOCS, getDocEntry } from "@/lib/nav";
import { pageMeta } from "@/lib/seo";

type Params = { slug?: string[] };

// Every docs page is prerendered at build time; any other path is a 404.
export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return OWN_DOCS.map((entry) => ({ slug: entry.page.slug ? [entry.page.slug] : [] }));
}

function entryFor({ slug = [] }: Params) {
  return slug.length > 1 ? null : getDocEntry(slug[0] ?? "");
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const entry = entryFor(await params);
  return entry ? pageMeta(entry) : {};
}

export default async function DocsPage({ params }: { params: Promise<Params> }) {
  const entry = entryFor(await params);
  if (!entry) notFound();
  return <ContentPage entry={entry} />;
}
