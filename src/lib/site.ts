/** Site-wide facts. New names use the `liteds` prefix (npm `@liteds/*`, storage keys `liteds:`). */
export const SITE = {
  name: "Lite Fonts",
  url: "https://litefonts.vercel.app",
  author: "Rahman Haryanto",
  /** BCP 47 language of the site: English only for now. */
  locale: "en-US",
  lang: "en",
  version: "0.0.2",
  /** Date of the latest push to `main` (YYYY-MM-DD, Asia/Jakarta). Updated on every release; see DEVELOPMENT.md. */
  releaseDate: "2027-01-01",
  /** "Support with PayPal" (PayPal.me, so no email address is published). */
  supportUrl: "https://paypal.me/rahmanhape",
  repo: "https://github.com/rahmanhp/litefonts",
  /** Feedback goes to the Issues (form picker) and Discussions of this product's own GitHub repo. */
  feedback: {
    issues: "https://github.com/rahmanhp/litefonts/issues/new/choose",
    discussions: "https://github.com/rahmanhp/litefonts/discussions",
    bug: "https://github.com/rahmanhp/litefonts/issues/new?template=bug.yml",
    questions: "https://github.com/rahmanhp/litefonts/discussions/categories/q-a",
    ideas: "https://github.com/rahmanhp/litefonts/discussions/categories/ideas",
  },
  /** The other members of the Lite ecosystem. */
  ecosystem: {
    lite: "https://litedesignsystem.vercel.app",
    liteIcons: "https://liteicons.vercel.app",
    liteLogos: "https://litelogos.vercel.app",
  },
  package: "@liteds/fonts",
  npm: "https://www.npmjs.com/package/@liteds/fonts",
  cdn: "https://cdn.jsdelivr.net/npm/@liteds/fonts",
} as const;

/** Absolute URL for a path on the site ("/" stays the bare origin, like the canonical). */
export function absoluteUrl(path = "/") {
  return path === "/" ? SITE.url : `${SITE.url}${path}`;
}
