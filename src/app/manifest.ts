import type { MetadataRoute } from "next";
import { en as copy } from "@/content/en";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name,
    short_name: SITE.name,
    description: copy.meta.description,
    start_url: "/",
    lang: SITE.lang,
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0a0a0a",
    // The Lite mark (Light), as on Lite: PNGs for the browsers and home screens that don't take an SVG icon.
    icons: [
      { src: "/favicon-light.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
