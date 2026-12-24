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
