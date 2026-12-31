# SEO

How Lite Fonts is set up for search, and what to update when something changes. English only.

## Pages

| Route | Aimed at |
| ----- | -------- |
| `/` | "Lite Fonts", "free variable fonts" |
| `/sans`, `/mono`, `/serif` | The name of the family, "free interface font", "free code font", "free reading font" |
| `/setup/<platform>` | How to use the fonts on the web, Apple platforms, Android, Windows and React Native |
| `/get-started` | How to start with Lite Fonts |
| `/desktop`, `/weights`, `/letter-options`, `/mixing`, `/languages`, `/credits`, `/faq` | Figma and desktop apps, weights, letter options, languages, mixing fonts, credits, FAQ |
| `/fonts`, `/typography`, `/resources` | Comparing the families, what the fonts can do, everything around them |
| `/support`, `/legal`, `/legal/license`, `/legal/terms`, `/legal/privacy` | Help and feedback, the license and the other legal pages |
| `/download` | "Download Lite Sans" and the other families |

## Where things live

| What | File |
| ---- | ---- |
| Visible text, site description | `src/content/en.ts` |
| Pages, their titles and descriptions | `src/content/nav.ts` |
| Site name, URL, version, release date | `src/lib/site.ts` |
| Metadata of a page, share image | `src/lib/seo.ts` |
| Site-wide metadata | `src/app/layout.tsx` |
| Sitemap / robots / manifest | `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/manifest.ts` |
| Share image (1200×630) | `src/app/og.png/route.tsx` |
| Search Console | `public/google15f00b94d0e2a82c.html` (never delete it) |
| IndexNow | `public/290ff73bf6b2bd2299d1ebb34115bb10.txt`, `.github/workflows/indexnow.yml` |

## Rules

- Every page has one H1, its own title and description, and a canonical URL.
- When a page moves, add a permanent redirect to `vercel.json` and a test for it.
- `releaseDate` in `src/lib/site.ts` dates every URL in the sitemap, so it must be the day of the push to `main`.
- Previews answer `Disallow: /`; only production is indexed.
