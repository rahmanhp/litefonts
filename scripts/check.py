"""Checks the built fonts against the fonts they come from. Run after build.py."""

import math
import sys
from concurrent.futures import ProcessPoolExecutor

import italic
import ots
import uharfbuzz as hb
from fontTools.pens.areaPen import AreaPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import RecordingPen
from fontTools.ttLib import TTFont

import edits
from build import ASCENT, DESCENT, DIAGONALS, FONTS, OUT, SYMBOLS, UPM, UPSTREAM, WEIGHTS, Outline, contours_at, simple, variants
from static import STATIC, STYLES, file_name, style_name


def shape(path, text, features=None, variations=None):
    font = hb.Font(hb.Face(path.read_bytes()))
    font.set_variations(variations or {})
    buffer = hb.Buffer()
    buffer.add_str(text)
    buffer.guess_segment_properties()
    hb.shape(font, buffer, features or {})
    return [font.glyph_to_string(i.codepoint) for i in buffer.glyph_infos], [p.x_advance for p in buffer.glyph_positions]


def outline(font, name, location):
    pen = RecordingPen()
    font.getGlyphSet(location=location)[name].draw(pen)
    return [point for _, points in pen.value for point in points]


def bends(contour):
    """How much the outline turns at every point, in degrees; None next to a side that is too short to tell."""
    out = []
    for i, (x, y, _) in enumerate(contour):
        (x0, y0, _), (x1, y1, _) = contour[i - 1], contour[(i + 1) % len(contour)]
        a, b = (x - x0, y - y0), (x1 - x, y1 - y)
        short = min(math.hypot(*a), math.hypot(*b)) < 20
        out.append(None if short else math.degrees(math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1])))
    return out


def check_slant(font):
    """Every curve of the italic is as smooth as in the upright, and no point strays from its slanted place."""
    upright, errors = TTFont(OUT / "LiteSans[wght].ttf"), []
    for name in simple(font):
        ends = [None] + [dict(v.axes) for v in upright["gvar"].variations[name]]
        for axes in ends:
            old, new = (contours_at(Outline.read(f, name), axes)[0] for f in (upright, font))
            if [p[:2] for c in old for p in c] == [p[:2] for c in new for p in c]:
                continue  # an arrow or another picture
            for a, b in zip(old, new):
                a = [(*italic.slanted(x, y), on) for x, y, on in a]
                if edits.span(b)[2] - edits.span(b)[0] == edits.span(b)[3] - edits.span(b)[1]:
                    continue  # a circle
                far = max(math.dist(p[:2], q[:2]) for p, q in zip(a, b))
                if far > 32 and name not in ("copyright", "copyright.case", "registered", "bullet", "parenleft_c_parenright.liga"):
                    errors.append(f"{name} has a point {far:.0f} units off at {axes}")
                for p, q, point in zip(bends(a), bends(b), b):
                    if p is not None and q is not None and abs(p) < 6 and abs(q) > 14:  # less does not show, even at 200 px
                        errors.append(f"{name} has a kink of {q:.0f} degrees at {point[:2]} at {axes}")
    return errors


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
    named = [i.coordinates["wght"] for i in font["fvar"].instances]
    expect(named == list(STYLES), f"named weights are {named}")
    feature = "ss01" if spec["family"] == "Lite Mono" else "zero"
    expect(shape(path, "0")[0] != shape(path, "0", {feature: True})[0], f"{feature} does not change the zero")
    if spec["family"] == "Lite Sans":
        if spec["style"] == "Italic":
            errors += check_slant(font)
        for name in ("S", "s") if spec["style"] != "Italic" else ():  # only the two cuts at the ends move, never the spine
            ours, theirs = (outline(f, name, {"wght": 400}) for f in (font, base))
            moved = [p for p, q in zip(ours, theirs) if max(abs(p[0] - q[0] * scale), abs(p[1] - q[1] * scale)) > 3]
            expect(len(ours) == len(theirs) and len(moved) <= 4, f"the middle of the {name} is not that of the base font")
        expect(shape(path, "I", {"ss01": True})[0] == ["I.ss01"], "ss01 does nothing")
        expect(shape(path, "aá", {"ss02": True})[0] == ["a.ss02", "aacute.ss02"], "ss02 does nothing")
        expect(shape(path, "0", {"zero": True, "tnum": True})[0] == ["zero.tf.zero"], "zero with tnum")
        expect(len(shape(path, "fl")[0]) == 2 and len(shape(path, "fi")[0]) == 1, "fl or fi ligature")
    return errors


def measure(glyphs, name):
    area, bounds = AreaPen(glyphs), BoundsPen(glyphs)
    glyphs[name].draw(area)
    glyphs[name].draw(bounds)
    return abs(area.value), bounds.bounds or (0, 0, 0, 0)


def check_static(job):
    """The files of one weight against the variable font at that weight."""
    spec, weight = job
    name, italic = file_name(spec, weight), spec["style"] == "Italic"
    errors = []

    def expect(ok, message):
        if not ok:
            errors.append(f"{name}: {message}")

    variable = TTFont(OUT / f"{spec['out']}.ttf")
    source = variable.getGlyphSet(location={"wght": weight})
    ttf = TTFont(STATIC / "ttf" / f"{name}.ttf")
    outlines = ttf.getGlyphSet()
    text = "Affinity 0123 “Quote” Ångström Việt Привет Ελλάδα -> != fl"
    shaped = shape(OUT / f"{spec['out']}.ttf", text, variations={"wght": weight})

    for kind in ("ttf", "otf", "woff2"):
        path = STATIC / kind / f"{name}.{kind}"
        result = ots.sanitize(str(path), "/dev/null", capture_output=True)
        expect(result.returncode == 0 and b"ERROR" not in result.stderr, f"{kind} rejected by the browser sanitizer: {result.stderr[-300:]}")
        font = TTFont(path)
        expect(font.getBestCmap() == variable.getBestCmap(), f"{kind} has other characters")
        expect(not {"fvar", "gvar", "HVAR", "MVAR", "avar", "STAT"} & set(font.keys()), f"{kind} still has variations")

        # What Windows, macOS and design apps read to list the styles under one family.
        names, os2, head = font["name"], font["OS/2"], font["head"]
        family = names.getDebugName(16) or names.getDebugName(1)
        style = names.getDebugName(17) or names.getDebugName(2)
        expect((family, style) == (spec["family"], style_name(weight, italic)), f"{kind} is listed as {family} {style}")
        expect(names.getDebugName(2) in ("Regular", "Italic", "Bold", "Bold Italic"), f"{kind} has a style old Windows apps don't know")
        expect(names.getDebugName(6) == name, f"{kind} has the wrong PostScript name")
        expect(os2.usWeightClass == weight, f"{kind} has the wrong weight")
        bold = weight == 700
        expect((bool(os2.fsSelection & 1), bool(os2.fsSelection & 32), bool(os2.fsSelection & 64)) == (italic, bold, not italic and not bold), f"{kind} style flags")
        expect(head.macStyle == bold | italic << 1, f"{kind} Mac style flags")
        hhea = font["hhea"]
        expect((hhea.ascent, hhea.descent, hhea.lineGap) == (ASCENT, DESCENT, 0), f"{kind} line box differs")

        if kind != "woff2":
            found = shape(path, text)
            if kind == "ttf":
                expect(found[0] == shaped[0], "letters are chosen differently than in the variable font")
            expect(all(abs(a - b) <= 2 for a, b in zip(found[1], shaped[1])) and len(found[1]) == len(shaped[1]), f"{kind} is spaced differently")

    otf = TTFont(STATIC / "otf" / f"{name}.otf").getGlyphSet()
    for glyph in ttf.getGlyphOrder():
        (area, box), (cubic, cubic_box) = measure(outlines, glyph), measure(otf, glyph)
        expect(abs(area - cubic) <= 0.01 * area + 200, f"{glyph} differs between TTF and OTF")
        expect(all(abs(a - b) <= 2 for a, b in zip(box, cubic_box)), f"{glyph} has another size in the OTF")
        _, original = measure(source, glyph)
        expect(all(abs(a - b) <= 3 for a, b in zip(box, original)), f"{glyph} has another size than in the variable font")
    return errors


if __name__ == "__main__":
    with ProcessPoolExecutor() as pool:
        problems = [e for result in pool.map(check, FONTS) for e in result]
        jobs = [(spec, weight) for spec in FONTS for weight in STYLES]
        problems += [e for result in pool.map(check_static, jobs) for e in result]
    print("\n".join(problems[:40]) or "All checks passed")
    sys.exit(bool(problems))
