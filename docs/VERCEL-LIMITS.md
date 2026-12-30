# Vercel limits

Why and how the sites of the Lite ecosystem stay inside Vercel's free plan is written once, in
[VERCEL-LIMITS.md](https://github.com/rahmanhp/lite/blob/dev/docs/VERCEL-LIMITS.md) of `lite`. This is how it looks here.

- **Static export.** `next.config.ts` sets `output: "export"`; the build writes `out/`. So no middleware, no server actions, no
  `redirects()` in `next.config.ts` and no `next start`. `npm start` serves `out/` with `scripts/serve-static.mjs`, which reads
  `vercel.json` too, so redirects work the same on a computer and in the tests.
- **Redirects** live in `vercel.json`. `/setup` reads the cookie `liteds-platform` and opens the platform picked last, else Web.
- **Previews.** Vercel builds `dev` only when the last commit message of a push contains `[preview]`. `staging` and `main` always
  build.
- **Links** use `src/components/site/link.tsx`, which does not load pages ahead of a click.
- **Search** loads `/search.json` when it opens, so no page carries the list of all pages.
- **Share image.** All pages share `/og.png`, made once at build time.
