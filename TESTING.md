# Testing — Lite Fonts

| Layer      | Tool       | Command             | What it covers |
| ---------- | ---------- | ------------------- | -------------- |
| Fonts      | fontTools  | `scripts/check.py`  | Coverage, widths, metrics, names, features, OpenType Sanitizer |
| Native     | XCTest, JUnit, a WinUI app | `native.yml` | Every weight and italic measured on macOS, iOS, Android and Windows |
| Lint       | ESLint     | `npm run lint`      | Next.js and React rules |
| Types      | TypeScript | `npm run typecheck` | Whole project |
| Unit       | Vitest     | `npm test`          | Release tooling, SEO files, the package files, the native packages, character data, the code on the font pages, redirects and the nav tree |
| End-to-end | Playwright | `npm run test:e2e`  | Every route, the type tester, character viewer, search, SEO files, accessibility (desktop + mobile) |

E2e runs in GitHub Actions (`.github/workflows/ci.yml`), next to lint, typecheck, unit tests and build:

| When | E2e tests |
| ---- | --------- |
| Push to `dev` | The smoke set, tests tagged `@smoke` (`npm run test:e2e:smoke`) |
| Push to `staging` | The full suite; it must be green before `main` is updated |
| By hand (Actions → CI → Run workflow) | The full suite, on any branch |

Pushes that change only `*.md` files (except `CHANGELOG.md`) or `docs/` start no run. The smoke set covers one route
per kind of page (`SMOKE_ROUTES` in `tests/e2e/helpers.ts`) and the main flows; keep it small. In the cloud session run
only the specs a change touches. When Actions can't run (billing or quota), run the smoke set there before a push to
`dev` and the full suite before `checkpoint`.

## End-to-end tests — `tests/e2e`

- **`fonts.spec.ts`**: the type tester, the character viewer, and that an English page loads only Latin files.
- **`pages.spec.ts`**: every route has one H1, a description and the canonical URL; 404; redirects; the ZIPs; SEO files.
- **`font-page.spec.ts`**: the preview with its own theme and devices, copy and share on the font pages.
- **`platform.spec.ts`**: the picked platform is remembered and opens `/setup`.
- **`scroll-bars.spec.ts`**: the floating scroll bars.
- **`site.spec.ts`**, **`install-command.spec.ts`**: search, header, sidebar, favicon, theme and package manager tabs.
- **`layout.spec.ts`**: no route scrolls sideways at 1440, 1024, 768 or 375px.
- **`a11y.spec.ts`**: axe-core WCAG A/AA on every route in Light and Dark.

Each test runs on a desktop (1440×900) and a mobile (Pixel 7) viewport.
