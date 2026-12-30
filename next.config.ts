import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Docs and legal pages are MDX files compiled at build time into Server Components (no MDX runtime in the browser).
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  // Every page is a plain file in `out/`: Vercel serves it from the CDN, without a function or the ISR store behind it
  // (docs/VERCEL-LIMITS.md). Redirects therefore live in vercel.json.
  output: "export",
};

// Plugins are named by package (not imported) so the options stay serializable for Turbopack.
const withMDX = createMDX({
  options: { remarkPlugins: [["remark-gfm"]] },
});

export default withMDX(nextConfig);
