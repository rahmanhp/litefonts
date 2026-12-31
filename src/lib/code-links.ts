import { hrefOf } from "@/lib/nav";

/**
 * Inline code in the docs that links to where it is documented. Matched on the whole code text, so write the name
 * alone (`@liteds/fonts`) to get the link. Pages that are not ready are never linked (`hrefOf`).
 */
const CODE_LINKS: Record<string, string> = {
  "@liteds/fonts": "web",
  "@liteds/fonts-react-native": "react-native",
  LiteDSFonts: "apple",
  "io.github.rahmanhp:liteds-fonts": "android",
  "LiteDS.Fonts": "windows",
  ss01: "letter-options",
  ss02: "letter-options",
  zero: "letter-options",
};

/** Where an inline code text links to, or `null`; a page never links to itself. */
export function codeHref(text: string, currentHref?: string) {
  const slug = CODE_LINKS[text];
  const href = slug === undefined ? null : hrefOf(slug);
  return href && href !== currentHref ? href : null;
}
