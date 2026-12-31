import type { Metadata } from "next";
import { ContentPage } from "@/components/site/content-page";
import { GET_STARTED } from "@/lib/nav";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta(GET_STARTED);

export default function GetStartedPage() {
  return <ContentPage entry={GET_STARTED} />;
}
