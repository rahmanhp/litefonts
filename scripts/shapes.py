"""Outline helpers. A contour is a list of (x, y, on_curve) points, clockwise when it adds ink.

Every shape keeps the same number of points at any stroke weight, so it can vary along the weight axis.
"""

import math

K = 1 - math.tan(math.pi / 8)  # off-curve distance of a quarter circle drawn with two quadratic segments


def area(contour):
    n = len(contour)
    return sum(contour[i][0] * contour[(i + 1) % n][1] - contour[(i + 1) % n][0] * contour[i][1] for i in range(n)) / 2


def ink(contour):
    return contour[::-1] if area(contour) > 0 else contour


def hole(contour):
    return contour[::-1] if area(contour) < 0 else contour


def poly(points):
    return ink([(x, y, 1) for x, y in points])


def _offset(points, d, closed):
    n = len(points)
    out = []
    for i, (x, y) in enumerate(points):
        prev = points[i - 1] if closed or i > 0 else None
        nxt = points[(i + 1) % n] if closed or i < n - 1 else None
        normals = []
        for a, b in ((prev, (x, y)), ((x, y), nxt)):
            if a and b:
                length = math.hypot(b[0] - a[0], b[1] - a[1])
                normals.append((-(b[1] - a[1]) / length, (b[0] - a[0]) / length))
        if len(normals) == 1:
            nx, ny = normals[0]
        else:
            (ax, ay), (bx, by) = normals
            scale = 1 + ax * bx + ay * by
            nx, ny = (ax + bx) / scale, (ay + by) / scale
        out.append((x + nx * d, y + ny * d))
    return out


def stroke(points, width):
    """An open line with mitered corners and flat ends."""
    return [poly(_offset(points, width / 2, False) + _offset(points, -width / 2, False)[::-1])]


def frame(points, width):
    """The outline of a closed polygon."""
    a = [(x, y, 1) for x, y in _offset(points, width / 2, True)]
    b = [(x, y, 1) for x, y in _offset(points, -width / 2, True)]
    outer, inner = (a, b) if abs(area(a)) > abs(area(b)) else (b, a)
    return [ink(outer), hole(inner)]


def _quarter(cx, cy, r, start):
    """Points after the start of a quarter circle that turns counterclockwise from `start` (0, 1, 2 or 3)."""
    c, s = [(1, 0), (0, 1), (-1, 0), (0, -1)][start]
    return [
        (cx + r * (c - s * (1 - K)), cy + r * (s + c * (1 - K)), 0),
        (cx + r * (c * (1 - K) - s), cy + r * (s * (1 - K) + c), 0),
        (cx - r * s, cy + r * c, 1),
    ]


def _loop(corner, reach, r, sx, sy, cx, cy):
    """A circle with one square corner, the corner pointing at the middle of the ⌘ sign."""
    points = [(corner, corner, 1), (reach, corner, 1)]
    for start in (3, 0, 1):
        points += _quarter(reach, reach, r, start)
    return [(cx + sx * x, cy + sy * y, on) for x, y, on in points]


def command(cx, cy, size, w):
    r = size * 0.15
    a = size / 2 - 2 * r - w / 2
    out = []
    for sx in (1, -1):
        for sy in (1, -1):
            out.append(ink(_loop(a - w / 2, a + r, r + w / 2, sx, sy, cx, cy)))
            out.append(hole(_loop(a + w / 2, a + r, r - w / 2, sx, sy, cx, cy)))
    for s in (1, -1):
        out += stroke([(cx - a, cy + s * a), (cx + a, cy + s * a)], w)
        out += stroke([(cx + s * a, cy - a), (cx + s * a, cy + a)], w)
    return out


def symbols(cx, cy, size, w):
    """Interface symbols centred on (cx, cy): `size` wide, `w` thick."""

    def at(points):
        return [(cx + x * size, cy + y * size) for x, y in points]

    enter = stroke(at([(0.42, 0.4), (0.42, -0.12), (-0.4, -0.12)]), w)
    enter += stroke(at([(-0.14, 0.17), (-0.43, -0.12), (-0.14, -0.41)]), w)
    return {
        "command": command(cx, cy, size * 0.92, w),
        "option": stroke(at([(-0.48, 0.34), (-0.17, 0.34), (0.17, -0.34), (0.48, -0.34)]), w)
        + stroke(at([(0.12, 0.34), (0.48, 0.34)]), w),
        "shift": frame(
            at([(0, 0.42), (-0.42, -0.02), (-0.2, -0.02), (-0.2, -0.4), (0.2, -0.4), (0.2, -0.02), (0.42, -0.02)]), w
        ),
        "control": stroke(at([(-0.36, -0.02), (0, 0.34), (0.36, -0.02)]), w),
        "enter": enter,
        "delete": frame(at([(-0.48, 0), (-0.18, 0.33), (0.48, 0.33), (0.48, -0.33), (-0.18, -0.33)]), w)
        + stroke(at([(-0.02, 0.15), (0.28, -0.15)]), w)
        + stroke(at([(-0.02, -0.15), (0.28, 0.15)]), w),
        "check": stroke(at([(-0.4, 0.0), (-0.12, -0.28), (0.4, 0.3)]), w),
        "cross": stroke(at([(-0.32, 0.32), (0.32, -0.32)]), w) + stroke(at([(-0.32, -0.32), (0.32, 0.32)]), w),
    }


def tailed_l(left, w, bar, height):
    """A lowercase l whose foot turns right. Returns the contour and the x where the tail ends."""
    r = 75  # inner radius
    end = left + w + 205
    rx, ry = w + r, bar + r
    right = left + w
    return (
        ink(
            [
                (left, height, 1),
                (right, height, 1),
                (right, bar + r, 1),
                (right, bar + r * K, 0),
                (right + r * K, bar, 0),
                (right + r, bar, 1),
                (end, bar, 1),
                (end, 0, 1),
                (left + rx, 0, 1),
                (left + rx * K, 0, 0),
                (left, ry * K, 0),
                (left, ry, 1),
            ]
        ),
        end,
    )


def serif_i(cx, w, bar, height, width):
    """A capital I with bars at the top and bottom."""
    a, b, l, r = cx - w / 2, cx + w / 2, cx - width / 2, cx + width / 2
    top = height - bar
    return poly(
        [(l, 0), (l, bar), (a, bar), (a, top), (l, top), (l, height), (r, height), (r, top), (b, top), (b, bar), (r, bar), (r, 0)]
    )


def slash(box, radius, reach, w):
    """The diagonal of a slashed zero. `box` is the counter, `radius` its corner radii."""
    x0, y0, x1, y1 = box
    rx, ry = radius
    f = 1 - math.sqrt(0.5)
    p, q = (x0 + rx * f, y0 + ry * f), (x1 - rx * f, y1 - ry * f)
    length = math.hypot(q[0] - p[0], q[1] - p[1])
    ux, uy = (q[0] - p[0]) / length, (q[1] - p[1]) / length
    return stroke([(p[0] - ux * reach, p[1] - uy * reach), (q[0] + ux * reach, q[1] + uy * reach)], w)
