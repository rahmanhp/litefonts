"""Checks the built fonts against the fonts they come from. Run after build.py."""

import sys
from concurrent.futures import ProcessPoolExecutor

import ots
import uharfbuzz as hb
from fontTools.ttLib import TTFont

from build import ASCENT, DESCENT, DIAGONALS, FONTS, OUT, SYMBOLS, UPM, UPSTREAM, WEIGHTS, variants


def shape(path, text, features=None, variations=None):
    font = hb.Font(hb.Face(path.read_bytes()))
    font.set_variations(variations or {})
    buffer = hb.Buffer()
    buffer.add_str(text)
    buffer.guess_segment_properties()
    hb.shape(font, buffer, features or {})
    return [font.glyph_to_string(i.codepoint) for i in buffer.glyph_infos], [p.x_advance for p in buffer.glyph_positions]


def check(spec):
    errors = []

    def expect(ok, message):
        if not ok:
            errors.append(f"{spec['out']}: {message}")

    path = OUT / f"{spec['out']}.ttf"
    font, base = TTFont(path), TTFont(UPSTREAM / spec["src"])
    cmap, before = font.getBestCmap(), base.getBestCmap()

    for file in (path, path.with_suffix(".woff2")):
        result = ots.sanitize(str(file), "/dev/null", capture_output=True)
        expect(result.returncode == 0 and b"ERROR" not in result.stderr, f"{file.suffix} rejected by the browser sanitizer: {result.stderr[-300:]}")

    expect(not set(before) - set(cmap), "lost characters of the base font")
    wanted = {cp for cps in SYMBOLS.values() for cp in cps} | set(DIAGONALS)
    expect(not wanted - set(cmap), f"missing symbols {[hex(c) for c in wanted - set(cmap)]}")

    hhea, os2 = font["hhea"], font["OS/2"]
    expect((hhea.ascent, hhea.descent, hhea.lineGap) == (ASCENT, DESCENT, 0), "line box differs in hhea")
    expect((os2.sTypoAscender, os2.sTypoDescender, os2.sTypoLineGap) == (ASCENT, DESCENT, 0), "line box differs in OS/2")
    expect(font["head"].unitsPerEm == UPM, "wrong em size")

    old = spec["base"].lower()
    for record in font["name"].names:
        if record.nameID in (1, 3, 4, 6, 16, 25) or record.nameID > 255:
            expect(old.replace(" ", "") not in record.toUnicode().lower().replace(" ", ""), f"base name in name ID {record.nameID}")
    expect("Open Font License" in font["name"].getDebugName(13), "license text missing")
    expect(base["name"].getDebugName(0) in font["name"].getDebugName(0), "original copyright missing")

    # Advances from HVAR must match the outlines at every end of the axes.
    scale = UPM / spec["em"]
    changed = {n for n in font.getGlyphOrder() if n not in base["glyf"].glyphs}
    if spec["family"] == "Lite Sans":
        changed |= {name for letter in "al" for name in variants(font, letter)} | {"lslash"}  # both got a tail
    if spec["family"] == "Lite Serif":
        changed.add("Q")
    for axis in font["fvar"].axes:
        for value in (axis.minValue, axis.defaultValue, axis.maxValue):
            location = {axis.axisTag: value}
            glyphs, originals = font.getGlyphSet(location=location), base.getGlyphSet(
                location={a.axisTag: a.defaultValue for a in font["fvar"].axes} | location
            )
            hvar = hb.Font(hb.Face(path.read_bytes()))
            hvar.set_variations(location)
            for i, name in enumerate(font.getGlyphOrder()):
                width = glyphs[name].width
                expect(abs(hvar.get_glyph_h_advance(i) - width) <= 1.5, f"HVAR differs for {name} at {location}")
                if name not in changed:
                    expect(abs(originals[name].width * scale - width) <= 2.5, f"width of {name} changed at {location}")

    if spec["family"] == "Lite Mono":
        # The long arrows are two cells wide in JetBrains Mono too.
        widths = {font["hmtx"][cmap[cp]][0] for cp in cmap if cp not in (0x27F5, 0x27F6, 0x27F7)} - {0}
        expect(len(widths) == 1, f"not monospaced: {widths}")

    weights = next(a for a in font["fvar"].axes if a.axisTag == "wght")
    expect((weights.minValue, weights.defaultValue, weights.maxValue) == WEIGHTS, "wrong weights")
    feature = "ss01" if spec["family"] == "Lite Mono" else "zero"
    expect(shape(path, "0")[0] != shape(path, "0", {feature: True})[0], f"{feature} does not change the zero")
    if spec["family"] == "Lite Sans":
        expect(shape(path, "I", {"ss01": True})[0] == ["I.ss01"], "ss01 does nothing")
        expect(shape(path, "aá", {"ss02": True})[0] == ["a.ss02", "aacute.ss02"], "ss02 does nothing")
        expect(shape(path, "0", {"zero": True, "tnum": True})[0] == ["zero.tf.zero"], "zero with tnum")
        expect(len(shape(path, "fl")[0]) == 2 and len(shape(path, "fi")[0]) == 1, "fl or fi ligature")
    return errors


if __name__ == "__main__":
    with ProcessPoolExecutor() as pool:
        problems = [e for result in pool.map(check, FONTS) for e in result]
    print("\n".join(problems[:40]) or "All checks passed")
    sys.exit(bool(problems))
