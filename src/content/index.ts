import type { MDXContent } from "mdx/types";

/**
 * The MDX file of every ready page in `nav.ts`, loaded only when its page is built. Explicit imports keep each page
 * its own chunk; a unit test checks that this list, `ready` in nav.ts and the files on disk always agree.
 */
export const CONTENT: Record<string, () => Promise<{ default: MDXContent }>> = {
  "docs/overview": () => import("./docs/overview.mdx"),
  "docs/css": () => import("./docs/css.mdx"),
  "docs/react": () => import("./docs/react.mdx"),
  "docs/tailwind": () => import("./docs/tailwind.mdx"),
  "docs/desktop": () => import("./docs/desktop.mdx"),
  "docs/swift": () => import("./docs/swift.mdx"),
  "docs/android": () => import("./docs/android.mdx"),
  "docs/windows": () => import("./docs/windows.mdx"),
  "docs/react-native": () => import("./docs/react-native.mdx"),
  "docs/weights": () => import("./docs/weights.mdx"),
  "docs/features": () => import("./docs/features.mdx"),
  "docs/mixing": () => import("./docs/mixing.mdx"),
  "docs/languages": () => import("./docs/languages.mdx"),
  "docs/credits": () => import("./docs/credits.mdx"),
  "docs/faq": () => import("./docs/faq.mdx"),
  "pages/license": () => import("./pages/license.mdx"),
  "pages/terms": () => import("./pages/terms.mdx"),
  "pages/privacy": () => import("./pages/privacy.mdx"),
  "pages/changelog": () => import("./pages/changelog.mdx"),
};
