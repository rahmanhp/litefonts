# Changelog

Written by hand before each release. The website shows the same notes at `/changelog`
(`src/content/pages/changelog.mdx`).

## [0.0.0] — Unreleased

The first release of Lite Fonts, as part of the Lite Design System.

- Lite Sans, Lite Mono and Lite Serif as variable fonts with weights 200 to 800, and italics for Mono and Serif.
- One line height for the three families, so they can share a line of text.
- The `@liteds/fonts` package with WOFF2 files split by script and a stylesheet per family.
- Packages for apps, with the fonts inside: `LiteDSFonts` (Swift), `io.github.rahmanhp:liteds-fonts` (Android),
  `LiteDS.Fonts` (Windows) and `@liteds/fonts-react-native`.
- ZIP downloads with every weight as TTF, OTF and WOFF2, plus the variable fonts, for Figma and other desktop apps.
- The website, with a page per family, a character viewer and docs.
