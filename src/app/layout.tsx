import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";

import { Footer } from "@/components/site/footer";
import { ScrollBars } from "@/components/site/scroll-bars";
import { SiteHeader } from "@/components/site/site-header";
import { en as copy } from "@/content/en";
import { KEYBOARD_SCRIPT } from "@/lib/keyboard";
import { SHARE_IMAGE } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { FAVICON_SCRIPT, THEME_SCRIPT } from "@/lib/theme";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: copy.meta.title, template: `%s · ${SITE.name}` },
  description: copy.meta.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.author }],
  creator: SITE.author,
  keywords: [...copy.meta.keywords],
  alternates: { canonical: "/" },
  openGraph: {
    title: copy.meta.ogTitle,
    description: copy.meta.ogDescription,
    url: SITE.url,
    siteName: SITE.name,
    locale: SITE.locale.replace("-", "_"),
    type: "website",
    images: [SHARE_IMAGE],
  },
  twitter: { card: "summary_large_image", title: copy.meta.ogTitle, description: copy.meta.ogDescription, images: [SHARE_IMAGE] },
  // One SVG favicon; FAVICON_SCRIPT points it at the mark for the site's theme (picked, or the system's).
  // `apple` is the home screen and Safari icon (iOS takes no SVG icon); `public/favicon.ico` is for older browsers.
  icons: {
    icon: [{ url: "/favicon-light.svg", type: "image/svg+xml" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  // Set GOOGLE_SITE_VERIFICATION in Vercel to verify the site in Google Search Console.
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The theme script may set `data-theme` before React hydrates, hence suppressHydrationWarning on <html> only.
    <html lang={SITE.lang} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT + ";" + KEYBOARD_SCRIPT + ";" + FAVICON_SCRIPT }} />
      </head>
      <body className="flex min-h-dvh flex-col bg-bg text-body text-fg antialiased">
        <SiteHeader />
        <div className="flex flex-1 flex-col">{children}</div>
        <Footer />
        <ScrollBars />
        {/* Cookieless, anonymous page views and Core Web Vitals (Vercel). See /legal/privacy. */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
