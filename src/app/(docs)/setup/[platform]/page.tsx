import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlatformTabs } from "@/components/docs/platform-tabs";
import { ContentPage } from "@/components/site/content-page";
import { SETUP_ENTRIES, getSetupEntry } from "@/lib/nav";
import { pageMeta } from "@/lib/seo";

type Params = { platform: string };

// One static page per platform. `/setup` alone redirects to the picked one (vercel.json).
export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return SETUP_ENTRIES.map((entry) => ({ platform: entry.page.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const entry = getSetupEntry((await params).platform);
  return entry ? pageMeta(entry) : {};
}

export default async function SetupPage({ params }: { params: Promise<Params> }) {
  const entry = getSetupEntry((await params).platform);
  if (!entry) notFound();
  return <ContentPage entry={entry} top={<PlatformTabs />} />;
}
