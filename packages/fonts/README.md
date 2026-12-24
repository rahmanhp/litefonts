# @liteds/fonts

Lite Sans, Lite Mono and Lite Serif: three variable font families with weights 200 to 800 that share one line box. Mono
and Serif have italics. Part of the [Lite Design System](https://litedesignsystem.vercel.app).

```bash
npm install @liteds/fonts
```

```css
@import "@liteds/fonts/sans.css";
@import "@liteds/fonts/mono.css";
@import "@liteds/fonts/serif.css";

body {
  font-family: "Lite Sans", system-ui, sans-serif;
}
```

The WOFF2 files are split by script, so the browser downloads only what a page uses. Docs and samples:
https://litefonts.vercel.app

`static/` holds TTF files in weight 400 and 600 with Latin, for tools that can't read variable fonts, such as
`next/og` share images: `@liteds/fonts/static/lite-sans-600.ttf`.

## License

SIL Open Font License 1.1 (see `LICENSE`). The fonts are modified versions of Manrope, JetBrains Mono and Literata.
