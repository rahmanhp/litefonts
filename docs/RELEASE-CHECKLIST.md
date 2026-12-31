# Release checklist — 0.0.2

Version: **0.0.2**, released together with Lite 0.0.3, Lite Icons 0.0.3 and Lite Logos 0.0.3 (`node deploy.js preview 0.0.2`
shows what `release` will produce).
Tick `[x]` when an item is done; write a note under an item when something needs changing.
After the release, move this file to `docs/history/RELEASE-<version>.md` and start a fresh copy for the next one.
Earlier releases: [`docs/history/`](history).

**Links**

- Production: https://litefonts.vercel.app

---

## 1. Scope

- [ ] Every change for this version is on `dev` and listed below
  - The site is a static export; redirects moved to `vercel.json`; previews of `dev` only with `[preview]`
  - One sidebar for docs, font pages, Download, Changelog and the legal pages, with a platform picker and Setup
  - The package guides moved from `/docs/<name>` to `/setup/<platform>`; the old links redirect
  - `/docs` is now `/get-started`, and no address starts with `/docs` any more; the old links redirect
  - Font pages: preview in real use, code per platform, Copy prompt, Copy code, Copy page, Open in, share
  - Every section has a page: `/fonts`, `/typography`, `/resources` (was "More"), `/support` and `/legal`; breadcrumbs link to them
  - License, terms and privacy moved to `/legal/…`; the old links redirect
  - The header shows Get Started, Fonts, Typography and Resources on every page; the footer has Explore, with Support
  - On touch screens the search and the menu open without the keyboard
  - Floating scroll bars and soft motion in the docs, none on Home
  - `PRD.md`, `SECURITY.md`, `CONTRIBUTING.md`, the pull request template and this folder
  - No change to the letters or the font files
- [ ] `KNOWN_ISSUES` in `tests/e2e/a11y.spec.ts` is empty, or each entry is agreed with Rahman

## 2. Checks on `dev`

- [ ] CI run of the last push to `dev` is green (lint, typecheck, unit tests, build, smoke e2e)
- [ ] Vercel preview of `dev` at 1440, 1024, 768 and 375px (see `TESTING.md` → Manual)
- [ ] Rahman confirms `dev` is bug-free and says to release

## 3. Release

- [ ] `CHANGELOG.md` entry written by hand, user-facing language, dated the release day
- [ ] `node deploy.js preview` shows the intended version (pass a target if not)
- [ ] `node deploy.js release "chore: release X.X.X" [X.X.X]` — run it once; if the push fails, push the
      branch yourself instead of running `release` again (a second run bumps the version again)

## 4. Staging

- [ ] `npm run checkpoint` (`dev` → `staging`)
- [ ] CI on `staging` is green, full e2e suite included; if not, fix on `dev` and run `checkpoint` again
- [ ] Rahman reviewed https://litefonts-staging.vercel.app and says to go to `main`

## 5. Deploy

- [ ] `node deploy.js deploy` (or `npm run deploy`)
- [ ] `dev`, `staging` and `main` have the same content
- [ ] Vercel production deployment is READY
- [ ] "Tag releases" workflow is green and tag `vX.X.X` is on GitHub (`git ls-remote --tags origin`); if not,
      re-run the workflow from the cloud session (never ask Rahman to tag)
- [ ] Production: every route loads, sitemap shows the release date
- [ ] "IndexNow" workflow run is green (HTTP 200/202); if it did not run, dispatch it from the cloud session
      (`gh api -X POST repos/rahmanhp/litefonts/actions/workflows/indexnow.yml/dispatches -f ref=main`)
