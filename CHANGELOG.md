# Changelog

Written by hand before each release. The website shows the same notes at `/changelog`
(`src/content/pages/changelog.mdx`).

## [0.0.2] — 2027-01-01

A clearer website, with a guide for every platform.

- One setup page per platform: Web, Apple, Android, Windows and React Native. The site remembers the platform you
  pick.
- Every font page shows the font in real use, with code for each platform, a prompt for AI agents, Copy page and Open
  in Claude, ChatGPT, Cursor or v0.
- A page for every section: Fonts, Typography, Resources, Support and Legal.
- The menu shows Get Started, Fonts, Typography and Resources on every page.
- Addresses are shorter: `/docs/weights` is now `/weights`, and the package guides are under `/setup`. Old links lead
  to the new pages.
- Docs, font pages, Download and Changelog share one sidebar.
- Thin scroll bars show only while you scroll.
- The letters and the font files are the same as in 0.0.1, so there is no need to install the fonts again.
- On phones and tablets, search and the menu no longer open the keyboard by themselves.

## [0.0.1] — 2026-12-25

Lite Sans gets its italic.

- Lite Sans Italic in seven weights, 200 to 800, with the same characters, widths and letter options as the upright.
- The italic in every package and download: `@liteds/fonts`, `@liteds/fonts-react-native`, `LiteDSFonts` (Swift),
  `io.github.rahmanhp:liteds-fonts` (Android), `LiteDS.Fonts` (Windows) and the ZIP files.
- An `italic` parameter on `liteSans` in Swift.
- The package guides are in one group, by platform. CSS, Next.js and React, and Tailwind CSS share the Web page; old
  links still work.
- The font files carry their own version number, so computers can tell a new file from an old one.
- On Windows, Lite Sans is now `LiteSans.ttc`. Update the path if you wrote `LiteSans.ttf` in your `App.xaml`.
- Text in Lite Sans that a browser or app slanted by itself now uses the real italic after the update.

## [0.0.0] — 2026-12-25

The first release of Lite Fonts, as part of the Lite Design System.

- Lite Sans, Lite Mono and Lite Serif as variable fonts with weights 200 to 800, and italics for Mono and Serif.
- One line height for the three families, so they can share a line of text.
- The `@liteds/fonts` package with WOFF2 files split by script and a stylesheet per family.
- Packages for apps, with the fonts inside: `LiteDSFonts` (Swift), `io.github.rahmanhp:liteds-fonts` (Android),
  `LiteDS.Fonts` (Windows) and `@liteds/fonts-react-native`.
- ZIP downloads with every weight as TTF, OTF and WOFF2, plus the variable fonts, for Figma and other desktop apps.
- The website, with a page per family, a character viewer and docs.
