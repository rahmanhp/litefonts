import type { PlatformId } from "@/lib/platforms";

/**
 * The site's one nav tree. `label` is the sidebar text, `title` the H1 (falls back to `label`) and `description` the
 * lead and meta description. `ready: true` marks a page whose MDX file exists (`docs/<slug>.mdx`,
 * `setup/<slug>.mdx` or `pages/<slug>.mdx`); only ready pages are linked, so the site never links to a missing page. The sidebar, search,
 * pager, footer and sitemap all read this tree.
 */
export type NavPage = {
  slug: string;
  label: string;
  title?: string;
  description: string;
  ready?: boolean;
  /** A page without a file in `docs/` (such as Download or Lite Sans) that is listed in the sidebar. */
  href?: string;
  /** The page of the section itself, first in every section: the name in the sidebar, the header and the breadcrumb opens it. */
  lead?: boolean;
};

/** `slug` picks the icon of a group; an `open` group starts open on every page. Every group starts with its `lead` page. */
export type NavGroup = { slug: string; label: string; open?: boolean; pages: NavPage[] };

/** Docs, in sidebar order. Every page is at `/<slug>`, without a `/docs` in front; `vercel.json` leads the old links there. The section of the picked platform (SETUP) sits after the fonts. */
export const DOCS: NavGroup[] = [
  {
    slug: "start",
    label: "Get Started",
    pages: [
      { slug: "get-started", label: "Get Started", title: "Get started with Lite Fonts", description: "Add Lite Sans, Lite Mono and Lite Serif to a website, an app or your computer.", ready: true, lead: true },
      { slug: "desktop", label: "Figma and desktop", title: "Using Figma and desktop apps", description: "Install the TTF files on your computer to use them in Figma, Office and other apps.", ready: true },
      { slug: "download", label: "Download", description: "", ready: true, href: "/download" },
    ],
  },
  {
    slug: "fonts",
    label: "Fonts",
    open: true,
    pages: [
      { slug: "fonts", label: "Fonts", description: "Lite Sans for interfaces, Lite Mono for code and Lite Serif for reading. Compare the three and pick the one for the job.", ready: true, lead: true },
      { slug: "sans", label: "Lite Sans", description: "", ready: true, href: "/sans" },
      { slug: "mono", label: "Lite Mono", description: "", ready: true, href: "/mono" },
      { slug: "serif", label: "Lite Serif", description: "", ready: true, href: "/serif" },
    ],
  },
  {
    slug: "typography",
    label: "Typography",
    pages: [
      { slug: "typography", label: "Typography", description: "What the fonts can do in your text: weights and italics, letter options, mixing families and languages.", ready: true, lead: true },
      { slug: "weights", label: "Weights and italics", description: "Every family runs from 200 to 800 in one variable file, with a second one for italics.", ready: true },
      { slug: "letter-options", label: "Letter options", description: "Alternate letters and number styles built into the fonts, turned on with one line of CSS.", ready: true },
      { slug: "mixing", label: "Mixing families", description: "The three fonts share a line box, so you can combine them without changing the line height.", ready: true },
      { slug: "languages", label: "Languages", description: "All three families cover Latin, Vietnamese, Greek and Cyrillic.", ready: true },
    ],
  },
  {
    slug: "resources",
    label: "Resources",
    pages: [
      { slug: "resources", label: "Resources", description: "Everything around the fonts: where they come from, common questions, every release and the rest of the Lite ecosystem.", ready: true, lead: true },
      { slug: "credits", label: "Credits and changes", description: "Lite Fonts is built on three open fonts. This page says which ones, and what changed.", ready: true },
      { slug: "faq", label: "FAQ", title: "Questions and answers", description: "License, file sizes, Google Fonts and how Lite Fonts fits the rest of Lite.", ready: true },
      { slug: "changelog", label: "Changelog", description: "", ready: true, href: "/changelog" },
    ],
  },
  {
    slug: "support",
    label: "Support",
    pages: [{ slug: "support", label: "Support", description: "Report a bug, suggest something, ask a question or help Lite grow.", ready: true, lead: true }],
  },
  {
    slug: "legal",
    label: "Legal",
    pages: [
      { slug: "legal", label: "Legal", description: "How you can use Lite Fonts, the terms of the site and what happens with your data, in plain words.", ready: true, lead: true },
      { slug: "license", label: "License", description: "", ready: true, href: "/legal/license" },
      { slug: "terms", label: "Terms of use", description: "", ready: true, href: "/legal/terms" },
      { slug: "privacy", label: "Privacy & cookies", description: "", ready: true, href: "/legal/privacy" },
    ],
  },
];

/** The setup page of each platform: `/setup/<platform>`. The sidebar lists the one of the picked platform. */
export const SETUP: (NavPage & { slug: PlatformId })[] = [
  { slug: "web", label: "Setup", title: "Web setup", description: "Add Lite Fonts to a website with CSS, Next.js, React or Tailwind CSS, from npm or the CDN.", ready: true },
  { slug: "apple", label: "Setup", title: "iOS, iPadOS, and macOS setup", description: "Add Lite Fonts to an iPhone, iPad or Mac app with Swift Package Manager, for SwiftUI, UIKit and AppKit.", ready: true },
  { slug: "android", label: "Setup", title: "Android setup", description: "Add Lite Fonts to a Jetpack Compose app from Maven Central, or use them in Views.", ready: true },
  { slug: "windows", label: "Setup", title: "Windows setup", description: "Add Lite Fonts to a WinUI 3 app from NuGet, in XAML and C#.", ready: true },
  { slug: "react-native", label: "Setup", title: "React Native and Expo setup", description: "Load Lite Fonts in an Expo app, or link the files in an app without Expo.", ready: true },
];

/** Site pages. Their address and section are in DOCS, where they are listed by `slug`. */
export const PAGES: NavPage[] = [
  { slug: "download", label: "Download", description: "TTF, OTF and variable files of Lite Sans, Lite Mono and Lite Serif, upright and italic, for Figma, Office and other desktop apps, and packages for websites, iOS, Android, Windows and React Native.", ready: true },
  { slug: "license", label: "License", description: "The fonts are free and open under the SIL Open Font License. The website and its code are not.", ready: true },
  { slug: "terms", label: "Terms of use", description: "These terms cover the Lite Fonts website. The License page covers the fonts.", ready: true },
  { slug: "privacy", label: "Privacy & cookies", description: "Lite Fonts collects as little as possible: no account, no ads and no tracking cookies.", ready: true },
  { slug: "changelog", label: "Changelog", description: "What changed in Lite Fonts, newest first. Versions follow Semantic Versioning.", ready: true },
];
