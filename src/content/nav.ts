/**
 * The site's one nav tree. `label` is the sidebar text, `title` the H1 (falls back to `label`) and `description` the
 * lead and meta description. `ready: true` marks a page whose MDX file exists (`docs/<slug>.mdx` or
 * `pages/<slug>.mdx`); only ready pages are linked, so the site never links to a missing page. The sidebar, search,
 * pager, footer and sitemap all read this tree.
 */
export type NavPage = {
  slug: string;
  label: string;
  title?: string;
  description: string;
  ready?: boolean;
  /** A page that lives outside the docs (such as the Changelog) but is listed in the docs sidebar. */
  href?: string;
};

export type NavGroup = { label: string; pages: NavPage[] };

/** Docs: `/docs` (Overview) and `/docs/<slug>`, with the sidebar. */
export const DOCS: NavGroup[] = [
  {
    label: "Getting started",
    pages: [
      { slug: "", label: "Overview", title: "Getting started", description: "Add Lite Sans, Lite Mono and Lite Serif to a website, an app or your computer.", ready: true },
      { slug: "desktop", label: "Figma and desktop", title: "Using Figma and desktop apps", description: "Install the TTF files on your computer to use them in Figma, Office and other apps.", ready: true },
    ],
  },
  {
    label: "Web",
    pages: [
      { slug: "css", label: "CSS", title: "Using CSS", description: "Import the stylesheets from npm, link them from the CDN, or host the files yourself.", ready: true },
      { slug: "react", label: "Next.js and React", title: "Using Next.js and React", description: "Import the stylesheet once in your layout. No font component or loader is needed.", ready: true },
      { slug: "tailwind", label: "Tailwind CSS", title: "Using Tailwind CSS", description: "Point Tailwind’s font tokens at Lite Fonts, on their own or together with the Lite Design System.", ready: true },
    ],
  },
  {
    label: "Apps",
    pages: [
      { slug: "swift", label: "Swift", title: "Using Swift", description: "Add Lite Fonts to an iPhone, iPad or Mac app with Swift Package Manager, for SwiftUI, UIKit and AppKit.", ready: true },
      { slug: "android", label: "Android", title: "Using Android", description: "Add Lite Fonts to a Jetpack Compose app from Maven Central, or use them in Views.", ready: true },
      { slug: "windows", label: "Windows", title: "Using Windows", description: "Add Lite Fonts to a WinUI 3 app from NuGet, in XAML and C#.", ready: true },
      { slug: "react-native", label: "React Native", title: "Using React Native", description: "Load Lite Fonts in an Expo app, or link the files in an app without Expo.", ready: true },
    ],
  },
  {
    label: "Typography",
    pages: [
      { slug: "weights", label: "Weights and italics", description: "Every family runs from 200 to 800 in one variable file. Mono and Serif also have italics.", ready: true },
      { slug: "features", label: "Letter options", description: "Alternate letters and number styles built into the fonts, turned on with one line of CSS.", ready: true },
      { slug: "mixing", label: "Mixing families", description: "The three fonts share a line box, so you can combine them without changing the line height.", ready: true },
      { slug: "languages", label: "Languages", description: "All three families cover Latin, Vietnamese, Greek and Cyrillic.", ready: true },
    ],
  },
  {
    label: "More",
    pages: [
      { slug: "credits", label: "Credits and changes", description: "Lite Fonts is built on three open fonts. This page says which ones, and what changed.", ready: true },
      { slug: "faq", label: "FAQ", title: "Questions and answers", description: "License, file sizes, Google Fonts and how Lite Fonts fits the rest of Lite.", ready: true },
      { slug: "changelog", label: "Changelog", description: "", ready: true, href: "/changelog" },
    ],
  },
];

/** Site pages: `/<slug>`, without the sidebar. Their pager follows this order. */
export const PAGES: NavPage[] = [
  { slug: "download", label: "Download", description: "Variable TTF files of Lite Sans, Lite Mono and Lite Serif for Figma, Office and other desktop apps, and packages for websites, iOS, Android, Windows and React Native.", ready: true },
  { slug: "license", label: "License", description: "The fonts are free and open under the SIL Open Font License. The website and its code are not.", ready: true },
  { slug: "terms", label: "Terms of use", description: "These terms cover the Lite Fonts website. The License page covers the fonts.", ready: true },
  { slug: "privacy", label: "Privacy & cookies", description: "Lite Fonts collects as little as possible: no account, no ads and no tracking cookies.", ready: true },
  { slug: "changelog", label: "Changelog", description: "What changed in Lite Fonts, newest first. Versions follow Semantic Versioning.", ready: true },
];
