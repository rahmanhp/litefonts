import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentPage } from "@/components/site/content-page";
import { DOCS_PAGES, getDocEntry } from "@/lib/nav";
import { pageMeta } from "@/lib/seo";

type Params = { slug: string };

// Every docs page is prerendered at build time; any other path is a 404.
export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return DOCS_PAGES.map((entry) => ({ slug: entry.page.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const entry = getDocEntry((await params).slug);
  return entry ? pageMeta(entry) : {};
}

export default async function DocsPage({ params }: { params: Promise<Params> }) {
  const entry = getDocEntry((await params).slug);
  if (!entry) notFound();
  return <ContentPage entry={entry} />;
}
