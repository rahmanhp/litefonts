# Development

Lite Fonts has a single author, Rahman HP. The repository is public; nothing is merged without the author's review. Cloud
sessions are the single source of truth: development, releases, deploys and tags run only in Claude Code cloud sessions.
Tooling and docs follow Lite Logos (`rahmanhp/litelogos`).

## Branches

```
dev ──▶ staging ──▶ main
```

| Branch    | Purpose           | Deploys to |
| --------- | ----------------- | ---------- |
| `dev`     | Integration (default branch) | https://litefonts-dev.vercel.app (preview) |
| `staging` | Release candidate | https://litefonts-staging.vercel.app (preview) |
| `main`    | Production        | https://litefonts.vercel.app |

Vercel makes a preview of `dev` only when the last commit message of a push contains `[preview]` (`ignoreCommand` in
`vercel.json`); `staging` and `main` always build. Why: [docs/VERCEL-LIMITS.md](docs/VERCEL-LIMITS.md).

These are the only branches. Develop, fix and test only on `dev`; changes get checked in a preview
(`[preview]`). `staging` is
updated only by `checkpoint` and `main` only by `deploy`, each after Rahman's go-ahead. Fixes to
a feature that has not reached production go into the pending release, not a separate patch version.

## Setup

```bash
nvm use        # Node 24
npm ci
npm run dev    # http://localhost:3000
```

## Scripts

| Script | What it does |
| ------ | ------------ |
| `npm run dev` | Development server |
| `npm run build` / `npm run start` | Static export in `out/`, and a server for it that also follows `vercel.json` |
| `npm run lint` | ESLint (Next.js rules) |
| `npm run typecheck` | Route types + `tsc --noEmit` |
| `npm test` | Vitest unit tests |
| `npm run test:e2e` | Playwright end-to-end and accessibility tests (build first) |
| `npm run test:e2e:smoke` | Only the tests tagged `@smoke`, as CI does on `dev` |
| `npm run checkpoint` | Push `dev`, merge it into `staging`, push `staging` |
| `npm run deploy` | After Rahman's OK on `staging`: merge `staging` into `main` and push |
| `npm run release` | Bump the version (`commit-and-tag-version`) and push `dev` |
| `npm run native:build` | Copies the fonts into the Swift, Android, Windows and React Native packages (committed) |
| `npm run downloads` | The ZIPs (TTF, OTF, WOFF2, variable) in `public/downloads/` (git-ignored); run by `prebuild` |

## The website

- A static export: redirects go in `vercel.json`, never in `next.config.ts`; route files that make a file (`sitemap`,
  `search.json`, `og.png`) are `force-static`.
- `src/content/nav.ts` lists every page once and drives the sidebar, search, pager, footer and sitemap. Docs are
  `src/content/docs/<slug>.mdx`, the platform guides `src/content/setup/<platform>.mdx`. Every
  section starts with its own `lead` page (`/typography`): cards to the pages inside.
- What the font pages show (preview text, when to use, code per platform) comes from `src/content/font-pages.ts` and
  `src/lib/font-code.ts`.
- Link with `src/components/site/link.tsx`, not `next/link`.
- Look and behaviour: [WEBSITE-STANDARD.md](https://github.com/rahmanhp/lite/blob/dev/docs/WEBSITE-STANDARD.md) of `lite`.

## Building the fonts

Needs Python 3.

```bash
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/python scripts/build.py     # sources/upstream → fonts (TTF and WOFF2)
.venv/bin/python scripts/static.py    # fonts → fonts/static (one TTF, OTF and WOFF2 per weight)
.venv/bin/python scripts/check.py     # compares the result with the base fonts
.venv/bin/python scripts/package.py   # fonts → packages/fonts and src/data
npm run native:build                  # fonts → native and packages/fonts-react-native
```

- `build.py` holds the settings and the changes per family, `edits.py` and `shapes.py` the drawing helpers. A shape is
  edited at every end of the weight and optical size axes, so all weights in between follow.
- `italic.py` draws Lite Sans Italic, because Manrope has none: it slants the finished upright by 9 degrees, then moves
  each edge back until the strokes have their old thickness. A change to the upright shows up in the italic by itself.
- `static.py` cuts the variable fonts at each weight, removes overlaps and turns the curves into cubic ones for the OTF.
  Lite Serif is cut at its default optical size.
- `package.py` splits each font by script (Latin, extended Latin, Vietnamese, Greek, Cyrillic, symbols), writes the
  stylesheets, the data of the character viewer and the static fonts of the share image.
- Commit the generated files with the change. Bump the font version (`VERSION` in `build.py`) with the release.

## Before pushing

```bash
npm run lint && npm run typecheck && npm test
npm run build && npx playwright test tests/e2e/<file>   # only the e2e specs the change touches
```

In the cloud sandbox, set `PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium`. Pass the path of the spec: a bare word
such as `fonts` matches every file, because the folder is called `litefonts`.

## Commits

Conventional Commits, checked by commitlint in a husky `commit-msg` hook (`npm ci` sets it up). Commits are authored
by `rahmanhp`, with no Claude attribution trailers. The type decides the next version:

| Type | Bump | Use for |
| ---- | ---- | ------- |
| `fix:` | patch | Bug fixes users notice |
| `feat:` | minor | New features users notice |
| `feat!:` or a `BREAKING CHANGE:` footer | major | Big changes, such as a redesign |
| `chore:`, `ci:`, `docs:`, `test:`, `refactor:`, `style:` | patch | Internal work |

While Lite Fonts is in 0.0.x, pass the target version to `release` (see below) instead of relying on the type.
Don't use `feat!` for changes that aren't breaking.

## Release and deploy

`release`, `checkpoint` and `deploy` are separate: `release` only bumps the version and commits
`chore(release): X.Y.Z` on `dev`; `checkpoint` ships `dev` to `staging` for the full tests and Rahman's review;
`deploy` ships `staging` to production. Run `release` once, only after Rahman confirms `dev` is bug-free and says to
release, and `deploy` only after he approves `staging`, on the same day as `release`.

```bash
node deploy.js build
node deploy.js push "fix:/feat:/feat!: commit message"
node deploy.js release ["fix:/feat:/feat!: commit message"] [target-version]
node deploy.js checkpoint ["fix:/feat:/feat!: commit message"]
node deploy.js deploy ["fix:/feat:/feat!: commit message"]
node deploy.js preview [target-version]
```

- `CHANGELOG.md` is written by hand (user-facing language, same style as earlier entries) before `release`;
  `.versionrc.js` skips the generated changelog.
- **Always run `preview` before `release`.** `scripts/prebump.js` decides the next full version, and
  `commit-and-tag-version` always uses what it prints: its output **replaces** any `--release-as` flag. To force a
  version, pass a full version or a bump level (handed to `prebump.js` as `RELEASE_AS`):

  ```bash
  node deploy.js preview 0.0.1
  node deploy.js release "chore: release 0.0.1" 0.0.1
  ```

- `release` bumps `package.json`, `package-lock.json`, `packages/*/package.json` and `src/lib/site.ts`,
  where `scripts/version-file.js` also sets `releaseDate` to today in Asia/Jakarta. `releaseDate` is the day of the push to `main` (and the sitemap's
  `lastModified`); if `deploy` runs on another day, fix it first.
- **First release (0.0.0):** `package.json` is already at 0.0.0, so there is nothing to bump. Set `releaseDate` in
  `src/lib/site.ts` to the deploy day, then commit `chore(release): 0.0.0` by hand (`git commit --allow-empty` if
  nothing else changed) and run `deploy`. The "Tag releases" workflow tags it `v0.0.0`.
- Git tags: cloud sessions can't push tags, so `release` creates none (`skip.tag` in `.versionrc.js`). After
  `deploy` pushes `main`, `.github/workflows/tag.yml` tags every new `chore(release): X.Y.Z` commit as `vX.Y.Z`. It then gives every tag without one a GitHub Release, with that version's notes from the site's changelog (`scripts/release-notes.js`). To
  re-run it: `gh api -X POST repos/rahmanhp/litefonts/actions/workflows/tag.yml/dispatches -f ref=main`.
- `checkpoint` merges `dev` into `staging` and pushes it: CI runs the full e2e suite there. Fix any error on `dev` and
  run `checkpoint` again. Once CI is green, Rahman reviews `staging`.
- `deploy` runs only after his OK: it merges the pushed `staging` into `main` with a merge commit and pushes it, so
  only what was tested and reviewed ships; the push to `main` triggers Vercel. `main` content always equals `dev` right after a deploy.

## Native packages (`native/`)

| Package | Where | Fonts |
| ------- | ----- | ----- |
| `LiteDSFonts` | `Package.swift` (repo root), `native/apple` | Variable |
| `io.github.rahmanhp:liteds-fonts` | `native/android/fonts` | One TTF per weight: Android reads variable fonts from version 8, the package starts at 6 |
| `LiteDS.Fonts` | `native/windows/LiteDS.Fonts` | Variable; upright and italic in one `.ttc`, because WinUI looks for italics in the same file only. The italic angle is set to 9 degrees, or WinUI slants Lite Serif Italic twice |

- `scripts/build-native.ts` writes the font files and the Kotlin lists; a unit test fails when they are stale. The version
  is the one in `package.json`: Gradle and MSBuild read it, and Swift uses the release tag.
- `native.yml` tests all three when their files change: it measures text in every weight and saves a picture of every font
  (artifacts `sample-*`). The cloud sandbox can run the Android tests and the Windows compile, not Swift or WinUI.
- Publish after the deploy: Actions → **Publish native packages** on `main`, *Dry run* first. Maven Central needs the four
  secrets of the `release` environment; NuGet uses Trusted Publishing. Swift has no publish step: it is out as soon as the
  release tag exists.

## npm packages

`packages/fonts` is `@liteds/fonts`: stylesheets, WOFF2 files and the font license. `packages/fonts-react-native` is
`@liteds/fonts-react-native`: a TTF per weight and their list for expo-font. Publish only after Rahman's go, from
`main` after the deploy, by dispatching "Publish npm packages" (dry run first). It uses Trusted Publishing (OIDC). Both
packages are new, so their first publish needs what Lite Logos's DEVELOPMENT.md describes: a short-lived token that Rahman
saves as the `NPM_TOKEN` secret for one run, then a trusted publisher, then the token removed.

## Vercel

- Project `litefonts`, connected to `rahmanhp/litefonts`; Production Branch must be `main`, never `dev`.
- Branch domains: `litefonts-dev.vercel.app` → `dev`, `litefonts-staging.vercel.app` → `staging`.
- Previews answer `Disallow: /` in `robots.txt`, so only production is indexed.
