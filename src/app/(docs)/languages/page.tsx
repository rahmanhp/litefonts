import { ContentPage } from "@/components/site/content-page";
import { getDocEntry } from "@/lib/nav";
import { pageMeta } from "@/lib/seo";

const entry = getDocEntry("languages")!;

export const metadata = pageMeta(entry);

export default function Page() {
  return <ContentPage entry={entry} />;
}
