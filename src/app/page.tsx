import { Hero } from "@/components/home/hero";
import { CallToAction, Ecosystem, Families, Together, Try, Use } from "@/components/home/sections";
import { en as copy } from "@/content/en";
import { SITE } from "@/lib/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", name: SITE.name, url: SITE.url, description: copy.meta.description },
    { "@type": "Organization", name: SITE.name, url: SITE.url, parentOrganization: { "@type": "Organization", name: "Lite Design System", url: SITE.ecosystem.lite } },
  ],
};

export default function Home() {
  return (
    <main id="content">
      <Hero />
      <Try />
      <Families />
      <Together />
      <Use />
      <Ecosystem />
      <CallToAction />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </main>
  );
}
