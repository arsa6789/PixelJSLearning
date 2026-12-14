#!/usr/bin/env python3
"""Shared drawing helpers for the JavaScript Adventure original art pipeline."""
from PIL import Image, ImageDraw, ImageFilter
import math
import os
import random

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, "public", "assets")

BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
]


def out(*parts):
    p = os.path.join(A, *parts)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    return p


def hx(c):
    c = c.lstrip("#")
    return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))


def rgb(c):
    return hx(c) if isinstance(c, str) else tuple(c)


def mix(a, b, t):
    a, b = rgb(a), rgb(b)
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def shade(c, amt):
    c = rgb(c)
    return tuple(max(0, min(255, int(v + amt))) for v in c)


def dither_gradient(size, top, bottom, steps=10):
    """Banded vertical gradient with 4x4 Bayer ordered dithering."""
    w, h = size
    img = Image.new("RGB", size)
    px = img.load()
    cols = [mix(top, bottom, i / (steps - 1)) for i in range(steps)]
    for y in range(h):
        band = (y / max(1, h - 1)) * (steps - 1)
        lo = min(steps - 1, int(band))
        hi = min(steps - 1, lo + 1)
        frac = band - lo
        for x in range(w):
            thr = (BAYER[y % 4][x % 4] + 0.5) / 16
            px[x, y] = cols[hi] if frac > thr else cols[lo]
    return img


def dither_fill_rect(draw, box, top, bottom, steps=6):
    x0, y0, x1, y1 = [int(v) for v in box]
    h = max(1, y1 - y0)
    for y in range(y0, y1):
        t = (y - y0) / max(1, h - 1)
        band = t * (steps - 1)
        lo = int(band)
        hi = min(steps - 1, lo + 1)
        frac = band - lo
        for x in range(x0, x1):
            thr = (BAYER[y % 4][x % 4] + 0.5) / 16
            draw.point((x, y), mix(top, bottom, (hi if frac > thr else lo) / (steps - 1)))


def glow(img, center, radius, color, alpha=90):
    w, h = img.size
    gl = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(gl)
    cx, cy = center
    for i in range(10, 0, -1):
        r = int(radius * i / 10)
        a = int(alpha * (1 - i / 11) ** 1.6)
        d.ellipse([cx - r, cy - r * 0.8, cx + r, cy + r * 0.8], fill=rgb(color) + (a,))
    return Image.alpha_composite(img.convert("RGBA"), gl.filter(ImageFilter.GaussianBlur(2)))


def outline(img, color="#241b2f", width=1):
    """Add a pixel outline around opaque pixels."""
    img = img.convert("RGBA")
    alpha = img.getchannel("A")
    grown = alpha.filter(ImageFilter.MaxFilter(width * 2 + 1))
    ol = Image.new("RGBA", img.size, rgb(color) + (0,))
    ol.putalpha(grown)
    return Image.alpha_composite(ol, img)


def paste_center(dst, src, cx, cy):
    dst.alpha_composite(src, (int(cx - src.width / 2), int(cy - src.height / 2)))


def rect(draw, x, y, w, h, color):
    draw.rectangle([x, y, x + w - 1, y + h - 1], fill=rgb(color))


def px(draw, x, y, color):
    draw.point((int(x), int(y)), fill=rgb(color))


def poly(draw, pts, color):
    draw.polygon([(int(x), int(y)) for x, y in pts], fill=rgb(color))


def line(draw, pts, color, width=1):
    draw.line([(int(x), int(y)) for x, y in pts], fill=rgb(color), width=width)


def cloud(img, x, y, scale=1.0, color="#f7f1e3", shadow="#c9d9e2"):
    """Chunky pixel cloud made of stacked rectangles."""
    d = ImageDraw.Draw(img)
    blobs = [(-18, 0, 22, 10), (-8, -8, 22, 12), (8, -4, 20, 10), (18, 2, 16, 8)]
    for (bx, by, bw, bh) in blobs:
        rect(d, x + bx * scale, y + by * scale, bw * scale, bh * scale, shadow)
    for (bx, by, bw, bh) in blobs:
        rect(d, x + bx * scale, y + (by - 2) * scale, bw * scale, bh * scale, color)
    rect(d, x - 22 * scale, y + 2 * scale, 54 * scale, 5 * scale, color)
    rect(d, x - 18 * scale, y + 6 * scale, 52 * scale, 2 * scale, shadow)


def tree_blob(img, x, ground_y, height, canopy, trunk="#6b4a34", dark="#2e5a3a", seed=1):
    """Rounded deciduous tree, pixel-clustered canopy."""
    d = ImageDraw.Draw(img)
    rnd = random.Random(seed)
    w = height * 0.9
    rect(d, x - 3, ground_y - height * 0.45, 6, height * 0.45, trunk)
    rect(d, x + 3, ground_y - height * 0.45, 3, height * 0.45, shade(trunk, -18))
    clusters = []
    for i in range(11):
        ang = i / 11 * math.tau
        cx = x + math.cos(ang) * w * 0.28 + rnd.uniform(-3, 3)
        cy = ground_y - height * 0.62 + math.sin(ang) * height * 0.18 + rnd.uniform(-3, 3)
        clusters.append((cx, cy))
    for cx, cy in clusters:
        r = height * 0.2
        d.ellipse([cx - r, cy - r * 0.8, cx + r, cy + r * 0.8], fill=rgb(dark))
    for cx, cy in clusters:
        r = height * 0.18
        d.ellipse([cx - r, cy - r * 0.8, cx - r * 0.2, cy + r * 0.4], fill=rgb(canopy))
        d.ellipse([cx - r * 0.5, cy - r * 0.55, cx + r * 0.4, cy + r * 0.1],
                  fill=rgb(shade(canopy, 22)))


def pine(img, x, ground_y, height, colors=("#2f6b4a", "#1f4a38")):
    d = ImageDraw.Draw(img)
    rect(d, x - 2, ground_y - height * 0.2, 4, height * 0.2, "#5a4030")
    tiers = 4
    for i in range(tiers):
        t = i / tiers
        w = height * (0.42 - t * 0.26)
        top = ground_y - height + i * height * 0.18
        poly(d, [(x, top), (x - w, top + height * 0.38), (x + w, top + height * 0.38)], colors[1])
        poly(d, [(x, top + 2), (x - w * 0.8, top + height * 0.35), (x + w * 0.2, top + height * 0.36)],
             colors[0])
    rect(d, x - 2, ground_y - 3, 4, 3, "#4b3427")


def house(img, x, ground_y, w, h, wall="#e8d9b0", roof="#b4553f", trim="#7a4c33", seed=3):
    d = ImageDraw.Draw(img)
    rnd = random.Random(seed)
    rect(d, x - w // 2, ground_y - h, w, h, wall)
    rect(d, x - w // 2, ground_y - h, 3, h, shade(wall, -28))
    rect(d, x + w // 2 - 3, ground_y - h, 3, h, shade(wall, -18))
    # roof
    poly(d, [(x - w // 2 - 6, ground_y - h + 2), (x, ground_y - h - int(h * 0.5)),
             (x + w // 2 + 6, ground_y - h + 2)], roof)
    poly(d, [(x, ground_y - h - int(h * 0.5)), (x + w // 2 + 6, ground_y - h + 2),
             (x + w // 2, ground_y - h + 5), (x, ground_y - h - int(h * 0.5) + 7)],
         shade(roof, -24))
    # timber frame
    line(d, [(x - w // 2, ground_y - h + 4), (x + w // 2, ground_y - h + 4)], trim)
    line(d, [(x - w // 3, ground_y - h), (x - w // 3, ground_y - 4)], trim, 2)
    line(d, [(x + w // 3, ground_y - h), (x + w // 3, ground_y - 4)], trim, 2)
    # door + window
    rect(d, x - w // 8, ground_y - h // 2, w // 4, h // 2, trim)
    rect(d, x - w // 8 + 2, ground_y - h // 2 + 2, w // 4 - 4, h // 2 - 4, "#5c3b2a")
    rect(d, x + w // 4, ground_y - h + 12, w // 6, w // 6, "#3d3d5c")
    rect(d, x + w // 4 + 2, ground_y - h + 14, w // 6 - 4, w // 6 - 4, "#ffd36b")
    d.line([(x + w // 4 + w // 12, ground_y - h + 12), (x + w // 4 + w // 12, ground_y - h + 12 + w // 6)],
           fill=rgb(trim))
    d.line([(x + w // 4, ground_y - h + 12 + w // 12), (x + w // 4 + w // 6, ground_y - h + 12 + w // 12)],
           fill=rgb(trim))
    # foundation stones
    for i in range(3):
        rect(d, x - w // 2 + i * (w // 3), ground_y - 4, w // 3 - 1, 4, shade(trim, -10))
    # tiny chimney
    rect(d, x + w // 4, ground_y - h - int(h * 0.55), 6, int(h * 0.32), "#8b5b48")
    # roof highlight
    line(d, [(x - 2, ground_y - h - int(h * 0.44)), (x + 2, ground_y - h - int(h * 0.4))], shade(roof, 34))


def random_scatter(draw, rnd, box, count, colors, size=1):
    x0, y0, x1, y1 = box
    for _ in range(count):
        x = rnd.randint(x0, x1)
        y = rnd.randint(y0, y1)
        c = rnd.choice(colors)
        s = rnd.choice([size, size, size + 1])
        draw.rectangle([x, y, x + s - 1, y + s - 1], fill=rgb(c))
