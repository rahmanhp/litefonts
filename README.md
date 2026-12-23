# Lite Fonts

Three font families for the Lite ecosystem: **Lite Sans**, **Lite Mono** and **Lite Serif**. This is a trial version:
the letterforms are still under review and nothing is released yet.

Part of the Lite ecosystem with [Lite Design System](https://litedesignsystem.vercel.app),
[Lite Icons](https://liteicons.vercel.app) and [Lite Logos](https://litelogos.vercel.app).

## Families

| Family | Based on | Axes | Italic |
| ------ | -------- | ---- | ------ |
| Lite Sans | [Manrope](https://github.com/googlefonts/manrope) | weight 200–800 | no |
| Lite Mono | [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) | weight 100–800 | yes |
| Lite Serif | [Literata](https://github.com/googlefonts/literata) | weight 200–900, optical size 7–72 | yes |

## What is different from the base fonts

- One line box for the three families, and x-heights brought close together, so they mix in one line of text.
- Lite Sans: a lowercase `l` with a tail; a capital `I` with bars (`ss01`); a slashed zero (`zero`). The `fl` and `ffl`
  ligatures are gone, because the new `l` reads better on its own. Regular is now the default weight.
- Lite Serif: the slashed zero (`zero`) also works without tabular figures.
- Interface symbols where the base font lacks them: ↖ ↗ ↘ ↙ ⌘ ⌥ ⇧ ⌃ ↵ ⏎ ⌫ ✓ ✕.

All other letters keep the shapes of the base fonts.

## Build

Needs Python 3.

```bash
pip install -r requirements.txt
python scripts/build.py   # sources/upstream → fonts (TTF and WOFF2)
python scripts/check.py   # compares the result with the base fonts
```

- `sources/upstream/`: the base fonts, unmodified, as served by Google Fonts.
- `scripts/build.py`, `scripts/shapes.py`: every change, as code. The files in `fonts/` are generated; don't edit them.

## License

The fonts are licensed under the [SIL Open Font License 1.1](OFL.txt), like the fonts they are based on. You may use,
bundle and modify them, also in commercial work; the fonts may not be sold by themselves. Manrope, JetBrains Mono and
Literata belong to their authors, who are not involved in Lite Fonts.
