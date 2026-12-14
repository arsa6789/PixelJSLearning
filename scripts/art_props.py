#!/usr/bin/env python3
"""Original props, buildings and environment objects."""
import math
import random
from PIL import Image, ImageDraw, ImageFilter
from art_common import (out, rgb, mix, shade, rect, poly, line, px, outline,
                        glow, dither_fill_rect)


def canvas(w, h, scale=2):
    return Image.new("RGBA", (w * scale, h * scale), (0, 0, 0, 0)), scale


def save(img, name):
    img.save(out("objects", name + ".png"))


def T(d, pts, c, s):
    d.polygon([(x * s, y * s) for x, y in pts], fill=rgb(c))


def R(d, x, y, w, h, c, s):
    d.rectangle([x * s, y * s, (x + w) * s - 1, (y + h) * s - 1], fill=rgb(c))


def E(d, x, y, w, h, c, s):
    d.ellipse([x * s, y * s, (x + w) * s - 1, (y + h) * s - 1], fill=rgb(c))


# --------------------------------------------------------------- trees
def tree(kind="round", canopy="#4f9e58", dark="#2e6b44", trunk="#6b4a34", seed=4,
         snow=False, w=64, h=84):
    s = 3
    img, _ = canvas(w, h, s)
    d = ImageDraw.Draw(img)
    rnd = random.Random(seed)
    gy = h - 3
    # shadow
    E(d, w * 0.18, gy - 4, w * 0.64, 8, (20, 25, 35, 60), s)
    if kind == "pine":
        R(d, w / 2 - 3, gy - 16, 6, 16, trunk, s)
        for i in range(4):
            t = i / 3.0
            ww = (w * 0.44) * (1 - t * 0.58)
            top = 8 + i * (h - 34) / 3.4
            hh = (h - 34) / 2.5
            T(d, [(w / 2, top), (w / 2 - ww, top + hh), (w / 2 + ww, top + hh)], dark, s)
            T(d, [(w / 2, top + 2), (w / 2 - ww * 0.78, top + hh * 0.92), (w / 2 + ww * 0.1, top + hh)],
              canopy, s)
            if snow:
                T(d, [(w / 2, top + 1), (w / 2 - ww * 0.55, top + hh * 0.42), (w / 2 + ww * 0.4, top + hh * 0.46)],
                  "#eef4f3", s)
        R(d, w / 2 - 4, gy - 3, 8, 3, shade(trunk, 18), s)
    elif kind == "palm":
        # curved trunk
        pts_l, pts_r = [], []
        for i in range(9):
            t = i / 8
            cx = w / 2 - 2 + t * 5
            cy = gy - t * 42
            pts_l.append((cx - 3.2 + t * 1.2, cy))
            pts_r.append((cx + 3.2 - t * 1.2, cy))
        for i in range(8):
            T(d, [pts_l[i], pts_l[i + 1], pts_r[i + 1], pts_r[i]], trunk, s)
            if i % 2 == 0:
                R(d, pts_l[i][0] + 1, pts_l[i][1] - 4, 2, 3, shade(trunk, -14), s)
        for i in range(8):
            R(d, pts_l[i][0] + 1, pts_l[i][1] - 4, 2, 3, shade(trunk, -14), s)
        # crown
        cx, cy = w / 2 + 3, gy - 46
        fronds = [(-1.0, -0.35), (-0.72, -0.7), (-0.22, -0.95), (0.35, -0.9), (0.82, -0.55), (1.0, -0.1)]
        for idx, (dx, dy) in enumerate(fronds):
            length = 25 + (idx % 2) * 4
            base = (cx, cy)
            tip = (cx + dx * length, cy + dy * length + 6)
            mid = (cx + dx * length * 0.55, cy + dy * length * 0.55 - 5)
            # leaf blade as a chunky tapered polygon
            perp = (-(tip[1] - base[1]), tip[0] - base[0])
            pl = math.hypot(*perp) or 1
            perp = (perp[0] / pl, perp[1] / pl)
            path = [base, mid, tip]
            upper = [(p[0] + perp[0] * (6 if i == 1 else 3) * (1 - i / 4),
                      p[1] + perp[1] * (6 if i == 1 else 3) * (1 - i / 4)) for i, p in enumerate(path)]
            lower = [(p[0] - perp[0] * (2 if i == 1 else 1), p[1] - perp[1] * (2 if i == 1 else 1))
                     for i, p in enumerate(path)]
            T(d, upper[::-1] + lower, shade(canopy, -10 if idx % 2 else 4), s)
            T(d, [path[0], path[1], (path[1][0], path[1][1] + 3), (path[0][0], path[0][1] + 3)], dark, s)
            for k in range(1, 5):
                t = k / 5
                bx = cx + (tip[0] - cx) * t
                by = cy + (tip[1] - cy) * t
                line(d, [(bx * s, by * s), ((bx + perp[0] * 2 + dx * 2) * s, (by + 4 + abs(dx) * 2) * s)],
                     rgb(shade(canopy, 20)), 2)
        E(d, cx - 7, cy - 4, 14, 10, shade(dark, 6), s)
        for i in range(3):
            E(d, cx - 5 + i * 4, cy, 3, 3, "#7a4c33", s)
    elif kind == "mushroom":
        # tapered spotted stem
        T(d, [(w / 2 - 6, gy), (w / 2 - 4, gy - 32), (w / 2 + 4, gy - 32), (w / 2 + 6, gy)], "#e8d9b8", s)
        R(d, w / 2 - 2, gy - 30, 3, 26, "#faf0d8", s)
        R(d, w / 2 + 2, gy - 30, 2, 26, "#d9c9a5", s)
        R(d, w / 2 - 7, gy - 7, 14, 7, "#d9c9a5", s)
        # cap: wide dome with curled rim
        E(d, 3, 12, w - 6, 30, "#8e3f30", s)
        E(d, 5, 10, w - 10, 26, "#c9483c", s)
        E(d, 7, 8, w - 14, 22, "#e05a47", s)
        R(d, 4, 26, w - 8, 8, "#b4423b", s)
        E(d, 2, 27, w - 4, 8, "#d85b4a", s)
        E(d, 8, 27, w - 16, 5, "#f0b7a0", s)
        # spots
        for (dx, dy, r) in [(0.24, 0.20, 4), (0.52, 0.12, 5), (0.72, 0.26, 4), (0.4, 0.35, 3),
                            (0.85, 0.36, 3), (0.15, 0.4, 2)]:
            E(d, w * dx, 12 + 26 * dy, r, r, "#f6dfc5", s)
        for (dx, dy) in [(0.3, 0.32), (0.62, 0.2), (0.76, 0.44)]:
            px(d, w * dx * s, (16 + 20 * dy) * s, "#ffe8a3")
        # grass tufts
        for gx in (4, 12, w - 14, w - 5):
            line(d, [(gx * s, (gy - 1) * s), ((gx + 2) * s, (gy - 6) * s)], rgb("#3f7d4a"), 2)
    else:
        R(d, w / 2 - 3, gy - 28, 6, 28, trunk, s)
        R(d, w / 2 + 1, gy - 26, 2, 23, shade(trunk, -20), s)
        # roots
        line(d, [((w / 2 - 3) * s, (gy - 3) * s), ((w / 2 - 9) * s, gy * s)], rgb(trunk), 3)
        line(d, [((w / 2 + 3) * s, (gy - 3) * s), ((w / 2 + 9) * s, gy * s)], rgb(trunk), 3)
        blobs = []
        for i in range(14):
            ang = i / 14 * math.tau
            bx = w / 2 + math.cos(ang) * w * 0.3 + rnd.uniform(-2, 2)
            by = 26 + math.sin(ang) * 15 + rnd.uniform(-2, 2)
            blobs.append((bx, by, rnd.uniform(10, 14)))
        # solid center so the canopy never reads as a ring
        E(d, w * 0.22, 16, w * 0.56, 36, dark, s)
        E(d, w * 0.24, 15, w * 0.52, 32, canopy, s)
        for bx, by, r in blobs:
            E(d, bx - r, by - r * 0.75, r * 2, r * 1.5, dark, s)
        for bx, by, r in blobs:
            E(d, bx - r * 0.9, by - r * 0.85, r * 1.7, r * 1.25, canopy, s)
        for bx, by, r in blobs:
            E(d, bx - r * 0.6, by - r * 0.75, r * 0.9, r * 0.6, shade(canopy, 26), s)
        for (dx, dy) in [(0.35, 0.28), (0.62, 0.2), (0.5, 0.44), (0.25, 0.46)]:
            px(d, w * dx * s, h * dy * s, shade(canopy, 48))
    return outline(img, "#20301f" if kind != "mushroom" else "#3a1f2e", 1)


def bush(canopy="#4f9e58", dark="#2e6b44", w=36, h=26, berries=None, seed=6):
    s = 3
    img, _ = canvas(w, h, s)
    d = ImageDraw.Draw(img)
    rnd = random.Random(seed)
    E(d, 3, h - 7, w - 6, 8, (20, 25, 35, 55), s)
    for i in range(6):
        bx = 7 + i * (w - 14) / 5
        E(d, bx - 8, h - 20 + rnd.randint(-2, 2), 18, 16, dark, s)
    for i in range(6):
        bx = 7 + i * (w - 14) / 5
        E(d, bx - 7, h - 22 + rnd.randint(-2, 1), 15, 13, canopy, s)
        E(d, bx - 5, h - 22, 7, 5, shade(canopy, 24), s)
    if berries:
        for i in range(4):
            px(d, (7 + i * 7) * s, (h - 12 - (i % 2) * 4) * s, berries)
            px(d, (8 + i * 7) * s, (h - 12 - (i % 2) * 4) * s, berries)
    return outline(img, "#20301f", 1)


def rock(color="#8a91a0", light="#b6bdc9", dark="#5d6472", w=42, h=30, snow=False):
    s = 3
    img, _ = canvas(w, h, s)
    d = ImageDraw.Draw(img)
    E(d, 4, h - 6, w - 8, 7, (20, 25, 35, 55), s)
    T(d, [(5, h - 4), (10, h - 16), (16, h - 20), (24, h - 19), (34, h - 12), (38, h - 4)], dark, s)
    T(d, [(8, h - 5), (13, h - 15), (18, h - 18), (25, h - 17), (32, h - 11), (34, h - 5)], color, s)
    T(d, [(13, h - 15), (18, h - 18), (23, h - 16), (18, h - 12)], light, s)
    T(d, [(23, h - 16), (26, h - 14), (24, h - 8), (20, h - 12)], shade(color, -18), s)
    if snow:
        T(d, [(12, h - 16), (18, h - 20), (27, h - 18), (32, h - 14), (26, h - 13), (16, h - 14)], "#f0f5f4", s)
    return outline(img, "#2a2e3a", 1)


def flowers(w=26, h=20, colors=("#ffd36b", "#f07a6a", "#f7f1e3"), seed=9):
    s = 4
    img, _ = canvas(w, h, s)
    d = ImageDraw.Draw(img)
    rnd = random.Random(seed)
    rect(d, 0, h - 4, w, 4, (40, 90, 55, 90))
    for i in range(5):
        x = 3 + i * 4 + rnd.randint(-1, 1)
        line(d, [(x * s, (h - 4) * s), (x * s, (h - 9 - rnd.randint(0, 3)) * s)], rgb("#3f7d4a"), 2)
        c = rnd.choice(colors)
        E(d, x - 2, h - 14 - rnd.randint(0, 2), 4, 4, c, s)
        px(d, x * s, (h - 12) * s, "#fff4c9")
    return img


# --------------------------------------------------------------- buildings
def building(style="village", w=100, h=104, roof="#b4553f", wall="#e8d9b0", trim="#7a4c33",
             accent="#ffd36b", seed=8):
    s = 3
    img, _ = canvas(w, h, s)
    d = ImageDraw.Draw(img)
    rnd = random.Random(seed)
    gy = h - 4
    E(d, 4, gy - 6, w - 8, 11, (20, 25, 35, 55), s)
    bw = int(w * 0.76)
    bx = (w - bw) // 2
    bh = int(h * 0.56)
    by = gy - bh
    # walls
    R(d, bx, by, bw, bh, wall, s)
    R(d, bx, by, 5, bh, shade(wall, -24), s)
    R(d, bx + bw - 4, by, 4, bh, shade(wall, -12), s)
    # timber frame
    R(d, bx, by, bw, 3, trim, s)
    R(d, bx, by + bh // 2, bw, 2, trim, s)
    R(d, bx + bw // 3, by, 2, bh, trim, s)
    R(d, bx + (bw * 2) // 3, by, 2, bh, trim, s)
    # stone foundation
    for i in range(4):
        R(d, bx + i * bw // 4, gy - 8, bw // 4 - 1, 8, shade(trim, 10) if i % 2 else shade(trim, -6), s)
    # roof
    rh = int(h * 0.3)
    T(d, [(bx - 6, by + 2), (w // 2, by - rh), (bx + bw + 6, by + 2)], shade(roof, -22), s)
    T(d, [(bx - 2, by + 1), (w // 2, by - rh + 3), (bx + bw + 2, by + 1)], roof, s)
    T(d, [(w // 2, by - rh + 3), (bx + bw + 2, by + 1), (bx + bw - 3, by + 2), (w // 2, by - rh + 8)],
      shade(roof, -18), s)
    for i in range(3):
        yy = by - rh + 12 + i * max(4, (rh - 14) // 3)
        # keep shingles inside the triangular roof silhouette
        t = (yy - (by - rh)) / max(1, rh)
        half = int((bw / 2 + 4) * t)
        line(d, [((w // 2 - half) * s, yy * s), ((w // 2 + half) * s, yy * s)],
             rgb(shade(roof, -12 if i % 2 else 8)), 2)
    line(d, [((w // 2) * s, (by - rh + 4) * s), ((w // 2) * s, by * s)], rgb(shade(roof, 28)), 2)
    # chimney
    R(d, bx + bw - 19, by - rh + 2, 8, rh, "#9a6a52", s)
    R(d, bx + bw - 19, by - rh + 2, 8, 3, "#7a4c3a", s)
    # door
    dw = max(10, bw // 4)
    R(d, w // 2 - dw // 2, gy - bh // 2 - 2, dw, bh // 2 + 2, trim, s)
    R(d, w // 2 - dw // 2 + 2, gy - bh // 2 + 1, dw - 4, bh // 2 - 3, "#5c3b2a", s)
    R(d, w // 2 + dw // 4 - 2, gy - bh // 4, 2, 3, accent, s)
    # windows
    for wx in (bx + 8, bx + bw - 22):
        ww = 14
        R(d, wx, by + 13, ww, ww, "#3a3450", s)
        R(d, wx + 2, by + 15, ww - 4, ww - 4, accent, s)
        line(d, [((wx + ww // 2) * s, (by + 13) * s), ((wx + ww // 2) * s, (by + 13 + ww) * s)], rgb(trim), 2)
        line(d, [(wx * s, (by + 13 + ww // 2) * s), ((wx + ww) * s, (by + 13 + ww // 2) * s)], rgb(trim), 2)
        # flower box
        R(d, wx - 2, by + 13 + ww + 1, ww + 4, 4, "#7a4c33", s)
        for i in range(4):
            px(d, (wx + i * 4) * s, (by + 12 + ww) * s, rnd.choice(["#f07a6a", "#ffd36b", "#f7f1e3"]))
    # little sign / awning for shop
    if style == "shop":
        R(d, bx + bw // 2 - 16, by + bh // 2 + 4, 32, 10, "#2f8f83", s)
        for i in range(4):
            R(d, bx + bw // 2 - 16 + i * 8, by + bh // 2 + 4, 4, 10, "#f7f1e3" if i % 2 else "#2f8f83", s)
        R(d, bx + bw // 2 - 10, by + bh // 2 + 6, 20, 4, "#f0dfb8", s)
    elif style == "lab":
        R(d, bx + 8, by + 8, bw - 16, 5, "#3fc1b0", s)
        R(d, bx + 12, by + 6, 3, 9, "#9cf0e2", s)
        R(d, bx + bw - 20, by + 6, 3, 9, "#9cf0e2", s)
    elif style == "castle":
        R(d, bx - 6, by, 10, bh + 6, shade(wall, -6), s)
        R(d, bx + bw - 4, by, 10, bh + 6, shade(wall, -6), s)
        for tx in (bx - 8, bx + bw - 4):
            T(d, [(tx - 2, by), (tx + 6, by - 12), (tx + 14, by)], roof, s)
            R(d, tx + 3, by + 8, 3, 8, "#3a3450", s)
    if style == "sand":
        T(d, [(bx - 8, by + 3), (w // 2, by - rh - 2), (bx + bw + 8, by + 3)], "#c97b45", s)
        T(d, [(bx - 3, by + 2), (w // 2, by - rh + 2), (bx + bw + 3, by + 2)], "#e0a05e", s)
    return outline(img, "#2c2438", 1)


def tower(w=82, h=136, wall="#c9bca2", roof="#8e5b9e", accent="#ffd36b", seed=2):
    s = 3
    img, _ = canvas(w, h, s)
    d = ImageDraw.Draw(img)
    gy = h - 3
    E(d, 9, gy - 6, w - 18, 10, (20, 25, 35, 55), s)
    bw = int(w * 0.64)
    bx = (w - bw) // 2
    bh = int(h * 0.66)
    by = gy - bh
    R(d, bx, by, bw, bh, wall, s)
    R(d, bx, by, 4, bh, shade(wall, -22), s)
    R(d, bx + bw - 4, by, 4, bh, shade(wall, -10), s)
    for i in range(4):
        R(d, bx - 2, by + i * (bh // 4), bw + 4, 3, shade(wall, 8), s)
    # battlements
    for i in range(4):
        R(d, bx - 1 + i * (bw // 4), by - 7, bw // 8, 7, shade(wall, 5), s)
    # conical roof
    T(d, [(bx - 6, by - 7), (w // 2, by - 38), (bx + bw + 6, by - 7)], roof, s)
    T(d, [(w // 2, by - 38), (bx + bw + 6, by - 7), (bx + bw - 2, by - 7), (w // 2, by - 30)],
      shade(roof, -22), s)
    line(d, [((w // 2) * s, (by - 38) * s), ((w // 2) * s, (by - 48) * s)], rgb("#5a4030"), 2)
    T(d, [(w // 2, by - 48), (w // 2 + 10, by - 44), (w // 2, by - 41)], "#e8604c", s)
    # windows
    for wy in (by + 14, by + bh // 2, by + bh - 26):
        E(d, w // 2 - 5, wy, 10, 14, "#3a3450", s)
        E(d, w // 2 - 3, wy + 2, 6, 10, accent, s)
        for ox in (-2, 2):
            px(d, (w // 2 + ox) * s, (wy + 8) * s, shade(accent, -30))
    # door
    E(d, w // 2 - 8, gy - 20, 16, 20, "#5a4030", s)
    E(d, w // 2 - 5, gy - 17, 10, 17, "#3d3226", s)
    return outline(img, "#2c2438", 1)


def tent(w=64, h=50):
    s = 3
    img, _ = canvas(w, h, s)
    d = ImageDraw.Draw(img)
    gy = h - 3
    E(d, 5, gy - 4, w - 10, 7, (20, 25, 35, 55), s)
    T(d, [(4, gy), (w // 2, 6), (w - 4, gy)], "#c9773e", s)
    T(d, [(w // 2, 6), (w - 4, gy), (w - 14, gy), (w // 2, 12)], "#a85a35", s)
    T(d, [(w // 2 - 8, gy), (w // 2, 20), (w // 2 + 8, gy)], "#5c3b2a", s)
    line(d, [((w // 2) * s, 6 * s), ((w // 2) * s, 0)], rgb("#7a4c33"), 2)
    return outline(img, "#2c2438", 1)


def stall(w=70, h=58):
    s = 3
    img, _ = canvas(w, h, s)
    d = ImageDraw.Draw(img)
    gy = h - 3
    R(d, 8, gy - 22, w - 16, 22, "#8a5e3b", s)
    R(d, 10, gy - 20, w - 20, 4, "#a87645", s)
    for i in range(4):
        R(d, 8 + i * (w - 16) // 4, gy - 22, (w - 16) // 8, 22, "#6b452f" if i % 2 else "#8a5e3b", s)
    for i in range(6):
        R(d, 2 + i * (w - 4) // 6, 8, (w - 4) // 6, 12, "#f2efe3" if i % 2 else "#e8604c", s)
    T(d, [(2, 8), (w - 2, 8), (w - 6, 14), (6, 14)], "#c9a24a", s)
    for i in range(5):
        R(d, 12 + i * 10, gy - 29, 7, 7, "#c9773e" if i % 2 else "#ffd36b", s)
        R(d, 13 + i * 10, gy - 31, 5, 3, "#4f9e58", s)
    line(d, [(10 * s, 8 * s), (10 * s, gy * s)], rgb("#7a4c33"), 2)
    line(d, [((w - 10) * s, 8 * s), ((w - 10) * s, gy * s)], rgb("#7a4c33"), 2)
    return outline(img, "#2c2438", 1)


# --------------------------------------------------------------- small props
def signpost(w=34, h=52, label="#f0dfb8"):
    s = 4
    img, _ = canvas(w, h, s)
    d = ImageDraw.Draw(img)
    gy = h - 2
    R(d, w // 2 - 3, 14, 6, gy - 14, "#7a4c33", s)
    R(d, w // 2 - 4, gy - 2, 8, 3, "#5c3b2a", s)
    R(d, 2, 12, w - 4, 18, "#a87645", s)
    R(d, 4, 14, w - 8, 14, "#c99457", s)
    R(d, 7, 18, w - 14, 2, "#6b452f", s)
    R(d, 7, 23, w - 18, 2, "#6b452f", s)
    T(d, [(w - 4, 12), (w + 2, 21), (w - 4, 30)], "#a87645", s)
    T(d, [(w - 4, 14), (w, 21), (w - 4, 28)], "#c99457", s)
    return outline(img, "#2c2438", 1)


def well(w=54, h=46):
    s = 4
    img, _ = canvas(w, h, s)
    d = ImageDraw.Draw(img)
    gy = h - 3
    E(d, 8, gy - 7, w - 16, 9, "#6b6f7d", s)
    E(d, 10, gy - 14, w - 20, 10, "#9aa3b0", s)
    E(d, 16, gy - 12, w - 32, 6, "#48b5c9", s)
    E(d, 22, gy - 11, w - 44, 3, "#9cf0e2", s)
    for x in (12, 20, 30, 39):
        R(d, x, gy - 10, 4, 5, "#8a91a0", s)
    R(d, 8, 16, 3, 18, "#7a4c33", s)
    R(d, w - 11, 16, 3, 18, "#7a4c33", s)
    T(d, [(2, 16), (w // 2, 4), (w - 2, 16)], "#b4553f", s)
    T(d, [(2, 16), (w - 2, 16), (w - 8, 19), (w // 2, 10), (8, 19)], "#8e3f30", s)
    line(d, [(w // 2 * s, 16 * s), (w // 2 * s, 30 * s)], rgb("#5a4030"), 2)
    R(d, w // 2 - 4, 30, 8, 6, "#8a5e3b", s)
    return outline(img, "#2c2438", 1)


def fence(w=40, h=24):
    s = 4
    img, _ = canvas(w, h, s)
    d = ImageDraw.Draw(img)
    for i in range(3):
        x = 3 + i * 14
        T(d, [(x, h - 2), (x, 7), (x + 4, 3), (x + 8, 7), (x + 8, h - 2)], "#c99457", s)
        R(d, x + 2, 9, 2, 10, "#a87645", s)
    R(d, 0, 10, w, 4, "#b58a50", s)
    R(d, 0, 17, w, 3, "#a87645", s)
    return outline(img, "#3a2a20", 1)


def crate(w=26, h=26):
    s = 4
    img, _ = canvas(w, h, s)
    d = ImageDraw.Draw(img)
    R(d, 2, 4, w - 4, h - 5, "#a87645", s)
    R(d, 4, 6, w - 8, h - 9, "#c99457", s)
    line(d, [(4 * s, 6 * s), ((w - 4) * s, (h - 2) * s)], rgb("#8a5e3b"), 2)
    line(d, [(4 * s, (h - 2) * s), ((w - 4) * s, 6 * s)], rgb("#8a5e3b"), 2)
    R(d, 2, 4, w - 4, 3, "#7a4c33", s)
    return outline(img, "#3a2a20", 1)


def chest(w=34, h=30, open_=False):
    s = 4
    img, _ = canvas(w, h, s)
    d = ImageDraw.Draw(img)
    gy = h - 3
    R(d, 3, gy - 12, w - 6, 12, "#8a5e3b", s)
    R(d, 4, gy - 11, w - 8, 9, "#a87645", s)
    if open_:
        R(d, 3, gy - 22, w - 6, 7, "#6b452f", s)
        E(d, 8, gy - 20, w - 16, 5, "#ffe08a", s)
    else:
        E(d, 3, gy - 19, w - 6, 12, "#6b452f", s)
        E(d, 4, gy - 18, w - 8, 9, "#a87645", s)
    R(d, w // 2 - 3, gy - 14, 6, 8, "#ffd36b", s)
    px(d, (w // 2) * s, (gy - 10) * s, "#7a5a1f")
    return outline(img, "#2c2438", 1)


def crystal(w=30, h=48, color="#3fc1b0", light="#b6fff2", seed=1):
    s = 4
    img, _ = canvas(w, h, s)
    d = ImageDraw.Draw(img)
    gy = h - 3
    E(d, 6, gy - 5, w - 12, 7, "#5d6472", s)
    shards = [(-8, 10, 30), (0, 0, 44), (8, 14, 26)]
    for dx, dy, hh in shards:
        T(d, [(w // 2 + dx, gy - 5), (w // 2 + dx + 6, gy - 5 - hh * 0.4),
              (w // 2 + dx + 2, gy - 5 - hh), (w // 2 + dx - 5, gy - 5 - hh * 0.5)], shade(color, -26), s)
        T(d, [(w // 2 + dx, gy - 6), (w // 2 + dx + 3, gy - 5 - hh * 0.4),
              (w // 2 + dx, gy - 5 - hh * 0.9), (w // 2 + dx - 4, gy - 5 - hh * 0.45)], color, s)
        line(d, [((w // 2 + dx + 1) * s, (gy - 8) * s), ((w // 2 + dx + 1) * s, (gy - 5 - hh * 0.7) * s)],
             rgb(light), 2)
    img = img.convert("RGBA").filter(ImageFilter.GaussianBlur(0))
    return outline(img, "#1f4741", 1)


def lantern(w=18, h=34, glow_color="#ffd36b"):
    s = 4
    img, _ = canvas(w, h, s)
    d = ImageDraw.Draw(img)
    R(d, w // 2 - 2, 6, 4, h - 10, "#3d3226", s)
    R(d, 3, 2, w - 6, 9, "#5a4030", s)
    R(d, 4, 3, w - 8, 7, "#ffd36b", s)
    R(d, 5, 4, w - 10, 5, "#fff0b8", s)
    R(d, 2, 0, w - 4, 2, "#3d3226", s)
    R(d, 3, 11, w - 6, 2, "#3d3226", s)
    gl = Image.new("RGBA", img.size, (0, 0, 0, 0))
    gd = ImageDraw.Draw(gl)
    for r, a in [(16, 20), (10, 36), (6, 60)]:
        gd.ellipse([(w // 2 - r) * s, (5 - r // 2) * s, (w // 2 + r) * s, (5 + r) * s],
                   fill=rgb(glow_color) + (a,))
    gl = gl.filter(ImageFilter.GaussianBlur(4))
    img = Image.alpha_composite(gl, img)
    return outline(img, "#2c2438", 1)


def portal(w=60, h=76, color="#7a5bb8", light="#d7b6ff"):
    s = 3
    img, _ = canvas(w, h, s)
    d = ImageDraw.Draw(img)
    gy = h - 3
    E(d, 6, gy - 7, w - 12, 10, (25, 22, 40, 60), s)
    for i, r in enumerate([26, 22, 18, 14, 10]):
        c = shade(color, 20 - i * 12)
        d.ellipse([((w / 2 - r) * s, (gy - 6 - r) * s), ((w / 2 + r) * s, (gy - 6 + r) * s)],
                  outline=rgb(c), width=3 * s)
    d.ellipse([((w / 2 - 9) * s, (gy - 15) * s), ((w / 2 + 9) * s, (gy + 3) * s)],
              fill=rgb(shade(color, 40)), outline=rgb(light), width=2 * s)
    for a in range(5):
        ang = a / 5 * math.tau
        x = w / 2 + math.cos(ang) * 20
        y = gy - 6 + math.sin(ang) * 20
        R(d, x - 1, y - 1, 3, 3, light, s)
    # base stones
    for i in range(3):
        R(d, 10 + i * 14, gy - 5, 12, 6, "#8a91a0" if i % 2 else "#6b6f7d", s)
    return outline(img, "#1e1830", 1)


def bookshelf(w=38, h=52):
    s = 4
    img, _ = canvas(w, h, s)
    d = ImageDraw.Draw(img)
    R(d, 2, 2, w - 4, h - 4, "#6b452f", s)
    R(d, 4, 4, w - 8, h - 8, "#8a5e3b", s)
    for row in range(3):
        R(d, 5, 7 + row * 14, w - 10, 11, "#5c3b2a", s)
        colors = ["#e8604c", "#3f7d8a", "#f0b23f", "#7a5bb8", "#4f9e58", "#c9773e"]
        for i in range(4):
            R(d, 6 + i * 6, 9 + row * 14, 5, 9, colors[(row * 3 + i) % len(colors)], s)
    return outline(img, "#2c2438", 1)


def terminal(w=48, h=54):
    s = 4
    img, _ = canvas(w, h, s)
    d = ImageDraw.Draw(img)
    gy = h - 3
    R(d, 14, gy - 10, 20, 10, "#5d6472", s)
    R(d, 8, 12, w - 16, 30, "#3d4152", s)
    R(d, 11, 15, w - 22, 22, "#10251f", s)
    for i in range(4):
        R(d, 14, 18 + i * 4, 10 + (i * 5), 2, "#52e0a5", s)
    R(d, w - 18, 18, 3, 3, "#52e0a5", s)
    R(d, 18, gy - 3, 12, 3, "#3d4152", s)
    R(d, 2, gy - 8, w - 4, 3, "#8a91a0", s)
    return outline(img, "#1d202c", 1)


def banner(w=26, h=62, color="#e8604c", emblem="#ffd36b"):
    s = 4
    img, _ = canvas(w, h, s)
    d = ImageDraw.Draw(img)
    R(d, 3, 0, 3, h - 2, "#5a4030", s)
    R(d, 8, 4, w - 12, 30, color, s)
    T(d, [(8, 34), (w - 4, 34), ((8 + w - 4) / 2, 44)], color, s)
    R(d, 8, 4, 3, 30, shade(color, 20), s)
    T(d, [(w / 2, 12), (w / 2 + 5, 19), (w / 2, 26), (w / 2 - 5, 19)], emblem, s)
    return outline(img, "#2c2438", 1)


def statue(w=40, h=60, stone="#9aa3b0"):
    s = 4
    img, _ = canvas(w, h, s)
    d = ImageDraw.Draw(img)
    gy = h - 3
    R(d, 4, gy - 8, w - 8, 8, shade(stone, -18), s)
    R(d, 2, gy - 12, w - 4, 5, shade(stone, -8), s)
    R(d, w // 2 - 5, gy - 36, 10, 24, stone, s)
    E(d, w // 2 - 6, gy - 46, 12, 12, shade(stone, 10), s)
    R(d, w // 2 - 4, gy - 33, 8, 3, shade(stone, -15), s)
    R(d, w // 2 - 12, gy - 30, 7, 3, shade(stone, -10), s)
    R(d, w // 2 + 5, gy - 30, 7, 3, shade(stone, -10), s)
    return outline(img, "#2c2438", 1)


def cloud_big(w=120, h=52, tint="#f7f1e3", shadow="#c9d9e2"):
    s = 3
    img, _ = canvas(w, h, s)
    d = ImageDraw.Draw(img)
    for (x, y, ww, hh) in [(10, 24, 46, 18), (28, 12, 48, 24), (52, 18, 44, 20), (70, 26, 40, 16),
                           (2, 32, 56, 12)]:
        E(d, x, y + 3, ww, hh, shadow, s)
    for (x, y, ww, hh) in [(10, 22, 46, 18), (28, 10, 48, 24), (52, 16, 44, 20), (70, 24, 40, 16),
                           (2, 30, 56, 12)]:
        E(d, x, y, ww, hh, tint, s)
    return img


def generate():
    palettes = {
        "forest": ("#4f9e58", "#2e6b44", "#6b4a34"),
        "teal": ("#3f9a7a", "#215c52", "#5a4638"),
        "autumn": ("#d9863f", "#9a4d2f", "#6b4a34"),
        "mystic": ("#6b7fc9", "#3f4a8a", "#4a3a5a"),
        "pink": ("#d97aa0", "#9a3f6b", "#6b4a34"),
        "sand": ("#c9a24a", "#8a6b2f", "#8a6b4a"),
    }
    for name, (c, dk, tr) in palettes.items():
        tree("round", c, dk, tr, seed=hash(name) % 50).save(out("objects", f"tree-{name}.png"))
        bush(c, dk, berries="#f07a6a" if name in ("forest", "pink") else None).save(
            out("objects", f"bush-{name}.png"))
    for seed in range(3):
        tree("round", "#4f9e58", "#2e6b44", "#6b4a34", seed=seed + 10).save(
            out("objects", f"tree-green-{seed}.png"))
        tree("pine", "#2f6b4a", "#1f4a38", "#5a4030", seed=seed + 4).save(
            out("objects", f"pine-{seed}.png"))
    tree("pine", "#3f6b6a", "#284a52", "#5a4030", seed=9, snow=True).save(out("objects", "pine-snow.png"))
    tree("pine", "#4a5a8a", "#2f3a5a", "#4a3a3a", seed=10).save(out("objects", "pine-mystic.png"))
    tree("palm", "#4f9e58", "#2e6b44", "#8a6b4a").save(out("objects", "palm.png"))
    tree("palm", "#3f9a7a", "#215c52", "#8a6b4a").save(out("objects", "palm-teal.png"))
    tree("mushroom", "", "", "", seed=2).save(out("objects", "mushroom-tree.png"))
    tree("mushroom", "", "", "", seed=7).save(out("objects", "mushroom-tree-2.png"))
    # cactus
    s = 3
    img, _ = canvas(34, 52, s)
    d = ImageDraw.Draw(img)
    R(d, 15, 14, 8, 36, "#4f9e58", s)
    R(d, 17, 16, 3, 30, "#6bc97a", s)
    R(d, 7, 24, 8, 5, "#4f9e58", s)
    R(d, 7, 18, 5, 12, "#4f9e58", s)
    R(d, 24, 28, 7, 5, "#4f9e58", s)
    R(d, 26, 20, 5, 13, "#4f9e58", s)
    for i in range(7):
        px(d, (17 + (i % 2) * 4) * s, (18 + i * 4) * s, "#c9e8a0")
    outline(img, "#295c32", 1).save(out("objects", "cactus.png"))
    for name, col in [("rock-gray", ("#8a91a0", "#b6bdc9", "#5d6472")),
                      ("rock-moss", ("#7d8a72", "#a9b89a", "#4f5d48")),
                      ("rock-sand", ("#c9a26b", "#e0c08a", "#9a7448"))]:
        rock(*col).save(out("objects", f"{name}.png"))
    rock(snow=True).save(out("objects", "rock-snow.png"))
    flowers().save(out("objects", "flowers.png"))
    flowers(colors=("#9cf0e2", "#7a5bb8", "#f7f1e3"), seed=3).save(out("objects", "flowers-teal.png"))
    flowers(colors=("#f07a6a", "#ffd36b"), seed=6).save(out("objects", "flowers-warm.png"))
    # buildings
    building(style="village", roof="#b4553f", wall="#e8d3a8").save(out("objects", "house-village.png"))
    building(style="shop", roof="#3f7d8a", wall="#f0dfb8", seed=4).save(out("objects", "house-shop.png"))
    building(style="village", roof="#8e5b9e", wall="#d9c9b0", seed=5).save(out("objects", "house-purple.png"))
    building(style="sand", roof="#c9773e", wall="#e0c08a", seed=7).save(
        out("objects", "house-sand.png"))
    building(style="castle", roof="#8e5b9e", wall="#d9d2c0", seed=8).save(out("objects", "castle-keep.png"))
    building(style="lab", roof="#2f6f70", wall="#cdd6d0", accent="#52e0a5", seed=11).save(
        out("objects", "house-lab.png"))
    building(style="shop", roof="#d9863f", wall="#f0dfb8", seed=12).save(out("objects", "house-market.png"))
    tower().save(out("objects", "tower.png"))
    tower(wall="#d9d2c0", roof="#3f7d8a", accent="#9cf0e2").save(out("objects", "tower-blue.png"))
    tower(wall="#b9a8c9", roof="#7a5bb8", accent="#d7b6ff").save(out("objects", "tower-purple.png"))
    tent().save(out("objects", "tent.png"))
    stall().save(out("objects", "stall.png"))
    signpost().save(out("objects", "signpost.png"))
    well().save(out("objects", "well.png"))
    fence().save(out("objects", "fence.png"))
    crate().save(out("objects", "crate.png"))
    chest().save(out("objects", "chest.png"))
    chest(open_=True).save(out("objects", "chest-open.png"))
    crystal().save(out("objects", "crystal-teal.png"))
    crystal(color="#b56bff", light="#efd4ff").save(out("objects", "crystal-purple.png"))
    crystal(color="#ffb347", light="#fff0b8").save(out("objects", "crystal-gold.png"))
    lantern().save(out("objects", "lantern.png"))
    portal().save(out("objects", "portal.png"))
    portal(color="#3fc1b0", light="#d9fff8").save(out("objects", "portal-teal.png"))
    bookshelf().save(out("objects", "bookshelf.png"))
    terminal().save(out("objects", "terminal.png"))
    banner().save(out("objects", "banner.png"))
    statue().save(out("objects", "statue.png"))
    cloud_big().save(out("objects", "cloud.png"))
    cloud_big(tint="#ffe3ef", shadow="#e3c1d0").save(out("objects", "cloud-warm.png"))


if __name__ == "__main__":
    generate()
    print("props generated")
