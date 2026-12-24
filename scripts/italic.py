"""Draws Lite Sans Italic from Lite Sans, because Manrope has no italic.

Slanting alone makes round letters uneven: strokes that rise to the right get thicker, strokes that fall to the right and
stems get thinner. So every edge is slanted and then moved along its own normal until the stroke has its old thickness.
The move depends only on the direction of the edge, so smooth curves stay smooth and straight strokes stay straight.
"""

import math

from edits import span

ANGLE = 9  # degrees, the same as Lite Mono Italic
SLOPE = math.tan(math.radians(ANGLE))
MIDDLE = 540  # half of the x-height: the height that stays where it is, so the letters keep their widths and kerning


def slanted(x, y):
    return x + (y - MIDDLE) * SLOPE, y


def is_dot(contour, contours):
    """A small filled circle, like a full stop. It stays round."""
    x0, y0, x1, y1 = span(contour)
    for other in contours:  # the bowl of a small 6 has a counter
        a, b, c, d = span(other)
        if other is not contour and (x0 < a and y0 < b and x1 > c and y1 > d or x0 > a and y0 > b and x1 < c and y1 < d):
            return False
    if x1 - x0 > 400 or abs((x1 - x0) - (y1 - y0)) > 4 or len(contour) < 8:
        return False
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    distances = [math.hypot(x - cx, y - cy) for x, y, on in contour if on]
    return bool(distances) and max(distances) - min(distances) < 6


def moved_dot(contour):
    x0, y0, x1, y1 = span(contour)
    dx = ((y0 + y1) / 2 - MIDDLE) * SLOPE
    return [(x + dx, y, on) for x, y, on in contour]


def shared_corners(contours):
    """[(corner, the same corner of a larger contour)], like where an ogonek touches the foot of a stem."""

    def size(contour):
        x0, y0, x1, y1 = span(contour)
        return y1 - y0

    out = []
    for i, small in enumerate(contours):
        for k, large in enumerate(contours):
            if size(small) >= size(large):
                continue
            for j, (x, y, on) in enumerate(small):
                for l, (u, v, on_too) in enumerate(large):
                    if on and on_too and abs(x - u) < 3 and abs(y - v) < 3:
                        out.append(((i, j), (k, l)))
    return out


def _push(angle, stem, bar):
    """How far an edge moves outwards. `angle` is the direction of its normal after slanting."""
    nx, ny = math.cos(angle), math.sin(angle)
    before = math.atan2(ny + SLOPE * nx, nx)  # the direction of the normal before slanting
    c, s = math.cos(before), math.sin(before)
    thickness = stem * c * c + bar * s * s
    return thickness * (1 - 1 / math.hypot(c, s - SLOPE * c)) / 2


def _turn(a, b):
    return (b - a + math.pi) % (2 * math.pi) - math.pi


SMOOTH = 0.12  # radians; a point that turns less is part of a curve
CORNER = 0.9


def _ease(points, normals, stem):
    """How much of the move each point gets: all of it, but less inside tight bends, which would close up."""
    n = len(points)
    lengths = [math.dist(points[i], points[(i + 1) % n]) for i in range(n)]
    place = [sum(lengths[:i]) for i in range(n)]
    whole = sum(lengths)
    turns = [_turn(normals[i - 1], normals[i]) for i in range(n)]
    turns = [t if abs(t) < CORNER else 0 for t in turns]
    reach = 0.5 * stem
    eases = []
    for i in range(n):
        near = 0
        for j in range(n):
            gap = abs(place[i] - place[j])
            near += turns[j] * max(0, 1 - min(gap, whole - gap) / reach)
        bend = near / reach  # 1 / radius; positive inside a bend
        radius = 1 / bend if bend > 1e-6 else math.inf
        eases.append(max(0, min(1, (radius - 0.25 * stem) / (0.75 * stem))))
    return eases


def slant(contour, stem, bar):
    """The slanted contour with its old stroke thickness. stem and bar: the thickness of upright and level strokes."""
    points = [slanted(x, y) for x, y, _ in contour]
    n = len(points)
    # Filled areas lie on the right of the outline and counters on its left, so the left normal always points outwards.
    normals = [None] * n  # the direction of the normal of the edge that starts at a point
    for i in range(n):
        (x0, y0), (x1, y1) = points[i], points[(i + 1) % n]
        if math.hypot(x1 - x0, y1 - y0) > 0.75:
            normals[i] = math.atan2(x1 - x0, y0 - y1)
    known = list(normals)
    for i in range(n):  # points on top of each other share the edge before them
        if normals[i] is None:
            normals[i] = next(known[i - k] for k in range(1, n) if known[i - k] is not None)
    eases = _ease(points, normals, stem)
    out, smooth = [], []
    for i, (x, y) in enumerate(points):
        a, b = normals[i - 1], normals[i]
        turn = _turn(a, b)
        smooth.append(abs(turn) < SMOOTH)
        if abs(turn) < SMOOTH or abs(turn) > 3.0:
            m = a + turn / 2 if abs(turn) < SMOOTH else a
            d = _push(m, stem, bar)
            slide = (_push(m + 0.01, stem, bar) - _push(m - 0.01, stem, bar)) / 0.02
            dx, dy = d * math.cos(m) - slide * math.sin(m), d * math.sin(m) + slide * math.cos(m)
        else:  # a corner: where the two moved edges meet
            da, db = _push(a, stem, bar), _push(b, stem, bar)
            dx = (da * math.sin(b) - db * math.sin(a)) / math.sin(turn)
            dy = (db * math.cos(a) - da * math.cos(b)) / math.sin(turn)
            if abs(turn) > 2:  # not far out at a sharp corner
                much = max(1, math.hypot(dx, dy) / (1.5 * max(abs(da), abs(db), 0.01)))
                dx, dy = dx / much, dy / much
            if y == 0 and abs(dy) > 0.5:  # the root of an ogonek stays on the baseline
                dx, dy = 0, 0
        out.append((x + dx * eases[i], y + dy * eases[i]))

    for i in range(n):  # a short side between two corners keeps its direction
        k = (i + 1) % n
        old = points[k][0] - points[i][0], points[k][1] - points[i][1]
        new = out[k][0] - out[i][0], out[k][1] - out[i][1]
        if old[0] * new[0] + old[1] * new[1] < 0.3 * (old[0] ** 2 + old[1] ** 2):
            dx = (out[i][0] - points[i][0] + out[k][0] - points[k][0]) / 2
            dy = (out[i][1] - points[i][1] + out[k][1] - points[k][1]) / 2
            for j in (i, k):
                out[j] = points[j][0] + dx, points[j][1] + dy

    # The eased moves differ from point to point: put every smooth point back on the line between its neighbours.
    on = [p[2] for p in contour]
    for i in range(n):
        j, k = i - 1, (i + 1) % n
        if not on[i] or not smooth[i] or on[j] and on[k]:
            continue
        if not on[j] and not on[k]:
            pass
        elif on[j]:  # a straight side runs into a curve: the first control point stays on the line of the side
            i, j, k = k, j, i
        else:
            i, j, k = j, k, i
        (ax, ay), (bx, by), (px, py) = out[j], out[k], out[i]
        length = (bx - ax) ** 2 + (by - ay) ** 2
        if length > 4:
            t = ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / length
            out[i] = ax + t * (bx - ax), ay + t * (by - ay)
    return [(x, y, o) for (x, y), o in zip(out, on)]
