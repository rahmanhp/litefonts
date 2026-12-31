# Project Requirements Document — Lite Fonts

## 1. Overview

Lite Fonts is three free variable font families, **Lite Sans**, **Lite Mono** and **Lite Serif**, with a website to try,
inspect and download them, and packages for the web and apps. It is part of the Lite ecosystem with Lite Design System, Lite
Icons and Lite Logos: same author, same quality bar, same tooling. Public repo, single author (Rahman HP).

The families are modified versions of Manrope, JetBrains Mono and Literata. What makes them one set: a shared line box,
x-heights close together, the same weights and the same details, so they can stand in one line of text.

**License.** The fonts and their packages are under the SIL Open Font License 1.1, like the fonts they come from. The website
and the build scripts are public to read, not open source.

## 2. Tech Stack

| Aspect | Choice |
|---|---|
| Fonts | Python with fontTools (`scripts/*.py`), checked with HarfBuzz and the OpenType Sanitizer |
| Website | Next.js (App Router) + TypeScript, a static export (`out/`), docs in MDX compiled at build time |
| Styling | Lite: `@liteds/css` (tokens through Tailwind CSS v4), `@liteds/react`, `@liteds/icons-react`, set in Lite Fonts |
| Theming | Light and Dark, following the system until the visitor picks one |
| Storage | In the browser only: `liteds:theme`, `liteds:package-manager` and the cookie `liteds-platform` |
| Testing | Vitest (unit), Playwright + axe-core (end-to-end, accessibility), native tests on macOS, iOS, Android and Windows |
| Hosting | Vercel (project `litefonts`; litefonts.vercel.app) |
| Cost | $0: free tiers only; no database or server |

## 3. Goals

- Give designers and developers three fonts that work together in interfaces, code and long text.
- Make them easy to use everywhere: npm, CDN, Swift, Android, Windows, React Native, and files for Figma and desktop apps.
- Let people judge a font before they install it: real use, every character, every weight.
- Fast, accessible (WCAG 2.1 AA) and easy to find in search.

## 4. Users

- **Developers:** install a package, copy the code or a prompt for their platform.
- **Designers:** download the files for Figma and desktop apps, look up characters and letter options.
- **Writers and publishers:** Lite Serif for articles and long reads.

## 5. Features

### 5.1 The families

- Lite Sans, Lite Mono and Lite Serif, weights 200 to 800, upright and italic. Lite Serif also has an optical size axis.
- Latin, Greek and Cyrillic, plus interface symbols. Letter options as OpenType features (`zero`, `ss01`, `ss02`, `tnum`).
- One line box for the three families; the widths of the base fonts stay as they are (`scripts/check.py` guards both).

### 5.2 Website

- **Home** (`/`): the three families at a glance.
- **Font pages** (`/sans`, `/mono`, `/serif`): a preview in real use with its own Light and Dark button, code per platform,
  when to use it, a type tester, a character viewer, weights, letter options, and a prompt for AI agents. Copy the prompt, the
  code or the page, open it in an AI app, or share it.
- **Setup** (`/setup/<platform>`): one guide each for Web, Apple platforms, Android, Windows and React Native. The site
  remembers the platform a visitor picks.
- **Get Started** (`/get-started`).
- **Sections**, each with a page of its own: Get Started, Fonts (`/fonts`, compares the families), Typography (`/typography`),
  Resources (`/resources`), Support (`/support`: bugs, ideas, questions, security, the PayPal link) and Legal (`/legal`).
- **Docs** (each at its own short address, such as `/weights`): Figma and desktop, weights, letter options, languages, mixing the families, credits, FAQ.
- **Download** (`/download`), Changelog, and License, Terms of use and Privacy & cookies under `/legal/…`.
- One sidebar for all of these (the header has the first four sections on every page), search with `⌘K` / `Ctrl K`, and a real 404. How the site looks and behaves follows the
  [website standard](https://github.com/rahmanhp/lite/blob/dev/docs/WEBSITE-STANDARD.md) of Lite.

### 5.3 Packages

| Package | For |
|---|---|
| `@liteds/fonts` (npm, CDN) | Websites: WOFF2 split by script, a stylesheet per family |
| `@liteds/fonts-react-native` (npm) | React Native and Expo |
| `LiteDSFonts` (Swift Package Manager) | iOS, iPadOS and macOS |
| `io.github.rahmanhp:liteds-fonts` (Maven Central) | Android |
| `LiteDS.Fonts` (NuGet) | Windows (WinUI 3) |

ZIP files hold every weight as TTF, OTF and WOFF2, plus the variable fonts.

## 6. Non-functional requirements

- **Performance:** every page is a static file; a page loads only the scripts of a font that its text needs.
- **Accessibility:** WCAG 2.1 AA, axe in CI, full keyboard access, reduced motion.
- **SEO:** metadata per page, canonical, sitemap, robots, one share image, IndexNow. See [docs/SEO.md](docs/SEO.md).
- **Privacy:** no tracking cookies, anonymous counts only, nothing that a visitor types leaves the browser.
- **Responsive:** 1440, 1024, 768 and 375px, Light and Dark. No page scrolls sideways.

## 7. Out of scope (for now)

- Scripts other than Latin, Greek and Cyrillic; more families; condensed or wide versions.
- User accounts, uploads, a font editor, a database.

## 8. Versioning

- Website, npm and native packages share one version, Conventional Commits, release and deploy as in Lite. See
  [CHANGELOG.md](CHANGELOG.md).
