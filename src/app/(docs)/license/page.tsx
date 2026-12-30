import { ContentPage } from "@/components/site/content-page";
import { getPageEntry } from "@/lib/nav";
import { pageMeta } from "@/lib/seo";

const entry = getPageEntry("license")!;

export const metadata = pageMeta(entry);

export default function Page() {
  return <ContentPage entry={entry} />;
}
