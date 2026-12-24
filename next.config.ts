import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Docs and legal pages are MDX files compiled at build time into Server Components (no MDX runtime in the browser).
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  // The three web guides of 0.0.0 are sections of one page now.
  redirects: async () => [
    { source: "/docs/css", destination: "/docs/web", permanent: true },
    { source: "/docs/react", destination: "/docs/web#nextjs-and-react", permanent: true },
    { source: "/docs/tailwind", destination: "/docs/web#tailwind-css", permanent: true },
  ],
};

// Plugins are named by package (not imported) so the options stay serializable for Turbopack.
const withMDX = createMDX({
  options: { remarkPlugins: [["remark-gfm"]] },
});

export default withMDX(nextConfig);
