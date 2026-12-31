import type { MDXContent } from "mdx/types";

/**
 * The MDX file of every ready page in `nav.ts`, loaded only when its page is built. Explicit imports keep each page
 * its own chunk; a unit test checks that this list, `ready` in nav.ts and the files on disk always agree.
 */
export const CONTENT: Record<string, () => Promise<{ default: MDXContent }>> = {
  "docs/get-started": () => import("./docs/get-started.mdx"),
  "setup/web": () => import("./setup/web.mdx"),
  "docs/desktop": () => import("./docs/desktop.mdx"),
  "setup/apple": () => import("./setup/apple.mdx"),
  "setup/android": () => import("./setup/android.mdx"),
  "setup/windows": () => import("./setup/windows.mdx"),
  "setup/react-native": () => import("./setup/react-native.mdx"),
  "docs/weights": () => import("./docs/weights.mdx"),
  "docs/letter-options": () => import("./docs/letter-options.mdx"),
  "docs/mixing": () => import("./docs/mixing.mdx"),
  "docs/languages": () => import("./docs/languages.mdx"),
  "docs/credits": () => import("./docs/credits.mdx"),
  "docs/faq": () => import("./docs/faq.mdx"),
  "docs/fonts": () => import("./docs/fonts.mdx"),
  "docs/typography": () => import("./docs/typography.mdx"),
  "docs/resources": () => import("./docs/resources.mdx"),
  "docs/support": () => import("./docs/support.mdx"),
  "docs/legal": () => import("./docs/legal.mdx"),
  "pages/license": () => import("./pages/license.mdx"),
  "pages/terms": () => import("./pages/terms.mdx"),
  "pages/privacy": () => import("./pages/privacy.mdx"),
  "pages/changelog": () => import("./pages/changelog.mdx"),
};
