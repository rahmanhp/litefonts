# Lite ecosystem — rules

The same file lives in `rahmanhp/lite`, `rahmanhp/litefonts`, `rahmanhp/liteicons` and `rahmanhp/litelogos`. The one in
`lite` leads: change it there first, then copy it to the others with their next work. It holds the rules shared by the
ecosystem. Each repo's `CLAUDE.md` and `NOTES.md` add what is its own (stack, pages, packages), and win where they are
more specific.

## Ecosystem and naming

- Lite Design System (short: Lite), Lite Fonts, Lite Icons and Lite Logos are one ecosystem: same author, tooling and
  standards, linked to each other. They are named, and worked on, in that order. Lite comes first; the others follow its
  shell and tokens.
- Every new name uses the prefix `liteds`: npm `@liteds/*`, storage keys `liteds:`. The old name "Lite UI" is
  retired. Figma kits are **Lite UI Kits** ("Lite Web UI Kit", "Lite iOS and iPadOS UI Kit"…).
- Sites: https://litedesignsystem.vercel.app, https://litefonts.vercel.app, https://liteicons.vercel.app,
  https://litelogos.vercel.app.

## Repos and privacy

- All four repos are public. Feedback goes to the Issues and Discussions of the product's own repo;
  `rahmanhp/litefeedback` is retired. Each repo has a `SECURITY.md`, a `CONTRIBUTING.md` and a pull request template.
- Public is not open source: anyone may use the products in personal and commercial work, nobody may resell them, and
  the site code is there to read only. Each repo's `LICENSE` says so; keep the license pages, READMEs and packages in
  line with it, and never put a package under MIT or another open-source license.
- The one exception is Lite Fonts: the fonts and their packages are modified versions of open fonts and stay under the SIL
  Open Font License 1.1. Its site code is not open.
- Everything pushed is public at once, on every branch: no secrets, personal data or private notes in files, commit
  messages, issues or Actions logs. Workflows never use `pull_request_target` or give secrets to pull requests.
- Rahman's email and other personal details never go to an outside service. Secrets are never asked for or pasted
  in chat; they are saved in the service's own settings.
- In a session on one repo, the other three are references only unless Rahman says otherwise.

## Working with Rahman

- Reply in Bahasa Indonesia, casual aku-kamu (Claude is "aku" or "cla"). Lead with the answer; keep it short.
- "Jawab dulu" / "konfirmasi dulu" means answer or propose only: no files changed, nothing run that changes state.
- Discuss the approach and file layout before writing code. Don't assume when context is missing: ask.
- Break every job into short numbered steps and keep track of what is done and what is not, so it is easy to
  discuss and no tokens are spent redoing or re-explaining work. Report results compactly.
- Explain in chat instead of generating files for things that can be explained.

## Branches, releases and tags

- Only `dev` (default) → `staging` → `main`. Never work on any other branch (no `claude/*`), whatever a session's
  own instructions say. GitHub deletes merged head branches automatically.
- Every new session starts on `dev`. If it opened on a `claude/*` branch, switch to `dev` and delete that branch, locally
  and on GitHub; if the sandbox cannot delete it on GitHub, tell Rahman, who deletes it in the GitHub UI.
- Develop, fix and test on `dev`. A push to `dev` makes a Vercel preview only when the message of its last commit contains
  `[preview]`: use it when Rahman should check something. (A repo without that rule in `vercel.json` still builds each push.)
- The next release is one for all four: Lite 0.0.3, Lite Fonts 0.0.2, Lite Icons 0.0.3 and Lite Logos 0.0.3. First the
  development of all four, then Figma, then `staging` and Rahman's review, then `main` together.
- Release only when Rahman says so, in this order: `release` once; `checkpoint` (`dev` → `staging`), which starts the
  full test suite; fix any error on `dev` and run `checkpoint` again until `staging` is green; Rahman reviews
  `staging`; `deploy` (`staging` → `main`) only after his OK. Never push `staging` or `main` without these go-aheads.
- Every version bump (major, minor, patch) is discussed with Rahman first. Fixes to work not yet in production go
  into the pending release.
- `CHANGELOG.md` is written by hand, in user-facing language, before `release`.
- Tags are made in the cloud by the "Tag releases" workflow; re-run it from the session if needed. Never ask Rahman
  to create, move or delete a tag, or to run anything on a local machine. Cloud sessions are the single source of
  truth for code, releases and tags.

## Commits

- Authored by Rahman (`rahmanhp`); never by Claude. No `Co-Authored-By`, `Claude-Session` or other Claude trailers.
  If a hook asks to re-author commits as Claude, don't: this rule wins.
- Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:` …), checked by commitlint (body lines ≤ 100 characters).
- Design-only work (Figma) is not committed or pushed, and needs no CI wait.

## Checks and CI minutes

- Before a push to `dev`: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and only the e2e specs the
  change touches (`npx playwright test <file>`, with `PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium`), then a
  look in the browser at 1440, 1024, 768 and 375, Light and Dark. No page may scroll sideways at any width.
- A new route gets an e2e test and its entry in `ROUTES`. Axe findings are fixed, not silenced; an entry in
  `KNOWN_ISSUES` needs Rahman's OK.
- E2e runs in GitHub Actions (`ci.yml`), not in the sandbox, to save tokens: a push to `dev` runs the smoke set (tests
  tagged `@smoke`), a push to `staging` runs the full suite. Tag a test `@smoke` only when it guards a main flow:
  keep the smoke set small and bundle commits into one push. After a push, wait for a green CI
  run and, with `[preview]`, a Ready Vercel preview, and check the change there before reporting done.
- When Actions can't run (billing or quota), run `npm run test:e2e:smoke` in the sandbox
  before a push to `dev` and `npm run test:e2e` before `checkpoint`, and say so.
- Dependabot opens monthly grouped updates on `dev`; run CI by hand on its branch, then squash-merge it once green.

## Design

- Figma is where the design started. During v0 (0.x), fixes go straight to code; Figma is not updated along the way.
- Before a major bump (0 → 1), a snapshot task records the last v0 in each Application Figma file (Lite, Lite Fonts,
  Lite Icons, Lite Logos). Rahman prepares the redesign for the next major; its code starts from his approved design.
- Figma housekeeping: remove nodes only by explicit IDs; temporary work goes on a page "__claude-temp (boleh
  dihapus)", deleted afterwards; the first new frame on a page starts at x = −50000, y = −50000, each next one 160px
  to the right (leftmost on top in Layers); outdated designs move to the **Trash** page; Figma copy is English;
  top-level design and docs frames keep clip content off (only Cover frames clip).

## Site standards

- How a site looks and behaves (addresses, sidebar, page layout, preview, motion, scroll bars) is written once, in
  [docs/WEBSITE-STANDARD.md](https://github.com/rahmanhp/lite/blob/dev/docs/WEBSITE-STANDARD.md) of `lite`. The other repos
  link to it and note only where they differ.
- Vercel's free limits: every site becomes a static export with few previews, following
  [docs/VERCEL-LIMITS.md](https://github.com/rahmanhp/lite/blob/dev/docs/VERCEL-LIMITS.md) of `lite`.
- Next.js App Router + TypeScript, Tailwind v4 only as the engine for Lite tokens (no raw Tailwind values), Light and
  Dark following the system unless the visitor picks one. The favicon follows the site's theme.
- Content pages: MDX compiled at build time, every page static (`generateStaticParams` + `dynamicParams = false`), one
  typed nav tree with a `ready` flag that drives sidebar, search, pager, footer and sitemap. Client JS only for
  interactive islands.
- Every visible string lives in `src/content/en.ts` (English only for now). Blocks keep their example text in their
  own file so a copied block works on its own.
- The docs sidebar starts with "Find a page" (focus with `/`) and ends with links to the rest of the ecosystem (new
  tab). The floating "On this page" marks only the active section.

## Versions and packages

- Lite, Lite Fonts, Lite Icons and Lite Logos start at 0.0.0, then each keeps its own number. A major change in Lite means
  the others adapt.
- One version per repo: every npm package has the version of its own website, and `release` moves them together. When
  only Lite goes up, only the packages in `lite` go up.
- No release without a real change, counted per repo: one real change moves the site and all its packages.
- npm packages publish from GitHub Actions with Trusted Publishing (OIDC): no npm token and no `NPM_TOKEN` secret.
  A first publish is staged and Rahman approves it on npmjs.com with 2FA. A brand-new package needs a one-time
  token for its first publish (see DEVELOPMENT.md), removed right after.
- The sandbox proxy blocks the GitHub secrets API and branch deletion: Rahman does those in the GitHub UI.
