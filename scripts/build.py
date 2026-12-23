"""Builds Lite Sans, Lite Mono and Lite Serif from the fonts in sources/upstream.

    python scripts/build.py

Every change to the base fonts is in this file and shapes.py, so the same command always gives the same fonts.
"""

import math
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.ttLib import TTFont
from fontTools.ttLib.scaleUpem import scale_upem
from fontTools.ttLib.tables import otTables as ot
from fontTools.ttLib.tables._g_l_y_f import Glyph, GlyphCoordinates
from fontTools.ttLib.tables.ttProgram import Program
from fontTools.ttLib.tables.TupleVariation import TupleVariation
from fontTools.varLib import instancer
from fontTools.varLib.hvar import add_HVAR
from fontTools.varLib.iup import iup_delta

import shapes

ROOT = Path(__file__).resolve().parent.parent
UPSTREAM = ROOT / "sources" / "upstream"
OUT = ROOT / "fonts"

VERSION = "0.000"
UPM = 2000
ASCENT, DESCENT = 2132, -600  # Manrope's line box, shared by the three families
OVERLAP = 0x40
URL = "https://github.com/rahmanhp/litefonts"

# `em` is the size of the upstream em in the new font: it lines up the x-heights of the families.
FONTS = [
    dict(src="Manrope.ttf", out="LiteSans[wght]", family="Lite Sans", style="Regular", base="Manrope", em=2000),
    dict(src="JetBrainsMono.ttf", out="LiteMono[wght]", family="Lite Mono", style="Regular", base="JetBrains Mono", em=1018),
    dict(src="JetBrainsMono-Italic.ttf", out="LiteMono-Italic[wght]", family="Lite Mono", style="Italic", base="JetBrains Mono", em=1018),
    dict(src="Literata.ttf", out="LiteSerif[opsz,wght]", family="Lite Serif", style="Regular", base="Literata", em=962),
    dict(src="Literata-Italic.ttf", out="LiteSerif-Italic[opsz,wght]", family="Lite Serif", style="Italic", base="Literata", em=962),
]

SYMBOLS = {
    "command": [0x2318],
    "option": [0x2325],
    "shift": [0x21E7],
    "control": [0x2303],
    "enter": [0x21B5, 0x23CE],
    "delete": [0x232B],
    "check": [0x2713],
    "cross": [0x2715],
}
DIAGONALS = {0x2197: 45, 0x2196: 135, 0x2199: 225, 0x2198: 315}


class Outline:
    """A glyph with its variations written out in full, so it can be cut, moved and joined."""

    def __init__(self, coords, on, ends, advance, regions):
        self.coords, self.on, self.ends, self.advance = coords, on, ends, advance
        self.regions = regions  # [(axes, point deltas, advance delta)]

    @classmethod
    def read(cls, font, name):
        glyph = font["glyf"][name]
        assert not glyph.isComposite(), name
        advance, lsb = font["hmtx"][name]
        coords = [tuple(p) for p in glyph.coordinates]
        n = len(coords)
        shift = lsb - glyph.xMin
        phantom = [(-shift, 0), (advance - shift, 0), (0, 0), (0, 0)]
        regions = []
        for var in font["gvar"].variations.get(name, []):
            deltas = list(var.coordinates)
            if None in deltas:
                deltas = iup_delta(deltas, coords + phantom, list(glyph.endPtsOfContours))
            deltas = [tuple(d) for d in deltas]
            regions.append((dict(var.axes), deltas[:n], deltas[n + 1][0] - deltas[n][0]))
        return cls(coords, [f & 1 for f in glyph.flags], list(glyph.endPtsOfContours), advance, regions)

    @classmethod
    def draw(cls, masters):
        """From [(axes or None, contours, advance)]; the first entry is the default master."""
        flat = [[p for c in contours for p in c] for _, contours, _ in masters]
        base, base_advance = flat[0], masters[0][2]
        ends, total = [], 0
        for contour in masters[0][1]:
            total += len(contour)
            ends.append(total - 1)
        regions = []
        for (axes, _, advance), points in zip(masters[1:], flat[1:]):
            assert [p[2] for p in points] == [p[2] for p in base]
            regions.append((axes, [(p[0] - q[0], p[1] - q[1]) for p, q in zip(points, base)], advance - base_advance))
        return cls([(x, y) for x, y, _ in base], [p[2] for p in base], ends, base_advance, regions)

    def rotated(self, degrees, scale):
        xs, ys = [p[0] for p in self.coords], [p[1] for p in self.coords]
        cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
        c, s = math.cos(math.radians(degrees)) * scale, math.sin(math.radians(degrees)) * scale

        def turn(x, y):
            return x * c - y * s, x * s + y * c

        coords = [(cx + turn(x - cx, y - cy)[0], cy + turn(x - cx, y - cy)[1]) for x, y in self.coords]
        regions = [(axes, [turn(*d) for d in deltas], adv) for axes, deltas, adv in self.regions]
        return Outline(coords, self.on, self.ends, self.advance, regions)

    def plus(self, other):
        """Adds the contours of another outline; the advance stays."""
        n = len(self.coords)
        keys = {tuple(sorted(a.items())): (a, d, v) for a, d, v in self.regions}
        extra = {tuple(sorted(a.items())): d for a, d, _ in other.regions}
        regions = []
        for key, (axes, deltas, adv) in keys.items():
            regions.append((axes, deltas + extra.pop(key, [(0, 0)] * len(other.coords)), adv))
        assert not extra, "unknown region"
        return Outline(
            self.coords + other.coords, self.on + other.on, self.ends + [e + n for e in other.ends], self.advance, regions
        )

    def without(self, contour):
        start = self.ends[contour - 1] + 1 if contour else 0
        stop = self.ends[contour] + 1
        size = stop - start
        ends = self.ends[:contour] + [e - size for e in self.ends[contour + 1 :]]
        regions = [(a, d[:start] + d[stop:], v) for a, d, v in self.regions]
        return Outline(self.coords[:start] + self.coords[stop:], self.on[:start] + self.on[stop:], ends, self.advance, regions)

    def widened(self, by):
        """`by` is the extra advance: (default, {region key: value})."""
        base, extra = by
        self.advance += base
        self.regions = [(a, d, v + extra[tuple(sorted(a.items()))] - base) for a, d, v in self.regions]
        return self

    def write(self, font, name, codepoints=()):
        glyph = Glyph()
        glyph.numberOfContours = len(self.ends)
        glyph.coordinates = GlyphCoordinates([(round(x), round(y)) for x, y in self.coords])
        glyph.flags = bytearray(self.on)
        glyph.flags[0] |= OVERLAP
        glyph.endPtsOfContours = self.ends
        glyph.program = Program()
        glyph.program.fromBytecode(b"")
        if name not in font["glyf"].glyphs:
            font.setGlyphOrder(font.getGlyphOrder() + [name])
        font["glyf"].glyphs[name] = glyph
        font["glyf"].glyphOrder = font.getGlyphOrder()
        glyph.recalcBounds(font["glyf"])
        font["hmtx"][name] = (round(self.advance), glyph.xMin)
        font["gvar"].variations[name] = [
            TupleVariation(axes, [(round(x), round(y)) for x, y in deltas] + [(0, 0), (round(adv), 0), (0, 0), (0, 0)])
            for axes, deltas, adv in self.regions
        ]
        for cp in codepoints:
            for table in font["cmap"].tables:
                if table.isUnicode() and (cp < 0x10000 or table.format == 12):
                    table.cmap[cp] = name


def weight_regions(font):
    """The two ends of the weight axis, as gvar regions and as normalized locations."""
    return [
        ({"wght": (-1.0, -1.0, 0.0)}, {"wght": -1.0}),
        ({"wght": (0.0, 1.0, 1.0)}, {"wght": 1.0}),
    ]


def masters(font):
    return [(None, {})] + weight_regions(font)


def box(font, name, location):
    glyphs = font.getGlyphSet(location=location, normalized=True)
    pen = BoundsPen(glyphs)
    glyphs[name].draw(pen)
    return pen.bounds


def advance(font, name, location):
    return font.getGlyphSet(location=location, normalized=True)[name].width


def keep_widths(font):
    """Some accented letters vary in width only through HVAR. Copy that to gvar, because HVAR is rebuilt from it."""
    variations, order = font["gvar"].variations, font.getGlyphOrder()
    regions = {key(v.axes): v.axes for name in order for v in variations[name]}
    regions = sorted(regions.values(), key=len)

    def widths(axes):
        location = {tag: peak for tag, (_, peak, _) in axes.items()}
        glyphs = font.getGlyphSet(location=location, normalized=True)
        return {name: glyphs[name].width for name in idle}

    idle = [name for name in order if not variations[name]]
    base, found = widths({}), []
    for axes in regions:
        now = widths(axes)
        inside = [d for a, d in found if all(axes.get(tag) == value for tag, value in a.items())]
        found.append((axes, {name: now[name] - base[name] - sum(d[name] for d in inside) for name in idle}))
    for name in idle:
        glyph = font["glyf"][name]
        if not any(round(d[name]) for _, d in found):
            continue
        count = len(glyph.components) if glyph.isComposite() else len(getattr(glyph, "coordinates", []))
        variations[name] = [
            TupleVariation(axes, [(0, 0)] * (count + 1) + [(round(d[name]), 0), (0, 0), (0, 0)]) for axes, d in found
        ]


def add_feature(font, tag, mapping, label=None):
    """Appends a one-to-one substitution that runs after every existing lookup."""
    gsub = font["GSUB"].table
    lookup = ot.Lookup()
    lookup.LookupType, lookup.LookupFlag = 1, 0
    sub = ot.SingleSubst()
    sub.mapping = dict(mapping)
    lookup.SubTable, lookup.SubTableCount = [sub], 1
    gsub.LookupList.Lookup.append(lookup)
    gsub.LookupList.LookupCount = len(gsub.LookupList.Lookup)
    index = gsub.LookupList.LookupCount - 1

    records = gsub.FeatureList.FeatureRecord
    existing = [r for r in records if r.FeatureTag == tag]
    if existing:
        for r in {id(r.Feature): r for r in existing}.values():
            r.Feature.LookupListIndex.append(index)
            r.Feature.LookupCount += 1
        return

    record = ot.FeatureRecord()
    record.FeatureTag = tag
    record.Feature = ot.Feature()
    record.Feature.FeatureParams = None
    record.Feature.LookupListIndex, record.Feature.LookupCount = [index], 1
    if label:
        params = ot.FeatureParamsStylisticSet()
        params.Version = 0
        params.UINameID = font["name"].addMultilingualName({"en": label}, ttFont=font, mac=False)
        record.Feature.FeatureParams = params
    old = list(records)
    new = sorted(old + [record], key=lambda r: r.FeatureTag)
    moved = {i: next(j for j, r in enumerate(new) if r is o) for i, o in enumerate(old)}
    at = next(j for j, r in enumerate(new) if r is record)
    for script in gsub.ScriptList.ScriptRecord:
        systems = [script.Script.DefaultLangSys] + [l.LangSys for l in script.Script.LangSysRecord]
        for system in filter(None, systems):
            system.FeatureIndex = sorted([moved[i] for i in system.FeatureIndex] + [at])
            system.FeatureCount = len(system.FeatureIndex)
            if system.ReqFeatureIndex != 0xFFFF:
                system.ReqFeatureIndex = moved[system.ReqFeatureIndex]
    variations = getattr(gsub, "FeatureVariations", None)
    if variations:
        for rec in variations.FeatureVariationRecord:
            for s in rec.FeatureTableSubstitution.SubstitutionRecord:
                s.FeatureIndex = moved[s.FeatureIndex]
    gsub.FeatureList.FeatureRecord = new
    gsub.FeatureList.FeatureCount = len(new)


def add_symbols(font, mono):
    cmap = font.getBestCmap()
    line = cmap[0x2192]
    has_plain_arrow = not font["glyf"][line].isComposite()
    if has_plain_arrow:
        for cp, degrees in DIAGONALS.items():
            if cp not in cmap:
                Outline.read(font, line).rotated(degrees, 0.9).write(font, f"uni{cp:04X}", [cp])
    names = {}
    drawn = []
    minus = cmap[0x2212]
    middle = (box(font, line, {})[1] + box(font, line, {})[3]) / 2
    for axes, location in masters(font):
        b = box(font, minus, location)
        width = advance(font, line, {}) if mono else 1640
        size = 1010 if mono else 1400
        drawn.append((axes, shapes.symbols(width / 2, middle, size, min(b[3] - b[1], size * 0.115)), width))
    for key, cps in SYMBOLS.items():
        missing = [cp for cp in cps if cp not in cmap]
        if missing:
            name = names[key] = f"uni{missing[0]:04X}"
            Outline.draw([(a, s[key], w) for a, s, w in drawn]).write(font, name, missing)
    return names


def add_slashed_zero(font, mapping, round_corners):
    for name, new in mapping.items():
        zero = Outline.read(font, name)
        drawn = []
        start = zero.ends[0] + 1
        for axes, _, _ in [(None, None, None)] + zero.regions:
            deltas = next((d for a, d, _ in zero.regions if a is axes), [(0, 0)] * len(zero.coords))
            pts = [(x + dx, y + dy) for (x, y), (dx, dy) in zip(zero.coords, deltas)]
            outer, inner = pts[:start], pts[start:]
            if max(p[0] for p in inner) > max(p[0] for p in outer):
                outer, inner = inner, outer
            b = min(p[0] for p in inner), min(p[1] for p in inner), max(p[0] for p in inner), max(p[1] for p in inner)
            side = b[0] - min(p[0] for p in outer)
            thin = b[1] - min(p[1] for p in outer)
            w = 0.8 * side if round_corners else 1.1 * thin
            rx, ry = (b[2] - b[0]) / 2, (b[3] - b[1]) / 2
            if round_corners:
                rx = ry = min(rx, ry)
            drawn.append((axes, shapes.slash(b, (rx, ry), min(side, thin) * 0.55, w), 0))
        zero.plus(Outline.draw(drawn)).write(font, new)
    add_feature(font, "zero", mapping)


def key(axes):
    return tuple(sorted(axes.items()))


def change_sans(font):
    """Lite Sans: a lowercase l with a tail, a capital I with bars (ss01), a slashed zero (zero)."""
    glyf = font["glyf"]
    bars = [_bar(font, loc) for _, loc in masters(font)]
    stems = [box(font, "l", loc) for _, loc in masters(font)]
    capitals = [box(font, "I", loc) for _, loc in masters(font)]
    old_l, old_i = [advance(font, "l", l) for _, l in masters(font)], [advance(font, "I", l) for _, l in masters(font)]

    tails, extra_l, serifs, extra_i = [], [], [], []
    for (axes, _), bar, stem, cap, wl, wi in zip(masters(font), bars, stems, capitals, old_l, old_i):
        w = stem[2] - stem[0]
        contour, end = shapes.tailed_l(stem[0], w, bar, stem[3])
        tails.append((axes, [contour], 0))
        extra_l.append(end + 0.32 * stem[0] - wl)
        cw = cap[2] - cap[0]
        width = cw + 400
        serifs.append((axes, [shapes.serif_i((cap[0] + cap[2]) / 2, cw, bar, cap[3], width)], 0))
        extra_i.append(400 - 120)

    def table(values):
        return values[0], {key(a): v for (a, _), v in zip(weight_regions(font), values[1:])}

    ls = [n for n in ("l", "lacute", "uni013C", "lcommaaccent", "ldot", "lslash", "uni1E37") if n in glyf.glyphs]
    capital_is = ["I", "Iacute", "Icircumflex", "Idieresis", "Idotaccent", "Igrave", "Imacron", "Iogonek", "Itilde"]
    changed = []
    straight = {n: Outline.read(font, n) for n in ls + capital_is if n in glyf.glyphs and not glyf[n].isComposite()}

    def stem_of(outline, stem):
        """The contour that is the plain stem of l or I."""
        start = 0
        for i, end in enumerate(outline.ends):
            pts = outline.coords[start : end + 1]
            xs, ys = [p[0] for p in pts], [p[1] for p in pts]
            if len(pts) == 4 and abs(max(ys) - stem[3]) < 3 and min(ys) == 0 and abs(max(xs) - min(xs) - stem[2] + stem[0]) < 3:
                return i, min(xs) - stem[0]
            start = end + 1
        return None

    def moved(masters_, dx):
        return [(a, [[(x + dx, y, on) for x, y, on in c] for c in cs], w) for a, cs, w in masters_]

    for name in ls:
        outline = straight.get(name)
        found = outline and stem_of(outline, stems[0])
        if not found:
            continue
        i, dx = found
        outline.without(i).plus(Outline.draw(moved(tails, dx))).widened(table(extra_l)).write(font, name)
        changed.append(name)

    alternates = {}
    for name in capital_is:
        outline = straight.get(name)
        found = outline and stem_of(outline, capitals[0])
        if not found:
            continue
        i, dx = found
        new = outline.without(i).plus(Outline.draw(moved(serifs, dx))).widened(table(extra_i))
        # The bars need room on the left: move everything by half of the extra width.
        new.coords = [(x + extra_i[0] / 2, y) for x, y in new.coords]
        new.write(font, f"{name}.ss01")
        alternates[name] = f"{name}.ss01"
    add_feature(font, "ss01", alternates, "Capital I with bars")

    # f + l reads better as two letters now that the l has a tail.
    for lookup in font["GSUB"].table.LookupList.Lookup:
        for sub in lookup.SubTable:
            if getattr(sub, "ligatures", None):
                for first in list(sub.ligatures):
                    sub.ligatures[first] = [x for x in sub.ligatures[first] if x.LigGlyph not in ("fl", "f_f_l")]
    add_slashed_zero(font, {"zero": "zero.zero", "zero.tf": "zero.tf.zero"}, True)
    return changed, alternates


def _bar(font, location):
    b = box(font, font.getBestCmap()[0x2212], location)
    return b[3] - b[1]


def rename(font, spec):
    family, style, base = spec["family"], spec["style"], spec["base"]
    names = font["name"]
    original = names.getDebugName(0)
    designer = names.getDebugName(9)
    # Labels stored in the standard IDs (Manrope keeps "ExtraLight" in 17) move to their own ID before the cleanup.
    fvar, stat = font["fvar"], font["STAT"].table
    labels = [(i, "subfamilyNameID") for i in fvar.instances] + [(v, "ValueNameID") for v in stat.AxisValueArray.AxisValue]
    for item, field in labels:
        if getattr(item, field) < 256 and getattr(item, field) != 2:
            text = names.getDebugName(getattr(item, field))
            setattr(item, field, names.addMultilingualName({"en": text}, ttFont=font, mac=False, minNameID=255))
    stat.ElidedFallbackNameID = 2
    for instance in fvar.instances:
        if instance.postscriptNameID != 0xFFFF and all(instance.coordinates[a.axisTag] == a.defaultValue for a in fvar.axes):
            instance.postscriptNameID = 6
    ps = f"{family.replace(' ', '')}-{style}"
    names.names = [r for r in names.names if r.nameID > 25 and r.platformID == 3]
    values = {
        0: f"Copyright 2026 The Lite Fonts Project Authors ({URL}). Based on {base}: {original}",
        1: family,
        2: style,
        3: f"{VERSION};LITE;{ps}",
        4: f"{family} {style}",
        5: f"Version {VERSION}",
        6: ps,
        8: "Lite Design System",
        9: f"{designer} ({base}); changes by Lite Design System",
        10: f"{family} is a modified version of {base}, made for Lite Design System.",
        11: "https://litedesignsystem.vercel.app",
        13: "This Font Software is licensed under the SIL Open Font License, Version 1.1. "
        "This license is available with a FAQ at: https://openfontlicense.org",
        14: "https://openfontlicense.org",
        25: family.replace(" ", "") + ("Italic" if style == "Italic" else ""),
    }
    for name_id, value in values.items():
        names.setName(value, name_id, 3, 1, 0x409)
    for record in names.names:
        text, prefix = record.toUnicode(), base.replace(" ", "")
        if text.startswith(prefix):  # PostScript names of the named weights
            record.string = family.replace(" ", "") + text[len(prefix) :]
    font["OS/2"].achVendID = "LITE"
    font["head"].fontRevision = float(VERSION)


def set_line_box(font):
    hhea, os2 = font["hhea"], font["OS/2"]
    hhea.ascent, hhea.descent, hhea.lineGap = ASCENT, DESCENT, 0
    os2.sTypoAscender, os2.sTypoDescender, os2.sTypoLineGap = ASCENT, DESCENT, 0
    os2.fsSelection |= 1 << 7
    head = font["head"]
    os2.usWinAscent, os2.usWinDescent = max(ASCENT, head.yMax), max(-DESCENT, -head.yMin)


def build(spec):
    font = TTFont(UPSTREAM / spec["src"], recalcTimestamp=False)
    if spec["src"] == "Manrope.ttf":
        font = instancer.instantiateVariableFont(font, {"wght": (200, 400, 800)})
        font["OS/2"].usWeightClass = 400
    font["head"].unitsPerEm = spec["em"]
    if spec["em"] != UPM:
        scale_upem(font, UPM)
    # Vertical writing metrics are not used by any of the scripts these fonts support.
    for tag in ("vhea", "vmtx", "VVAR"):
        if tag in font:
            del font[tag]
    for glyph in font.getGlyphOrder():
        font["glyf"][glyph]
        if glyph not in font["gvar"].variations:
            font["gvar"].variations[glyph] = []

    keep_widths(font)
    mono = spec["family"] == "Lite Mono"
    add_symbols(font, mono)
    if spec["family"] == "Lite Sans":
        change_sans(font)
    if spec["family"] == "Lite Serif":
        add_slashed_zero(font, {"zero": "zero.zero"}, False)

    del font["HVAR"]
    font["maxp"].recalc(font)
    font["post"].extraNames, font["post"].mapping = [], {}
    add_HVAR(font)
    set_line_box(font)
    rename(font, spec)

    OUT.mkdir(exist_ok=True)
    font.save(OUT / f"{spec['out']}.ttf")
    font = TTFont(OUT / f"{spec['out']}.ttf", recalcTimestamp=False)
    set_line_box(font)
    font.save(OUT / f"{spec['out']}.ttf")
    font.flavor = "woff2"
    font.save(OUT / f"{spec['out']}.woff2")
    print(spec["out"], font["maxp"].numGlyphs, "glyphs")


if __name__ == "__main__":
    with ProcessPoolExecutor() as pool:
        list(pool.map(build, FONTS))
