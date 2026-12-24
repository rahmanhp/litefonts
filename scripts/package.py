"""fonts/ → packages/fonts (WOFF2 files split by script, one stylesheet per family) and src/data for the site.

Browsers only download the files whose `unicode-range` a page uses, so an English page loads the Latin file alone.
Run it after build.py; its output is committed, because the site and CI build without Python.
"""

import json
import shutil
import unicodedata
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parent.parent
PACKAGE = ROOT / "packages" / "fonts"
WEIGHTS = "200 800"

# Slug, family, style, build file, base font (its file in sources/upstream and its em, see build.py). Lite Sans Italic has
# no base font: scripts/italic.py draws it from the upright.
FACES = [
    ("lite-sans", "Lite Sans", "normal", "LiteSans[wght]", "Manrope", 2000),
    ("lite-sans", "Lite Sans", "italic", "LiteSans-Italic[wght]", None, None),
    ("lite-mono", "Lite Mono", "normal", "LiteMono[wght]", "JetBrainsMono", 1018),
    ("lite-mono", "Lite Mono", "italic", "LiteMono-Italic[wght]", "JetBrainsMono-Italic", 1018),
    ("lite-serif", "Lite Serif", "normal", "LiteSerif[opsz,wght]", "Literata", 962),
    ("lite-serif", "Lite Serif", "italic", "LiteSerif-Italic[opsz,wght]", "Literata-Italic", 962),
]

# The split Google Fonts uses, checked in order: a character goes into the first subset that lists it.
SUBSETS = {
    "latin": "0000-00FF 0131 0152-0153 02BB-02BC 02C6 02DA 02DC 0304 0308 0329 2000-206F 20AC 2122 2191 2193 2212 2215 FEFF FFFD",
    "vietnamese": "0102-0103 0110-0111 0128-0129 0168-0169 01A0-01A1 01AF-01B0 0300-0301 0303 0309 0323 1EA0-1EF9 20AB",
    "latin-ext": "0100-02FF 0302 0305-0307 030A-0322 0324-0328 032A-036F 1D00-1DBF 1E00-1E9F 1EFA-1EFF 2070-209F 20A0-20C0 2C60-2C7F A720-A7FF FB00-FB06",
    "cyrillic": "0400-052F 1C80-1C88 2116 2DE0-2DFF A640-A69F FE2E-FE2F",
    "greek": "0370-03FF 1F00-1FFF",
    "symbols": "0000-10FFFF",
}


def expand(ranges):
    chars = set()
    for part in ranges.split():
        first, _, last = part.partition("-")
        chars.update(range(int(first, 16), int(last or first, 16) + 1))
    return chars


def compact(chars):
    """{0x41, 0x42, 0x44} → "U+41-42,U+44"."""
    runs = []
    for char in sorted(chars):
        if runs and char == runs[-1][1] + 1:
            runs[-1][1] = char
        else:
            runs.append([char, char])
    return ",".join(f"U+{a:X}" if a == b else f"U+{a:X}-{b:X}" for a, b in runs)


def split(cmap):
    left, parts = set(cmap), {}
    for name, ranges in SUBSETS.items():
        found = left & expand(ranges)
        left -= found
        if found:
            parts[name] = found
    return parts


def write_subset(job):
    source, target, chars = job
    font = TTFont(source)
    options = Options()
    options.layout_features = ["*"]
    options.flavor = "woff2"
    options.notdef_outline = True
    subsetter = Subsetter(options)
    subsetter.populate(unicodes=chars)
    subsetter.subset(font)
    font.flavor = "woff2"
    font.save(target)
    return target.name, target.stat().st_size


def write_static(source, target, weight):
    """A TTF of one weight with Latin, for share images (their renderer can't read variable fonts or WOFF2)."""
    font = TTFont(source)
    location = {axis.axisTag: 72 if axis.axisTag == "opsz" else weight for axis in font["fvar"].axes}
    font = instantiateVariableFont(font, location)
    options = Options()
    options.layout_features = ["kern"]
    subsetter = Subsetter(options)
    subsetter.populate(unicodes=expand(SUBSETS["latin"]))
    subsetter.subset(font)
    font.save(target)


def outlines(font, char):
    """The outline of a character at every end of the design space, scaled to a 2000-unit em."""
    from fontTools.pens.recordingPen import DecomposingRecordingPen

    shapes = []
    for weight in (200, 800):
        glyphs = font.getGlyphSet(location={"wght": weight})
        pen = DecomposingRecordingPen(glyphs)
        glyphs[font.getBestCmap()[char]].draw(pen)
        shapes.append(pen.value)
    return shapes


def same(ours, base, scale):
    for a, b in zip(ours, base):
        if len(a) != len(b):
            return False
        for (op, points), (base_op, base_points) in zip(a, b):
            if op != base_op or len(points) != len(base_points):
                return False
            for p, q in zip(points, base_points):
                if p is None or q is None:
                    if p is not q:
                        return False
                elif abs(p[0] - q[0] * scale) > 4 or abs(p[1] - q[1] * scale) > 4:
                    return False
    return True


def describe(face):
    """What the site's character viewer shows: heights, every character with its name, and the redrawn ones."""
    slug, _, style, build, upstream, em = face
    font = TTFont(ROOT / "fonts" / f"{build}.ttf")
    chars = [c for c in sorted(font.getBestCmap()) if c > 0x20 and unicodedata.category(chr(c))[0] not in "ZCM"]
    changed = []
    if upstream:
        base = TTFont(ROOT / "sources" / "upstream" / f"{upstream}.ttf")
        base_cmap, scale = base.getBestCmap(), 2000 / em
        changed = [c for c in chars if c not in base_cmap or not same(outlines(font, c), outlines(base, c), scale)]
    os2 = font["OS/2"]
    return f"{slug}-{style}", {
        "cap": os2.sCapHeight,
        "x": os2.sxHeight,
        "chars": "".join(map(chr, chars)),
        "changed": "".join(map(chr, changed)),
    }


def main():
    files = PACKAGE / "files"
    shutil.rmtree(files, ignore_errors=True)
    files.mkdir(parents=True)

    jobs, rules = [], {}
    for slug, family, style, build, _, _ in FACES:
        source = ROOT / "fonts" / f"{build}.ttf"
        for subset, chars in split(TTFont(source).getBestCmap()).items():
            name = f"{slug}-{subset}{'-italic' if style == 'italic' else ''}.woff2"
            jobs.append((source, files / name, chars))
            rules.setdefault(slug, []).append(
                f'/* {subset}{" italic" if style == "italic" else ""} */\n'
                "@font-face {\n"
                f'  font-family: "{family}";\n'
                f"  font-style: {style};\n"
                "  font-display: swap;\n"
                f"  font-weight: {WEIGHTS};\n"
                f'  src: url("./files/{name}") format("woff2");\n'
                f"  unicode-range: {compact(chars)};\n"
                "}\n"
            )

    with ProcessPoolExecutor() as pool:
        for name, size in pool.map(write_subset, jobs):
            print(f"{size / 1024:7.1f} KB  {name}")
        glyphs = dict(pool.map(describe, FACES))
    # The whole italic is new, so the site marks the letters whose shape is new, as in the upright.
    glyphs["lite-sans-italic"]["changed"] = glyphs["lite-sans-normal"]["changed"]

    for slug, faces in rules.items():
        (PACKAGE / f"{slug.removeprefix('lite-')}.css").write_text("\n".join(faces))
    (PACKAGE / "index.css").write_text("".join(f'@import "./{slug.removeprefix("lite-")}.css";\n' for slug in rules))

    data = ROOT / "src" / "data"
    data.mkdir(parents=True, exist_ok=True)
    static = PACKAGE / "static"
    static.mkdir(exist_ok=True)
    for slug, _, style, build, _, _ in FACES:
        if style == "normal":
            for weight in (400, 600):
                write_static(ROOT / "fonts" / f"{build}.ttf", static / f"{slug}-{weight}.ttf", weight)
    names = {c: unicodedata.name(chr(ord(c)), "") for face in glyphs.values() for c in face["chars"]}
    (data / "glyphs.json").write_text(json.dumps({"faces": glyphs, "names": names}, ensure_ascii=False, separators=(",", ":")) + "\n")
    print({name: (len(face["chars"]), len(face["changed"])) for name, face in glyphs.items()})


if __name__ == "__main__":
    main()
