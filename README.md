# Lite Fonts

Three font families for the Lite ecosystem: **Lite Sans**, **Lite Mono** and **Lite Serif**.

Part of the Lite ecosystem with [Lite Design System](https://litedesignsystem.vercel.app),
[Lite Icons](https://liteicons.vercel.app) and [Lite Logos](https://litelogos.vercel.app).

## Families

| Family | Based on | Axes | Italic |
| ------ | -------- | ---- | ------ |
| Lite Sans | [Manrope](https://github.com/googlefonts/manrope) | weight 200–800 | yes, drawn for Lite |
| Lite Mono | [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) | weight 200–800 | yes |
| Lite Serif | [Literata](https://github.com/googlefonts/literata) | weight 200–800, optical size 7–72 | yes |

## What is different from the base fonts

- One line box for the three families, and x-heights brought close together, so they mix in one line of text.
- Lite Sans: round dots and new commas and quotes; a tailed `l`; a `Q` with an upright tail; an `M` and a `W` that meet
  partway; a `G` with a spur; a `t` with a slanted top; a six-arm asterisk; a short tail on `a` and `y`; a flat foot on
  `g`; flat cuts on `c e s C G S 3 5`; a longer leg on `R`; straight stems on `6` and `9`. Optional: a capital `I` with bars (`ss01`),
  a one-storey `a` (`ss02`) and a slashed zero (`zero`). Regular is the default weight; the `fl` and `ffl` ligatures are
  gone, because the new `l` reads better on its own. Manrope has no italic; Lite Sans Italic is drawn from the upright
  at 9 degrees, with every stroke brought back to its thickness (`scripts/italic.py`).
- Lite Mono: a slashed zero by default (the old zero is `ss01`), an `r` with a foot, round commas and quotes, and `Q`,
  `M`, `W`, `t` and asterisk drawn like the ones in Lite Sans. Rounder curves on `b c d e g h n o p q u` and
  `C D G O U`, a tail on `a` and `y`, and a plain `7`.
- Lite Serif: flat cuts instead of ball terminals (`a c f g r y J 2 3 6 ?` and their relatives), an `e` with a
  rising bar, straight legs on `R` and `K`, a `Q` with an upright tail and a slashed zero. The italic changes only `Q`, `R` and the zero.
- Interface symbols where the base font lacks them: ↖ ↗ ↘ ↙ ⌘ ⌥ ⇧ ⌃ ↵ ⏎ ⌫ ✓ ✕.

Accented letters follow their base letter. All other characters keep the shapes of the base fonts.

## Use

```bash
npm install @liteds/fonts
```

```css
@import "@liteds/fonts/sans.css";

body {
  font-family: "Lite Sans", system-ui, sans-serif;
}
```

Packages for apps: `LiteDSFonts` (Swift Package Manager, this repository), `io.github.rahmanhp:liteds-fonts` (Maven
Central), `LiteDS.Fonts` (NuGet) and `@liteds/fonts-react-native` (npm). The guides are at
https://litefonts.vercel.app/setup.

## Develop

The website (Next.js) and the font build (Python) live in this repository: see [DEVELOPMENT.md](DEVELOPMENT.md).

## Feedback

[Open an issue](https://github.com/rahmanhp/litefonts/issues/new/choose) to report a bug or make a suggestion. Questions and
ideas go to [Discussions](https://github.com/rahmanhp/litefonts/discussions). See also [CONTRIBUTING.md](./CONTRIBUTING.md);
security problems go through [SECURITY.md](./SECURITY.md).

## License

The fonts are licensed under the [SIL Open Font License 1.1](OFL.txt), like the fonts they are based on. You may use,
bundle and modify them, also in commercial work; the fonts may not be sold by themselves. Manrope, JetBrains Mono and
Literata belong to their authors, who are not involved in Lite Fonts.

The website, its code and the build scripts are public to read, not open source: see [LICENSE](LICENSE).
