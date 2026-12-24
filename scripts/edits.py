"""The letters that Lite Fonts changes. Each edit is a function that takes the points of one contour at one end of the
axes and returns new contours; build.py runs it at every end, so the change follows the weight and the optical size.
"""

import math
import unicodedata

import shapes

K = shapes.K


def span(points):
    xs, ys = [p[0] for p in points], [p[1] for p in points]
    return min(xs), min(ys), max(xs), max(ys)


def circle(cx, cy, r):
    points = [(cx + r, cy, 1)]
    for start in range(4):
        points += shapes._quarter(cx, cy, r, start)
    return shapes.ink(points[:-1])


def comma(cx, cy, r, turned=False):
    """A round dot with a tail. `turned` rotates it by half a turn, for opening quotes."""
    tail = [(1, 0, 1), (1, -1.5, 0), (-0.3, -2.45, 1), (-0.62, -2.0, 1), (0.12, -1.5, 0), (0.12, -0.6, 1)]
    s = -1 if turned else 1
    return [circle(cx, cy, r), shapes.ink([(cx + s * x * r, cy + s * y * r, on) for x, y, on in tail])]


def asterisk(cx, cy, r, w):
    out = []
    for degrees in (90, 30, 150):
        x, y = r * math.cos(math.radians(degrees)), r * math.sin(math.radians(degrees))
        out += shapes.stroke([(cx - x, cy - y), (cx + x, cy + y)], w)
    return out


def move(points, indexes, dx=0, dy=0):
    return [(x + dx, y + dy, on) if i in indexes else (x, y, on) for i, (x, y, on) in enumerate(points)]


def base_letter(cp):
    return unicodedata.normalize("NFD", chr(cp))[0]


# Ball terminals of Lite Serif


def find_ball(points):
    """The part of a contour that draws a ball: (extreme, neck, step), or None. Looks at one end of the axes only."""
    n = len(points)
    on = [i for i in range(n) if points[i][2]]
    if len(on) < 6:
        return None
    for step in (1, -1):
        order = on if step == 1 else on[::-1]
        for k in range(len(order)):
            e, b, c, neck, after = (order[(k + j) % len(order)] for j in range(5))
            (ex, ey, _), (bx, by, _), (cx, cy, _), (nx, ny, _) = points[e], points[b], points[c], points[neck]
            d = abs(ex - cx)
            if not 70 < d < 340 or not 0.25 * d < abs(ey - by) < 0.95 * d or not 0.25 * d < abs(cy - by) < 1.0 * d:
                continue
            if abs(ey - cy) > 0.45 * d or not min(ex, cx) + 0.2 * d < bx < max(ex, cx) - 0.2 * d:
                continue
            # The stroke comes from the other side of the bottom of the ball, and the neck turns back into it.
            if (ny - cy) * (by - cy) > 0 or abs(ny - cy) > 0.9 * d or abs(ny - cy) < 0.1 * d:
                continue
            before = points[(e - step) % n]
            if before[2] or (before[1] - ey) * (by - ey) > 0 or abs(before[0] - ex) > 0.05 * d:
                continue
            gaps = [(b - e) * step % n, (c - b) * step % n, (neck - c) * step % n]
            if max(gaps) > 4 or min(gaps[:2]) < 2:
                continue
            return e, neck, step
    return None


def cut_ball(points, found):
    """Replaces a ball with a flat cut, like the end of a broad pen stroke."""
    e, neck, step = found
    n = len(points)
    if step == -1:
        points = points[::-1]
        e, neck = n - 1 - e, n - 1 - neck
    points = points[e:] + points[:e]
    neck = (neck - e) % n
    ex, ey, _ = points[0]
    ball = [p[0] for p in points[1:neck]]
    width = max(abs(x - ex) for x in ball) * 0.66
    side = 1 if sum(ball) / len(ball) > ex else -1
    bottom = max((p[1] for p in points[1:neck]), key=lambda y: abs(y - ey))
    away = 1 if bottom > ey else -1
    nx, ny, _ = points[neck]
    px = ex + side * width
    new = [
        (ex, ey, 1),
        (ex, ey + away * width * 0.22, 1),
        (px, ey + away * width * 0.06, 1),
        (px, points[neck + 1][1], 0),
    ]
    out = new + points[neck + 1 :]
    return out[::-1] if step == -1 else out


def straight_leg(points, outer, inner):
    """R and K: `outer` and `inner` are the point pairs of the two straight sides of the leg, top first."""

    def foot(top, low):
        (x0, y0, _), (x1, y1, _) = points[top], points[low]
        return x1 + (x1 - x0) * (0 - y1) / (y1 - y0), 0, 1

    n = len(points)
    start, stop = outer[1], inner[1]
    kept = [points[(stop + i) % n] for i in range((start - stop) % n + 1)]
    return kept + [foot(*outer), foot(*inner)]


# The most used letters


def curve_ends(points, i):
    """The indexes of the off-curve points next to point i, and of the on-curve point behind them."""
    n = len(points)
    for step in (1, -1):
        j, run = (i + step) % n, []
        while not points[j][2]:
            run.append(j)
            j = (j + step) % n
        if run:
            yield run, j, (i - step) % n


def flat_cuts(points):
    """Pairs of points that end a curved stroke with a slanted cut, like the two ends of a c."""
    n = len(points)
    out = []
    for i in range(n):
        j = (i + 1) % n
        (x0, y0, a), (x1, y1, b) = points[i], points[j]
        if a and b and not points[i - 1][2] and not points[(j + 1) % n][2] and 0 < abs(y1 - y0) < 0.6 * abs(x1 - x0):
            out.append((i, j))
    return out


def cut_flat(points, pairs):
    points = list(points)
    for i, j in pairs:
        y = (points[i][1] + points[j][1]) / 2
        points[i], points[j] = (points[i][0], y, 1), (points[j][0], y, 1)
    return points


def straight_sides(points, side):
    """[(point, off-curve points, end of the curve, share)] for the curves that start at a vertical side.

    side is -1 for the left side of the contour, 1 for the right one, 0 for both.
    """
    x0, _, x1, _ = span(points)
    out = []
    for i, (x, y, on) in enumerate(points):
        if not on or side and abs(x - (x0 if side < 0 else x1)) > 6:
            continue
        for run, end, other in curve_ends(points, i):
            ox, oy, o_on = points[other]
            if o_on and abs(ox - x) < 6 and abs(points[run[0]][0] - x) < 6 and abs(oy - y) > 40:
                both = any(abs(points[r[0]][0] - x) < 6 for r, _, back in curve_ends(points, other) if back == i)
                out.append((i, run, end, other, 0.33 if both else 0.8))
    return out


def rounder(points, sides, limit=97):
    """Shortens the straight sides of a letter, so the curves start earlier."""
    new = list(points)
    for i, run, end, other, share in sides:
        y, stop, back = points[i][1], points[end][1], points[other][1]
        shift = max(-limit, min(limit, share * (back - y)))
        scale = (stop - y - shift) / (stop - y)
        new[i] = (points[i][0], y + shift, 1)
        for j in run:
            new[j] = (points[j][0], stop - (stop - points[j][1]) * scale, 0)
    return new


def foot_tail(points, right, left, bar, r, length):
    """Turns the foot of the right stem of an a into a short tail. `right` and `left` are its two corners."""
    xr, xl = points[right][0], points[left][0]
    above = points[(left + (left - right)) % len(points)][1]
    ry = min(bar + r, above - 10)
    rx = min(xr - xl + r, 1.2 * (xr - xl))
    new = [
        (xr, bar + r, 1),
        (xr, bar + r * K, 0),
        (xr + r * K, bar, 0),
        (xr + r, bar, 1),
        (xr + length, bar, 1),
        (xr + length, 0, 1),
        (xl + rx, 0, 1),
        (xl + rx * K, 0, 0),
        (xl, ry * K, 0),
        (xl, ry, 1),
    ]
    if left < right:
        new = new[::-1]
    first = min(left, right)
    return points[:first] + new + points[first + 2 :]


def y_tail(points, left, right, bar, end, turn):
    """Bends the straight tail of a y to a flat foot that ends at x = `end`.

    left and right: (point at the bottom, point above it) of the two sides of the stroke.
    """
    bottom = points[left[0]][1]

    def side(pair, y):
        (x0, y0, _), (x1, y1, _) = points[pair[0]], points[pair[1]]
        return x0 + (x1 - x0) * (y - y0) / (y1 - y0), y

    inner, outer = side(left, bottom + bar), side(right, bottom)
    inside = [
        (max(end + 10, inner[0] - turn * 0.45), bottom + bar, 1),
        (*inner, 0),
        (*side(left, bottom + bar + turn * 0.55), 1),
    ]
    outside = [(*side(right, bottom + turn), 1), (*outer, 0), (max(end + 5, outer[0] - turn * 0.8), bottom, 1)]
    foot = [(end, bottom, 1), (end, bottom + bar, 1)]
    out = []
    for i, p in enumerate(points):
        if i == left[0]:
            out += foot + inside
        elif i == right[0]:
            out += outside
        else:
            out.append(p)
    return out


def straight_six(points, inner, height, angle=32):
    """A 6 with a round bowl and a straight stem that leaves it at a tangent. points: the old outline, inner: its counter."""
    a, b = span(points), span(inner)
    top = b[3] + (b[1] - a[1])
    outer_span = (a[0], a[1], a[2], top)

    def onto(p):
        x = outer_span[0] + (p[0] - b[0]) / (b[2] - b[0]) * (outer_span[2] - outer_span[0])
        y = outer_span[1] + (p[1] - b[1]) / (b[3] - b[1]) * (outer_span[3] - outer_span[1])
        return x, y, p[2]

    def edge(box):
        cx, cy, rx, ry = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2, (box[2] - box[0]) / 2, (box[3] - box[1]) / 2
        c, s = math.cos(math.radians(angle)), math.sin(math.radians(angle))
        x, y = cx - rx * c, cy + ry * s
        return (x, y), (x + (height - y) * (rx * s) / (ry * c), height)

    (o0, o1), (i0, i1) = edge(outer_span), edge(b)
    return [shapes.ink([onto(p) for p in inner]), shapes.hole(inner), shapes.poly([o0, o1, i1, i0])]


def turned(contours):
    return [[(-x, -y, on) for x, y, on in c] for c in contours]
