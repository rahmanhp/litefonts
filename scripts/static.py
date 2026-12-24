"""fonts/*.ttf → fonts/static: one file per weight, as TTF, OTF and WOFF2.

    python scripts/static.py

For apps that can't read variable fonts. Run it after build.py; its output is committed, because the site builds its
ZIPs without Python. Lite Serif is cut at its default optical size.
"""

import shutil
from concurrent.futures import ProcessPoolExecutor

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.filterPen import FilterPen
from fontTools.pens.qu2cuPen import Qu2CuPen
from fontTools.pens.t2CharStringPen import T2CharStringPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import OverlapMode, instantiateVariableFont

from build import FONTS, OUT, VERSION

STATIC = OUT / "static"
STYLES = {200: "ExtraLight", 300: "Light", 400: "Regular", 500: "Medium", 600: "SemiBold", 700: "Bold", 800: "ExtraBold"}


def style_name(weight, italic):
    if not italic:
        return STYLES[weight]
    return "Italic" if weight == 400 else f"{STYLES[weight]} Italic"


def file_name(spec, weight):
    return f"{spec['family']}-{style_name(weight, spec['style'] == 'Italic')}".replace(" ", "")


def rename(font, spec, weight):
    """Old Windows apps know four styles per family, so the other weights get a family of their own in IDs 1 and 2;
    IDs 16 and 17 bring them together again everywhere else."""
    italic = spec["style"] == "Italic"
    family, style = spec["family"], style_name(weight, italic)
    ps, linked = file_name(spec, weight), weight in (400, 700)
    names = font["name"]
    used = {f.Feature.FeatureParams.UINameID for f in font["GSUB"].table.FeatureList.FeatureRecord if getattr(f.Feature, "FeatureParams", None)}
    names.names = [r for r in names.names if (r.nameID < 256 and r.nameID not in (16, 17, 25)) or r.nameID in used]
    values = {
        1: family if linked else f"{family} {STYLES[weight]}",
        2: style if linked else "Italic" if italic else "Regular",
        3: f"{VERSION};LITE;{ps}",
        4: f"{family} {style}",
        6: ps,
    }
    if not linked:
        values |= {16: family, 17: style}
    for name_id, value in values.items():
        names.setName(value, name_id, 3, 1, 0x409)

    os2, bold = font["OS/2"], weight == 700
    os2.usWeightClass = weight
    os2.fsSelection = os2.fsSelection & ~0b1100001 | italic << 0 | bold << 5 | (not italic and not bold) << 6
    font["head"].macStyle = bold << 0 | italic << 1


class StartPoint(FilterPen):
    """Gives a contour made only of off-curve points (the round dots) the start point that is implied in a TTF."""

    def qCurveTo(self, *points):
        if points[-1] is None:
            (ax, ay), (bx, by) = points[-2], points[0]
            start = ((ax + bx) / 2, (ay + by) / 2)
            self._outPen.moveTo(start)
            points = (*points[:-1], start)
        self._outPen.qCurveTo(*points)


def to_otf(font, ps):
    """The same outlines as cubic curves. They stay within one unit of 2000 of the TTF."""
    glyphs, order = font.getGlyphSet(), font.getGlyphOrder()
    charstrings = {}
    for name in order:
        pen = T2CharStringPen(glyphs[name].width, glyphs)
        glyphs[name].draw(StartPoint(Qu2CuPen(pen, 1, all_cubic=True, reverse_direction=True)))
        charstrings[name] = pen.getCharString()
    for tag in ("glyf", "loca", "prep", "gasp"):
        if tag in font:
            del font[tag]
    names = font["name"]
    info = {
        "version": VERSION,
        "FullName": names.getDebugName(4),
        "FamilyName": names.getDebugName(16) or names.getDebugName(1),
        "Weight": STYLES[font["OS/2"].usWeightClass],
        "ItalicAngle": font["post"].italicAngle,
        "isFixedPitch": bool(font["post"].isFixedPitch),
    }
    builder = FontBuilder(font=font)
    builder.isTTF = False
    font.sfntVersion = "OTTO"
    font["maxp"].tableVersion = 0x00005000
    builder.setupCFF(ps, info, charstrings, {})
    font["post"].formatType = 3.0
    return font


def cut(job):
    spec, weight = job
    font = TTFont(OUT / f"{spec['out']}.ttf", recalcTimestamp=False)
    location = {axis.axisTag: axis.defaultValue for axis in font["fvar"].axes} | {"wght": weight}
    font = instantiateVariableFont(font, location, overlap=OverlapMode.REMOVE)
    if "STAT" in font:
        del font["STAT"]
    rename(font, spec, weight)
    name = file_name(spec, weight)
    font.save(STATIC / "ttf" / f"{name}.ttf")
    font.flavor = "woff2"
    font.save(STATIC / "woff2" / f"{name}.woff2")
    font = TTFont(STATIC / "ttf" / f"{name}.ttf", recalcTimestamp=False)
    to_otf(font, name).save(STATIC / "otf" / f"{name}.otf")


if __name__ == "__main__":
    shutil.rmtree(STATIC, ignore_errors=True)
    for kind in ("ttf", "otf", "woff2"):
        (STATIC / kind).mkdir(parents=True)
    jobs = [(spec, weight) for spec in FONTS for weight in STYLES]
    with ProcessPoolExecutor() as pool:
        list(pool.map(cut, jobs))
    print(f"{len(jobs)} styles in TTF, OTF and WOFF2")
