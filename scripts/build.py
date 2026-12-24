"""Builds Lite Sans, Lite Mono and Lite Serif from the fonts in sources/upstream.

    python scripts/build.py

Every change to the base fonts is in this file and shapes.py, so the same command always gives the same fonts.
"""

import copy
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

import edits
import italic
import shapes

ROOT = Path(__file__).resolve().parent.parent
UPSTREAM = ROOT / "sources" / "upstream"
OUT = ROOT / "fonts"

# x.y.z as x.0yz: 0.0.1 is 0.001. Raise it with every release: Windows keeps an old file when both have the same number.
VERSION = "0.001"
UPM = 2000
ASCENT, DESCENT = 2132, -600  # Manrope's line box, shared by the three families
WEIGHTS = (200, 400, 800)  # lightest, default, heaviest; the same in every family
OVERLAP = 0x40
URL = "https://github.com/rahmanhp/litefonts"

# `em` is the size of the upstream em in the new font: it lines up the x-heights of the families.
FONTS = [
    dict(src="Manrope.ttf", out="LiteSans[wght]", family="Lite Sans", style="Regular", base="Manrope", em=2000),
    dict(src="Manrope.ttf", out="LiteSans-Italic[wght]", family="Lite Sans", style="Italic", base="Manrope", em=2000),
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
# Pictures don't lean: arrows, keys, the check and the cross.
UPRIGHT = {*range(0x2190, 0x2200), 0x2303, 0x2318, 0x2325, 0x232B, 0x23CE, 0x25CA, 0x2713, 0x2715}
RINGS = {0xA9, 0xAE, 0x2022}  # © ® •: the letter leans, the circle around it doesn't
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


def every_end(font):
    """Every region of the font as (axes, normalized location), the smaller ones first; starts with the default."""
    seen = {}
    for name in font.getGlyphOrder():
        for var in font["gvar"].variations[name]:
            seen.setdefault(key(var.axes), dict(var.axes))
    regions = sorted(seen.values(), key=lambda a: (len(a), key(a)))
    return [(None, {})] + [(a, {tag: peak for tag, (_, peak, _) in a.items()}) for a in regions]


def contours_at(outline, axes):
    """The contours and the advance of an outline at the end of the axes that `axes` names."""
    points, advance = list(outline.coords), outline.advance
    for a, deltas, extra in outline.regions if axes else []:
        if all(axes.get(tag) == value for tag, value in a.items()):
            points = [(x + dx, y + dy) for (x, y), (dx, dy) in zip(points, deltas)]
            advance += extra
    out, start = [], 0
    for end in outline.ends:
        out.append([(x, y, on) for (x, y), on in zip(points[start : end + 1], outline.on[start : end + 1])])
        start = end + 1
    return out, advance


def from_ends(drawn):
    """The opposite of contours_at: [(axes, contours, advance)] to an outline."""
    outline = Outline.draw(drawn)
    done = []
    for axes, deltas, advance in outline.regions:
        for a, d, v in done:
            if a != axes and all(axes.get(tag) == value for tag, value in a.items()):
                deltas = [(x - dx, y - dy) for (x, y), (dx, dy) in zip(deltas, d)]
                advance -= v
        done.append((axes, deltas, advance))
    outline.regions = [(a, d, v) for a, d, v in done if v or any(x or y for x, y in d)]
    return outline


def redraw(font, name, edit, new_name=None):
    """edit(contours, advance, axes, location) -> (contours, advance), run at every end of the axes."""
    outline = Outline.read(font, name)
    drawn = []
    for axes, location in font.ends:
        contours, advance = contours_at(outline, axes)
        contours, advance = edit(contours, advance, axes, location)
        drawn.append((axes, contours, advance))
    from_ends(drawn).write(font, new_name or name)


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


def simple(font):
    return [n for n in font.getGlyphOrder() if not font["glyf"][n].isComposite() and font["glyf"][n].numberOfContours > 0]


def variants(font, letter):
    """The glyph of a letter and of its accented forms, as far as they are drawn and not built from components."""
    names = [name for cp, name in font.getBestCmap().items() if edits.base_letter(cp) == letter]
    return [n for n in dict.fromkeys(names) if not font["glyf"][n].isComposite()]


def redraw_part(font, letter, part, edit, wider=None):
    """Edits one contour of a letter, in the letter and in its accented forms. wider(location) adds to the width.

    edit(points, axes, location) returns contours. The x offset of the contour in an accented form is taken out first.
    """
    base = contours_at(Outline.read(font, letter), None)[0][part]
    done = []
    for name in variants(font, letter):
        contours = contours_at(Outline.read(font, name), None)[0]
        for i, c in enumerate(contours):
            dx = c[0][0] - base[0][0]
            if len(c) == len(base) and all(abs(p[0] - q[0] - dx) < 4 and abs(p[1] - q[1]) < 4 for p, q in zip(c, base)):

                def apply(contours, advance, axes, location, i=i, dx=dx):
                    points = [(x - dx, y, on) for x, y, on in contours[i]]
                    new = [[(x + dx, y, on) for x, y, on in c] for c in edit(points, axes, location)]
                    return contours[:i] + new + contours[i + 1 :], advance + (wider(location) if wider else 0)

                redraw(font, name, apply)
                done.append(name)
                break
    assert letter in done, letter
    return done


def redraw_punctuation(font, radius, skip=()):
    """Round dots, commas and quotes with a round head, and an asterisk with six arms."""
    cmap = font.getBestCmap()
    commas = {cmap[c]: t for c, t in ((0x2C, 0), (0x3B, 0), (0x201A, 0), (0x2019, 0), (0x2018, 1), (0x201E, 0), (0x201D, 0), (0x201C, 1)) if c in cmap}
    drawn = set(simple(font))
    size = edits.span(contours_at(Outline.read(font, cmap[0x2E]), None)[0][0])
    high = size[3] - size[1]
    tail = {name: turned for name, turned in commas.items() if name in drawn}
    marks = {n: [edits.span(c) for c in contours_at(Outline.read(font, n), None)[0]] for n in tail}

    def is_dot(c):
        x0, y0, x1, y1 = edits.span(c)
        return len(c) == 4 and {p[0] for p in c} == {x0, x1} and {p[1] for p in c} == {y0, y1} and 0.8 < (y1 - y0) / (x1 - x0) < 1.75 and y1 - y0 < 1.4 * high

    changed = []
    for name in simple(font):
        if name in skip or mono_width(font) and name not in tail:  # its box-drawing glyphs have square dots too
            continue
        found = contours_at(Outline.read(font, name), None)[0]
        kinds = []
        for i, c in enumerate(found):
            if name in tail and marks[name][i][3] - marks[name][i][1] > 1.3 * high:
                kinds.append("comma")
            else:
                kinds.append("dot" if is_dot(c) else None)
        if not any(kinds):
            continue

        def edit(contours, advance, axes, location, kinds=kinds, name=name):
            out = []
            for kind, c in zip(kinds, contours):
                x0, y0, x1, y1 = edits.span(c)
                cx = (x0 + x1) / 2
                if kind == "dot":
                    out.append(edits.circle(cx, (y0 + y1) / 2 if y0 else (x1 - x0) * 0.56 - 12, (x1 - x0) * 0.56))
                elif kind == "comma":
                    r = radius(location)
                    turned = bool(tail[name])
                    if name in (cmap[0x2C], cmap[0x3B]):
                        cy = r - 12
                    else:
                        cy = y0 + r if turned else y1 - r
                    out += edits.comma(cx + (0.1 * r if mono_width(font) else 0), cy, r, turned)
                else:
                    out.append(c)
            return out, advance

        redraw(font, name, edit)
        changed.append(name)

    def star(contours, advance, axes, location):
        x0, y0, x1, y1 = edits.span([p for c in contours for p in c])
        return edits.asterisk((x0 + x1) / 2, (y0 + y1) / 2, (y1 - y0) / 2, min(_bar(font, location), 0.2 * (y1 - y0))), advance

    redraw(font, cmap[0x2A], star)
    return changed


def mono_width(font):
    return font["post"].isFixedPitch


def redraw_sans(font):
    dot = lambda location: (lambda b: (b[2] - b[0]) * 0.56)(sizes[tuple(location.items())])
    sizes = {tuple(l.items()): box(font, "period", l) for _, l in font.ends}
    redraw_punctuation(font, dot, skip=("dollar", "cent", "dollar.tf", "cent.tf"))

    def tail(points, axes, location):
        b, stem = box(font, "O", location), box(font, "I", location)
        shift = box(font, "Q", location)[0] - b[0]
        cx, w = (b[0] + b[2]) / 2 + shift, stem[2] - stem[0]
        return [shapes.poly([(cx - w / 2, -250), (cx - w / 2, 300), (cx + w / 2, 300), (cx + w / 2, -250)])]

    redraw_part(font, "Q", 0, tail)
    redraw_part(font, "M", 0, lambda p, a, l: [edits.move(p, {3, 9, 10}, dy=420)])
    redraw_part(font, "W", 0, lambda p, a, l: [edits.move(p, {4, 5, 11}, dy=-330)])
    redraw_part(font, "t", 0, lambda p, a, l: [edits.move(p, {8}, dy=-0.7 * (p[9][0] - p[8][0]))])

    def spur(points, axes, location):
        c = contours_at(Outline.read(font, "I"), axes)[0][0]
        w = edits.span(c)[2] - edits.span(c)[0]
        right, top = max(p[0] for p in points), points[31][1]  # up to the top of the bar, so the right side is one line
        return [points, shapes.poly([(right - w, 0), (right - w, top), (right, top), (right, 0)])]

    g = contours_at(Outline.read(font, "G"), None)[0]
    bar = min(range(len(g)), key=lambda i: len(g[i]))
    redraw_part(font, "G", bar, spur)

    # A one-storey a (ss02), made from the q.
    alternates = {}
    letter = contours_at(Outline.read(font, "a"), None)[0]
    for name in variants(font, "a"):
        found = contours_at(Outline.read(font, name), None)[0]
        same = [i for i, c in enumerate(found) if any(len(c) == len(d) and abs(edits.span(c)[1] - edits.span(d)[1]) < 4 and abs(edits.span(c)[3] - edits.span(d)[3]) < 4 for d in letter)]
        if len(same) != len(letter):
            continue

        def one_storey(contours, advance, axes, location, same=same):
            q, width = contours_at(Outline.read(font, "q"), axes)
            q = [[(x, max(y, 0) if min(p[1] for p in c) < -100 else y, on) for x, y, on in c] for c in q]
            old = edits.span([p for i in same for p in contours[i]])
            new = edits.span([p for c in q for p in c])
            dx = (new[0] + new[2] - old[0] - old[2]) / 2
            marks = [[(x + dx, y, on) for x, y, on in c] for i, c in enumerate(contours) if i not in same]
            return q + marks, width

        redraw(font, name, one_storey, f"{name}.ss02")
        alternates[name] = f"{name}.ss02"
    add_feature(font, "ss02", alternates, "One-storey a")
    redraw_sans_frequent(font)


def redraw_sans_frequent(font):
    """Lite Sans, the most used letters: flat cuts, flat tails, a longer leg for the R, straight stems for 6 and 9."""
    drawn = set(simple(font))  # the tabular figures may be built from the others
    figures = [n for n in ("three.tf", "five.tf") if n in drawn]
    names = [n for letter in "acesCGS35" for n in variants(font, letter)] + figures
    for name in dict.fromkeys(names):
        pairs = [edits.flat_cuts(c) for c in contours_at(Outline.read(font, name), None)[0]]
        if any(pairs):
            redraw(font, name, lambda cs, w, a, l, pairs=pairs: ([edits.cut_flat(c, p) for c, p in zip(cs, pairs)], w))

    outer = 0 if len(contours_at(Outline.read(font, "a"), None)[0][0]) == 36 else 1
    length = lambda location: 0.55 * _bar(font, location) + 70
    tail = lambda p, a, l: [edits.foot_tail(p, 30, 31, _bar(font, l) * 0.9, 45, length(l))]
    redraw_part(font, "a", outer, tail, wider=lambda l: length(l) - 45)
    tail = lambda p, a, l: [edits.y_tail(p, (0, 1), (9, 8), 0.95 * _bar(font, l), 120, 300)]
    redraw_part(font, "y", 0, tail)

    def flat_foot(points, axes, location):
        left = points[4][0] + 20
        low, high = points[0][1], points[8][1]
        return [
            [
                (x, low, on) if i in (1, 2, 3) else (x, high, on) if i in (6, 7) else (left, low, 1) if i == 4 else (left, high, 1) if i == 5 else (x, y, on)
                for i, (x, y, on) in enumerate(points)
            ]
        ]

    redraw_part(font, "g", 0, flat_foot)

    def leg(points, axes, location):
        w = points[3][0] - points[0][0]
        return [edits.move(edits.move(points, {1, 2}, dx=-200), {0}, dx=-0.17 * w)]

    redraw_part(font, "R", 1, leg)

    def bowl(points, axes, location):  # the old leg hid the end of the bowl; its lower half now mirrors the upper one
        middle = points[2][1] + points[13][1]
        lower = [(x, middle - y, on) for x, y, on in points[2:9][::-1]]
        return [points[:10] + lower + points[14:]]

    redraw_part(font, "R", 0, bowl)
    for name in ("six", "six.tf", "nine", "nine.tf"):
        if name not in drawn:
            continue

        def straight(contours, advance, axes, location, name=name):
            nine = name.startswith("nine")
            shape, counter = edits.turned(contours) if nine else contours
            box_ = edits.span(shape)
            new = edits.straight_six(shape, counter, box_[1] + 1470)
            return edits.turned(new) if nine else new, advance

        redraw(font, name, straight)


def slant_sans(font):
    """Lite Sans Italic: every letter of Lite Sans, slanted by italic.py."""
    cmap, glyf = font.getBestCmap(), font["glyf"]
    order = font.getGlyphOrder()
    drawn = set(simple(font))
    upright = {cmap[cp] for cp in UPRIGHT if cp in cmap}
    upright |= {f"{n}.case" for n in upright} | {"hyphen_greater.liga", "less_hyphen.liga", "space_less_three_space.liga", "prnleft_grtr_prnright.liga"}
    rings = {cmap[cp] for cp in RINGS} | {f"{cmap[cp]}.case" for cp in RINGS} | {"parenleft_c_parenright.liga"}
    widths = {}
    for _, location in font.ends:
        stem = box(font, "I", location)
        widths[tuple(location.items())] = stem[2] - stem[0], _bar(font, location)

    for name in order:
        if name in upright or name not in drawn:
            continue
        first = contours_at(Outline.read(font, name), None)[0]
        dots = [italic.is_dot(c, first) for c in first]
        if name in rings:
            size = max(edits.span(c)[2] - edits.span(c)[0] for c in first)
            dots = [edits.span(c)[2] - edits.span(c)[0] > 0.75 * size for c in first]

        shared = italic.shared_corners(first)

        def lean(contours, advance, axes, location, dots=dots, shared=shared):
            thickness = widths[tuple(location.items())]
            new = [italic.moved_dot(c) if dot else italic.slant(c, *thickness) for c, dot in zip(contours, dots)]
            for (i, j), (k, l) in shared:
                new[i][j] = new[k][l]
            return new, advance

        redraw(font, name, lean)

    for name in order:
        glyph = glyf[name]
        if not glyph.isComposite():
            continue
        parts = {c.glyphName for c in glyph.components}
        if parts & upright:
            assert parts <= upright, name
            continue
        for part in glyph.components:  # an accent that sits higher also sits further to the right
            part.x = round(part.x + part.y * italic.SLOPE)
        for var in font["gvar"].variations[name]:
            var.coordinates = [c and (round(c[0] + c[1] * italic.SLOPE), c[1]) for c in var.coordinates]
    for name in order:
        if glyf[name].isComposite():
            glyf[name].recalcBounds(glyf)
            font["hmtx"][name] = (font["hmtx"][name][0], glyf[name].xMin)

    font["post"].italicAngle = -italic.ANGLE
    font["hhea"].caretSlopeRise, font["hhea"].caretSlopeRun = 1000, round(1000 * italic.SLOPE)
    font["hhea"].caretOffset = round(-italic.MIDDLE * italic.SLOPE)
    font["OS/2"].fsSelection = font["OS/2"].fsSelection & ~(1 << 6) | 1
    font["head"].macStyle |= 2


def redraw_mono(font):
    angle = math.tan(math.radians(-font["post"].italicAngle))
    sizes = {tuple(l.items()): box(font, "period", l) for _, l in font.ends}
    redraw_punctuation(font, lambda l: (sizes[tuple(l.items())][2] - sizes[tuple(l.items())][0]) / 2)

    def lean(contour):
        return [(x + y * angle, y, on) for x, y, on in contour]

    def upright(contour):
        return [(x - y * angle, y, on) for x, y, on in contour]

    # Rounder bowls and shoulders: JetBrains Mono has long straight sides here.
    sides = {"b": 1, "p": 1, "d": -1, "g": -1, "q": -1}
    for letter in "bcdeghnopquCDGOU":
        for name in variants(font, letter):
            found = [upright(c) for c in contours_at(Outline.read(font, name), None)[0]]
            kept = [edits.straight_sides(c, sides.get(letter, 0)) for c in found]
            limit = 97 if letter.islower() else 200
            redraw(font, name, lambda cs, w, a, l, kept=kept, limit=limit: ([lean(edits.rounder(upright(c), k, limit)) for c, k in zip(cs, kept)], w))

    corners = (16, 17) if angle else (22, 23)
    foot_a = lambda p, a, l: [lean(edits.foot_tail(upright(p), *corners, 0.95 * _bar(font, l), 40, 105))]
    redraw_part(font, "a", 0, foot_a)
    if not angle:
        redraw_part(font, "y", 0, lambda p, a, l: [edits.y_tail(p, (0, 1), (13, 12), 1.0 * _bar(font, l), 150, 300)])

    def seven(contours, advance, axes, location):
        (x, _, _), (_, y, _) = contours[0][4], contours[0][2]
        plain = [(x + (y - contours[0][4][1]) * angle, y, 1)] * 3
        return [contours[0][:2] + plain + contours[0][5:]], advance

    redraw(font, "seven", seven)

    def q(contours, advance, axes, location):
        o = contours_at(Outline.read(font, "O"), axes)[0]
        b = edits.span([(x - y * angle, y, on) for x, y, on in o[0]])
        cx, w = (b[0] + b[2]) / 2, stem(location)
        return o + [lean(shapes.poly([(cx - w / 2, -290), (cx - w / 2, 40), (cx + w / 2, 40), (cx + w / 2, -290)]))], advance

    def stem(location):
        r = widths[tuple(location.items())]
        return r

    r_glyph = Outline.read(font, "r")
    widths = {}
    for axes, location in font.ends:
        p = contours_at(r_glyph, axes)[0][0]
        widths[tuple(location.items())] = p[21][0] - p[0][0]
    redraw(font, "Q", q)

    def foot(points, axes, location):
        w, bar = stem(location), min(_bar(font, location), 0.95 * stem(location))
        x0, x1 = points[0][0] - 150, points[21][0] + 330
        return [points, lean(shapes.poly([(x0, 0), (x0, bar), (x1, bar), (x1, 0)]))]

    redraw_part(font, "r", 0, foot)

    # The middle of the M goes down and that of the W too. Stretching the strokes keeps their sides straight.
    def deep(points, axes, location):
        top, notch, low = points[2][1], points[22][1], points[21][1]
        scale = (notch - low + 300) / (notch - low)
        points = edits.stretch(points, range(3, 10), top, scale, angle)
        return [edits.stretch(points, (20, 21), notch, scale, angle)]

    def short(points, axes, location):
        notch, top = points[7][1], points[12][1]
        scale = (top - 380 - notch) / (top - notch)
        points = edits.stretch(points, range(8, 21), notch, scale, angle)
        return [edits.stretch(points, range(27, 36), 0, scale, angle)]

    redraw_part(font, "M", 0, deep)
    redraw_part(font, "W", 0, short)
    redraw_part(font, "t", 0, lambda p, a, l: [edits.move(p, {8}, dx=-0.7 * angle * (p[9][0] - p[8][0]), dy=-0.7 * (p[9][0] - p[8][0]))])

    # The slashed zero becomes the default; the zero with a bar inside stays as ss01.
    glyf, gvar, hmtx = font["glyf"].glyphs, font["gvar"].variations, font["hmtx"].metrics
    for table in (glyf, gvar, hmtx):
        table["zero"], table["zero.zero"] = table["zero.zero"], table["zero"]
    for record in font["GSUB"].table.FeatureList.FeatureRecord:
        if record.FeatureTag == "zero":
            record.FeatureTag = "ss19"  # the old switch, renamed below
    rename_feature(font, "ss19", "ss01", "Zero with a bar inside")


def rename_feature(font, old, new, label):
    gsub = font["GSUB"].table
    lookups = next(r.Feature.LookupListIndex for r in gsub.FeatureList.FeatureRecord if r.FeatureTag == old)
    mapping = dict(gsub.LookupList.Lookup[lookups[0]].SubTable[0].mapping)
    keep = [i for i, r in enumerate(gsub.FeatureList.FeatureRecord) if r.FeatureTag != old]
    index = {o: n for n, o in enumerate(keep)}
    gsub.FeatureList.FeatureRecord = [gsub.FeatureList.FeatureRecord[i] for i in keep]
    gsub.FeatureList.FeatureCount = len(keep)
    for script in gsub.ScriptList.ScriptRecord:
        for system in filter(None, [script.Script.DefaultLangSys] + [l.LangSys for l in script.Script.LangSysRecord]):
            system.FeatureIndex = [index[i] for i in system.FeatureIndex if i in index]
            system.FeatureCount = len(system.FeatureIndex)
    add_feature(font, new, mapping, label)


def redraw_serif(font):
    angle = math.tan(math.radians(-font["post"].italicAngle))
    # Marks and quotes are balls by design; only strokes of letters and figures get the flat cut.
    keep = ("quote", "hook", "comma", "caron", "breve", "uni02", "uni03", "uni1FF", "integral", "section", "partialdiff", "semicolon", "florin", "omega")
    balls = {"kappa": (27, 34, 1, "stem"), "lambda": (32, 22, -1, "arch")}  # find_ball sees these two back to front
    balls |= {"uni20BA": (4, 40, -1, "neck"), "uni20BA.osf": (40, 30, -1, "neck")}
    cut = []
    for name in [] if angle else simple(font):  # the italic already ends its strokes with a slanted cut
        if name.startswith(keep) or "horn" in name:
            continue
        found = [balls.get(name) or edits.find_ball(c) for c in contours_at(Outline.read(font, name), None)[0]]
        if any(found):

            def edit(contours, advance, axes, location, found=found):
                return [edits.cut_ball(c, f) if f else c for c, f in zip(contours, found)], advance

            redraw(font, name, edit)
            cut.append(name)
    assert {"a", "c", "f", "g", "r", "y", "J", "two", "three", "question"} <= set(cut) or angle

    def q(contours, advance, axes, location):
        o, width = contours_at(Outline.read(font, "O"), axes)
        b = edits.span(o[0])
        stem = edits.span(o[1])[0] - b[0]
        cx, a, c = (b[0] + b[2]) / 2, 0.22 * stem, 0.5 * stem
        tail = [(cx - c, -330), (cx - a, 20), (cx + a, 20), (cx + c, -330)]
        return o + [shapes.poly([(x + y * angle, y) for x, y in tail])], width

    redraw(font, "Q", q)
    if not angle:  # the bar of the e rises to the right

        plain = contours_at(Outline.read(font, "e"), None)[0]
        curve, right, left = plain[0][17], plain[0][15], plain[0][16]
        top_left, top_right = plain[1][0], plain[1][1]
        for name in variants(font, "e"):
            where = {(round(x), round(y)): (i, j) for i, c in enumerate(contours_at(Outline.read(font, name), None)[0]) for j, (x, y, _) in enumerate(c)}
            spots = [where.get((round(p[0]), round(p[1]))) for p in (curve, right, left, top_left, top_right)]
            assert all(spots), name

            def tilt(contours, advance, axes, location, spots=spots):
                curve, right, left, top_left, top_right = (contours[i][j] for i, j in spots)
                drop = 0.6 * (curve[1] - left[1])
                upper = drop * (top_right[0] - top_left[0]) / (right[0] - left[0])  # keeps the two edges parallel
                for (i, j), dy in ((spots[2], drop), (spots[3], upper)):
                    contours[i] = edits.move(contours[i], {j}, dy=dy)
                return contours, advance

            redraw(font, name, tilt)

    if angle:
        redraw_part(font, "R", 0, lambda p, a, l: [edits.straight_leg(p, (32, 33), (50, 49))] if len(p) == 55 else [p])
    else:
        redraw_part(font, "R", 0, lambda p, a, l: [edits.straight_leg(p, (46, 47), (5, 4))])
        redraw_part(font, "K", 0, lambda p, a, l: [edits.straight_leg(p, (47, 48), (6, 5))])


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


def name_italic(font, spec):
    """Lite Sans: Manrope knows no italic, so both styles get the axis that tells apps how they belong together."""
    stat, names = font["STAT"].table, font["name"]
    if spec["family"] != "Lite Sans":
        return
    italic_ = spec["style"] == "Italic"

    def label(text):
        return names.addMultilingualName({"en": text}, ttFont=font, mac=False, minNameID=255)

    axis = ot.AxisRecord()
    axis.AxisTag, axis.AxisNameID, axis.AxisOrdering = "ital", label("Italic"), 1
    stat.DesignAxisRecord.Axis.append(axis)
    stat.DesignAxisCount = len(stat.DesignAxisRecord.Axis)
    value = ot.AxisValue()
    value.AxisIndex = 1
    if italic_:
        value.Format, value.Flags, value.Value, value.ValueNameID = 1, 0, 1.0, label("Italic")
    else:
        value.Format, value.Flags, value.Value, value.LinkedValue, value.ValueNameID = 3, 2, 0.0, 1.0, label("Roman")
    stat.AxisValueArray.AxisValue.append(value)
    stat.AxisValueCount = len(stat.AxisValueArray.AxisValue)
    if not italic_:
        return
    for value in stat.AxisValueArray.AxisValue:
        if value.ValueNameID == 2:  # this ID now says Italic
            value.ValueNameID = label("Regular")
    for instance in font["fvar"].instances:
        style = names.getDebugName(instance.subfamilyNameID)
        regular = instance.coordinates["wght"] == 400
        instance.subfamilyNameID = 2 if regular else label(f"{style} Italic")
        instance.postscriptNameID = 6 if regular else label(f"LiteSansItalic-{style}")


def add_semibold(font, spec):
    """JetBrains Mono names no 600 between Medium and Bold; every Lite family lists the same seven weights."""
    fvar, stat, names = font["fvar"], font["STAT"].table, font["name"]
    if any(i.coordinates["wght"] == 600 for i in fvar.instances):
        return
    italic = spec["style"] == "Italic"
    at = next(n for n, i in enumerate(fvar.instances) if i.coordinates["wght"] > 600)
    instance = copy.deepcopy(fvar.instances[at])
    instance.coordinates["wght"] = 600
    label = "SemiBold Italic" if italic else "SemiBold"
    instance.subfamilyNameID = names.addMultilingualName({"en": label}, ttFont=font, mac=False, minNameID=255)
    ps = f"{spec['family'].replace(' ', '')}{'Italic' if italic else 'Roman'}-SemiBold"
    instance.postscriptNameID = names.addMultilingualName({"en": ps}, ttFont=font, mac=False, minNameID=255)
    fvar.instances.insert(at, instance)

    values = stat.AxisValueArray.AxisValue
    weight = next(n for n, a in enumerate(stat.DesignAxisRecord.Axis) if a.AxisTag == "wght")
    named = {v.NominalValue: v for v in values if v.Format == 2 and v.AxisIndex == weight}
    named[500].RangeMaxValue, named[700].RangeMinValue = 550, 650
    value = copy.deepcopy(named[700])
    value.NominalValue, value.RangeMinValue, value.RangeMaxValue = 600, 550, 650
    value.ValueNameID = names.addMultilingualName({"en": "SemiBold"}, ttFont=font, mac=False, minNameID=255)
    values.insert(values.index(named[700]), value)
    stat.AxisValueCount = len(values)


def set_line_box(font):
    hhea, os2 = font["hhea"], font["OS/2"]
    hhea.ascent, hhea.descent, hhea.lineGap = ASCENT, DESCENT, 0
    os2.sTypoAscender, os2.sTypoDescender, os2.sTypoLineGap = ASCENT, DESCENT, 0
    os2.fsSelection |= 1 << 7
    head = font["head"]
    os2.usWinAscent, os2.usWinDescent = max(ASCENT, head.yMax), max(-DESCENT, -head.yMin)


def build(spec):
    font = TTFont(UPSTREAM / spec["src"], recalcTimestamp=False)
    font = instancer.instantiateVariableFont(font, {"wght": WEIGHTS})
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
    font.ends = every_end(font)
    if spec["family"] == "Lite Sans":
        redraw_sans(font)
        if spec["style"] == "Italic":
            slant_sans(font)
    elif mono:
        redraw_mono(font)
    else:
        add_slashed_zero(font, {"zero": "zero.zero"}, False)
        redraw_serif(font)

    del font["HVAR"]
    font["maxp"].recalc(font)
    font["post"].extraNames, font["post"].mapping = [], {}
    add_HVAR(font)
    set_line_box(font)
    rename(font, spec)
    name_italic(font, spec)
    add_semibold(font, spec)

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
