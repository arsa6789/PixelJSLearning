#!/usr/bin/env python3
"""Layered pixel-art world scenes (worlds 1-5)."""
import math
import random
from PIL import Image, ImageDraw, ImageFilter
from art_common import (out, rgb, mix, shade, dither_gradient, glow, outline,
                        cloud, tree_blob, pine, house, rect, poly, line, px, hx)

W, H = 1280, 720


def base_sky(top, bottom, steps=14):
    img = dither_gradient((W, H), top, bottom, steps).convert("RGBA")
    return img


def rays(img, x, y, color="#fff3c4", count=7, spread=900, alpha=34):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for i in range(count):
        ang = math.radians(-90 + (i - count / 2) * 10)
        wdt = 26 + (i % 3) * 18
        x2 = x + math.cos(ang) * spread
        y2 = y + math.sin(ang) * spread
        dx = math.cos(ang + math.pi / 2) * wdt
        dy = math.sin(ang + math.pi / 2) * wdt
        d.polygon([(x, y), (x2 + dx, y2 + dy), (x2 - dx, y2 - dy)], fill=rgb(color) + (alpha,))
    layer = layer.filter(ImageFilter.GaussianBlur(6))
    img.alpha_composite(layer)


def sun(img, x, y, r, core="#fff6d0", halo="#ffd36b"):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for i in range(6, 0, -1):
        rr = r * (1 + i * 0.45)
        d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=rgb(halo) + (14 + (6 - i) * 7,))
    layer = layer.filter(ImageFilter.GaussianBlur(7))
    img.alpha_composite(layer)
    d = ImageDraw.Draw(img)
    d.ellipse([x - r, y - r, x + r, y + r], fill=rgb(core))
    d.ellipse([x - r * 0.7, y - r * 0.7, x + r * 0.7, y + r * 0.55], fill=rgb(shade(core, 18)))


def cloud_puff(img, x, y, scale, tint="#fbf6e8", shadow="#cfe0e6"):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    cloud(layer, x, y, scale=scale, color=tint, shadow=shadow)
    img.alpha_composite(layer)


def skyline(img, base, color, tone, peak_h=210, seed=2, snow=False):
    rnd = random.Random(seed)
    d = ImageDraw.Draw(img)
    pts = [(-40, base + 40)]
    x = -40
    while x < W + 80:
        step = rnd.randint(90, 190)
        hh = rnd.randint(int(peak_h * 0.35), peak_h)
        pts.append((x + step * 0.5, base - hh))
        pts.append((x + step, base - rnd.randint(10, 60)))
        x += step
    pts += [(W + 40, base + 40)]
    poly(d, pts, color)
    # lit faces
    for i in range(2, len(pts) - 1, 2):
        p = pts[i]
        if p[1] < base - peak_h * 0.45:
            poly(d, [p, (p[0] + 60, base), (p[0] - 30, base)], shade(color, 18))
    if snow:
        for i in range(2, len(pts) - 1, 2):
            p = pts[i]
            if p[1] < base - peak_h * 0.55:
                poly(d, [(p[0] - 26, p[1] + 34), p, (p[0] + 30, p[1] + 38),
                         (p[0] + 12, p[1] + 22), (p[0] - 8, p[1] + 30)], "#eef6f4")


def forest_line(img, base, color, height=90, density=18, seed=3, kind="round"):
    rnd = random.Random(seed)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for i in range(density):
        x = rnd.randint(-20, W + 20)
        hh = rnd.randint(int(height * 0.6), int(height * 1.35))
        if kind == "pine":
            pine(layer, x, base + rnd.randint(-4, 8), hh, (color, shade(color, -14)))
        else:
            tree_blob(layer, x, base + rnd.randint(-4, 8), hh, color, trunk=shade(color, -40),
                      dark=shade(color, -24), seed=i)
    img.alpha_composite(layer)


def ground(img, top_y, color, edge="#5a8f4a"):
    d = ImageDraw.Draw(img)
    dither_rect = ImageDraw.Draw(img)
    h = H - top_y
    steps = 10
    for y in range(top_y, H):
        t = (y - top_y) / max(1, h - 1)
        band = int(t * (steps - 1))
        frac = t * (steps - 1) - band
        c = mix(color, shade(color, -26), band / (steps - 1))
        for x in range(W):
            from art_common import BAYER
            thr = (BAYER[y % 4][x % 4] + 0.5) / 16
            dither_rect.point((x, y), c if frac < thr else mix(color, shade(color, -26), min(1, (band + 1) / (steps - 1))))
    line(d, [(-10, top_y), (W + 10, top_y - 6)], edge, 4)
    # grass speckles
    rnd = random.Random(11)
    for _ in range(900):
        x, y = rnd.randrange(0, W), rnd.randrange(top_y + 10, H)
        c = rnd.choice([shade(color, 22), shade(color, 10), shade(color, -18), "#9fdc6f", "#6fb35a"])
        d.rectangle([x, y, x + rnd.randint(1, 3), y + 1], fill=rgb(c))


def path(img, points, base_y, color="#efd9a0", edge="#c9a878", width=90, seed=5):
    d = ImageDraw.Draw(img)
    pts = points
    for i in range(len(pts) - 1):
        x1, y1 = pts[i]
        x2, y2 = pts[i + 1]
        for off, col in [(-width // 2 - 5, edge), (0, color)]:
            ww = width if off == 0 else width + 10
            poly(d, [(x1 - ww // 2 + off * 0, y1), (x2 - ww // 2 * 0.75, y2),
                     (x2 + ww // 2 * 0.75, y2), (x1 + ww // 2, y1)], col)
    rnd = random.Random(seed)
    for i in range(len(pts) - 1):
        for _ in range(60):
            t = rnd.random()
            x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t + rnd.randint(-width // 3, width // 3)
            y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t
            d.rectangle([x, y, x + rnd.randint(1, 4), y + rnd.randint(1, 2)],
                        fill=rgb(rnd.choice([shade(color, 12), shade(color, -12), "#e5c88f"])))


def water(img, top, height, deep="#2f8fa8", mid="#4fbfc0", light="#b8f0e0", seed=7):
    d = ImageDraw.Draw(img)
    for y in range(top, top + height):
        t = (y - top) / max(1, height - 1)
        band = int(t * 8)
        frac = t * 8 - band
        c = mix(mid, deep, band / 7)
        for x in range(W):
            from art_common import BAYER
            thr = (BAYER[y % 4][x % 4] + 0.5) / 16
            d.point((x, y), c if frac < thr else mix(mid, deep, min(1, (band + 1) / 7)))
    rnd = random.Random(seed)
    for _ in range(420):
        x = rnd.randrange(0, W)
        y = rnd.randrange(top + 4, top + height)
        wdt = rnd.randint(4, 26)
        d.rectangle([x, y, x + wdt, y + rnd.choice([1, 1, 2])], fill=rgb(light))
    line(d, [(-10, top), (W + 10, top + 3)], light, 3)


def place(img, path, x, y, scale=1.0, flip=False):
    try:
        p = Image.open(out("objects", path)).convert("RGBA")
    except Exception:
        return
    if scale != 1:
        p = p.resize((int(p.width * scale), int(p.height * scale)), Image.LANCZOS)
    if flip:
        p = p.transpose(Image.FLIP_LEFT_RIGHT)
    img.alpha_composite(p, (int(x - p.width / 2), int(y - p.height)))


def fireflies(img, count=40, box=None, color="#ffe08a", seed=8):
    rnd = random.Random(seed)
    x0, y0, x1, y1 = box or (0, H * 0.4, W, H * 0.95)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for _ in range(count):
        x, y = rnd.randrange(x0, x1), rnd.randrange(y0, y1)
        d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=rgb(color) + (200,))
        d.ellipse([x - 6, y - 6, x + 6, y + 6], fill=rgb(color) + (24,))
    layer = layer.filter(ImageFilter.GaussianBlur(1.4))
    img.alpha_composite(layer)


def vignette(img, strength=90):
    layer = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(layer)
    d.ellipse([-W * 0.25, -H * 0.3, W * 1.25, H * 1.3], fill=255)
    layer = layer.filter(ImageFilter.GaussianBlur(80))
    dark = Image.new("RGBA", (W, H), (24, 18, 38, strength))
    dark.putalpha(layer.point(lambda v: int((255 - v) * strength / 255)))
    img.alpha_composite(dark)


def finish(img, name, vig=80):
    vignette(img, vig)
    img.convert("RGB").save(out("environments", name), optimize=True)


def scene_village():
    img = base_sky("#8fd3e8", "#dff1d8", 16)
    rays(img, 1020, -60, alpha=26)
    sun(img, 1050, 96, 42)
    cloud_puff(img, 250, 90, 1.0)
    cloud_puff(img, 760, 60, 0.8)
    cloud_puff(img, 1150, 190, 0.6)
    skyline(img, 400, "#9ccf9a", "#b8dcc0", peak_h=130, seed=4)
    forest_line(img, 430, "#4f8f62", height=110, density=20, seed=5)
    ground(img, 452, "#7ec25f", "#5a8f4a")
    # path
    path(img, [(620, 470), (640, 560), (720, 630), (900, 730)], 600, width=110)
    path(img, [(640, 500), (490, 520), (380, 560)], 500, width=62)
    # back trees
    for x, s, name in [(80, 1.15, "tree-green-0"), (1040, 1.25, "tree-green-1"),
                       (1210, 1.0, "tree-green-2"), (950, 0.85, "pine-0")]:
        place(img, f"{name}.png", x, 500, s)
    # houses
    place(img, "house-village.png", 390, 492, 0.94)
    place(img, "house-shop.png", 740, 505, 0.9)
    place(img, "house-purple.png", 1010, 480, 0.72)
    place(img, "tower.png", 570, 468, 0.52)
    # props
    place(img, "well.png", 240, 610, 0.9)
    place(img, "fence.png", 90, 610, 0.9)
    place(img, "fence.png", 460, 600, 0.8, flip=True)
    place(img, "signpost.png", 760, 620, 1.0)
    place(img, "lantern.png", 880, 615, 0.9)
    place(img, "flowers.png", 180, 660, 1.0)
    place(img, "flowers-warm.png", 980, 675, 1.2)
    place(img, "bush-forest.png", 1180, 600, 1.0)
    place(img, "crate.png", 690, 585, 0.8)
    place(img, "stall.png", 870, 570, 0.85)
    # foreground framing tree
    place(img, "tree-green-0.png", 55, 760, 1.6)
    place(img, "tree-autumn.png", 1240, 780, 1.5)
    fireflies(img, 35, (0, 420, W, 700), seed=12)
    finish(img, "world-1-starter-village.png")


def scene_mountains():
    img = base_sky("#6eb6d9", "#d8ecf2", 14)
    sun(img, 260, 90, 30, "#fff4d8", "#ffdca0")
    cloud_puff(img, 180, 120, 0.9, "#f2f8fa", "#c4dbea")
    cloud_puff(img, 920, 80, 1.1, "#f4f9fb", "#c4dbea")
    skyline(img, 430, "#7a9ab8", "#9cb6cc", peak_h=280, seed=9, snow=True)
    skyline(img, 470, "#5c7f9e", "#7e9cba", peak_h=210, seed=13, snow=True)
    # waterfall
    d = ImageDraw.Draw(img)
    poly(d, [(470, 330), (520, 330), (540, 610), (450, 610)], "#bfe9f2")
    poly(d, [(485, 340), (505, 340), (520, 600), (475, 600)], "#e8fbff")
    for i in range(14):
        x = 480 + (i * 3) % 40
        d.rectangle([x, 360 + (i * 37) % 230, x + 3, 380 + (i * 37) % 230], fill=(255, 255, 255, 170))
    water(img, 596, 124, "#2f7fa0", "#4fb8c9", "#c7f4ef")
    forest_line(img, 610, "#3f7a5d", height=70, density=24, seed=14)
    ground(img, 610, "#7ab08a", "#5e8f74")
    # riverbanks and bridge
    path(img, [(620, 640), (600, 700), (620, 740)], 600, width=70)
    place(img, "pine-snow.png", 120, 660, 1.5)
    place(img, "pine-snow.png", 260, 710, 1.9)
    place(img, "pine-1.png", 1080, 700, 1.7)
    place(img, "pine-mystic.png", 1180, 650, 1.2)
    place(img, "rock-snow.png", 960, 640, 1.2)
    place(img, "rock-snow.png", 400, 620, 0.8)
    place(img, "signpost.png", 760, 660, 1.1)
    # stone gate with glowing numerals
    d = ImageDraw.Draw(img)
    x, y = 800, 520
    rect(d, x - 8, y - 190, 26, 200, "#7a8496")
    rect(d, x + 148, y - 190, 26, 200, "#7a8496")
    rect(d, x - 22, y - 210, 56, 24, "#9aa3b0")
    rect(d, x + 132, y - 210, 56, 24, "#9aa3b0")
    rect(d, x - 12, y - 206, 176, 16, "#9aa3b0")
    rect(d, x + 18, y - 195, 120, 8, "#6b7486")
    for i, n in enumerate(["7", "42", "108"]):
        rect(d, x + 28 + i * 36, y - 172, 26, 30, "#3d4a5d")
        # simple glyph strokes as glowing blocks
        rect(d, x + 33 + i * 36, y - 166, 16, 3, "#7de0d0")
        rect(d, x + 40 + i * 36, y - 163, 3, 16, "#7de0d0")
    img = glow(img, (x + 90, y - 150), 70, "#6ff0dc", 60)
    place(img, "crystal-teal.png", 1010, 660, 1.2)
    place(img, "flowers-teal.png", 720, 680, 1.3)
    place(img, "flowers-warm.png", 320, 690, 1.0)
    fireflies(img, 24, (300, 300, 1100, 650), "#9cf0e2", seed=4)
    finish(img, "world-2-number-mountains.png", 70)


def scene_forest():
    img = base_sky("#243a5a", "#3f6f74", 12)
    # god rays
    rays(img, 680, -80, "#d9f0a8", count=5, spread=1000, alpha=26)
    skyline(img, 480, "#2f4a52", "#3d5c60", peak_h=90, seed=3)
    ground(img, 520, "#3f6b4a", "#2f5a42")
    d = ImageDraw.Draw(img)
    # winding stream
    poly(d, [(580, 720), (700, 610), (760, 540), (820, 500), (900, 480), (1020, 470),
             (1060, 490), (900, 500), (820, 530), (770, 610), (720, 720)], "#3f8fa0")
    poly(d, [(600, 720), (710, 610), (770, 540), (840, 505), (930, 490), (990, 486),
             (930, 498), (850, 520), (790, 570), (740, 660), (710, 720)], "#67c9c0")
    # giant trees framing
    for x, s, nm in [(80, 2.2, "mushroom-tree"), (1130, 2.4, "tree-teal"), (280, 2.0, "tree-teal"),
                     (1020, 1.5, "bush-teal")]:
        place(img, f"{nm}.png", x, 780, s)
    place(img, "mushroom-tree-2.png", 940, 640, 1.8)
    place(img, "mushroom-tree.png", 450, 590, 1.1)
    place(img, "tree-mystic.png", 620, 620, 1.3)
    place(img, "bush-teal.png", 700, 600, 1.2)
    # fork in the path
    path(img, [(620, 720), (620, 620), (560, 560), (430, 540)], 560, color="#b8d48a", edge="#7fa56a", width=70)
    path(img, [(620, 620), (720, 570), (860, 560)], 560, color="#b8d48a", edge="#7fa56a", width=60)
    # two signposts at fork
    place(img, "signpost.png", 520, 610, 1.0, flip=True)
    place(img, "signpost.png", 730, 600, 0.9)
    place(img, "lantern.png", 830, 590, 1.0)
    place(img, "flowers-teal.png", 400, 680, 1.4)
    place(img, "flowers.png", 900, 700, 1.2)
    place(img, "rock-moss.png", 330, 640, 1.0)
    place(img, "chest.png", 1000, 680, 0.9)
    # glowing spores
    fireflies(img, 70, (100, 350, 1180, 700), "#b8f0a0", seed=17)
    fireflies(img, 30, (200, 250, 1000, 550), "#f0e08a", seed=3)
    finish(img, "world-3-logic-forest.png", 100)


def scene_ocean():
    img = base_sky("#7fc4d9", "#ffe0b8", 16)
    sun(img, 930, 180, 52, "#fff8dc", "#ffc98a")
    cloud_puff(img, 200, 110, 1.2, "#fff6e8", "#e0cfd0")
    cloud_puff(img, 640, 70, 0.9, "#fff6e8", "#e0cfd0")
    cloud_puff(img, 1120, 120, 0.8, "#fff6e8", "#e0cfd0")
    # distant islands
    d = ImageDraw.Draw(img)
    d.ellipse([-100, 380, 360, 470], fill=rgb("#4f8f7a"))
    d.ellipse([900, 360, 1300, 450], fill=rgb("#3f7a6a"))
    d.rectangle([0, 415, 360, 470], fill=rgb("#4f8f7a"))
    d.rectangle([900, 405, 1300, 450], fill=rgb("#3f7a6a"))
    water(img, 424, 300, "#2f7fa8", "#4fbfc0", "#c7f4ef", seed=21)
    # waves
    rnd = random.Random(4)
    for _ in range(90):
        x = rnd.randrange(0, W)
        y = rnd.randrange(440, 700)
        wdt = rnd.randint(10, 60)
        d.arc([x, y, x + wdt, y + 12], 200, 340, fill=rgb("#bff5ec"), width=2)
    # island foreground
    poly(d, [(0, 620), (110, 570), (280, 590), (380, 640), (420, 720), (0, 720)], "#c9a878")
    poly(d, [(0, 612), (110, 566), (280, 585), (360, 630), (200, 640), (0, 640)], "#7ec25f")
    place(img, "tree-green-2.png", 90, 610, 1.1)
    place(img, "palm.png", 310, 620, 1.25)
    place(img, "crate.png", 190, 650, 1.0)
    place(img, "chest-open.png", 390, 680, 0.9)
    # lighthouse islet
    poly(d, [(960, 600), (1080, 570), (1220, 610), (1280, 660), (1280, 720), (920, 720)], "#9a8a7a")
    place(img, "tower-blue.png", 1120, 620, 0.9)
    place(img, "crystal-teal.png", 1230, 650, 1.0)
    # boat
    poly(d, [(700, 600), (800, 590), (830, 620), (680, 630)], "#8a5e3b")
    poly(d, [(700, 600), (760, 594), (770, 612), (690, 618)], "#b58a55")
    line(d, [(750, 590), (750, 520)], "#5a4030", 3)
    poly(d, [(753, 524), (812, 566), (753, 566)], "#f7f1e3")
    poly(d, [(748, 530), (705, 566), (748, 566)], "#f0d9b0")
    # floating crates and barrels
    for (bx, by, s) in [(520, 540, 0.7), (580, 500, 0.5), (900, 520, 0.6)]:
        place(img, "crate.png", bx, by, s)
    # palm foreground right
    place(img, "palm-teal.png", 1180, 760, 1.8)
    fireflies(img, 20, (400, 400, 1100, 650), "#fff0b8", seed=6)
    finish(img, "world-4-array-ocean.png", 60)


def scene_desert():
    img = base_sky("#ffc47a", "#ffe8b0", 14)
    sun(img, 900, 150, 60, "#fff8d8", "#ffcf7a")
    skyline(img, 430, "#e0a05e", "#f0bc80", peak_h=150, seed=31)
    # dunes
    d = ImageDraw.Draw(img)
    dunes = [
        (0, 520, 380, 440, 700, 520, "#e0b06a"),
        (400, 500, 760, 400, 1180, 520, "#e8bc78"),
        (0, 610, 300, 520, 780, 650, "#d9a05a"),
        (700, 640, 1000, 540, 1280, 660, "#cf9550"),
    ]
    for x1, y1, x2, y2, x3, y3, c in dunes:
        poly(d, [(x1, y1), (x2, y2), (x3, y3), (x3, 720), (x1, 720)], c)
        poly(d, [(x1, y1), (x2, y2), (x2 + 60, y2 + 20), (x1 + 80, y1 + 20)], shade(c, 20))
    ground(img, 600, "#dba660", "#b98448")
    # ruined pyramid + obelisks
    poly(d, [(140, 560), (260, 380), (380, 560)], "#b9703f")
    poly(d, [(260, 380), (380, 560), (300, 560), (260, 430)], "#d08a4a")
    for i in range(4):
        poly(d, [(180 + i * 34, 560), (200 + i * 24, 470 + (i % 2) * 20), (222 + i * 20, 560)], "#a86238")
    rect(d, 500, 420, 22, 150, "#9a7448")
    rect(d, 508, 398, 6, 26, "#e8c078")
    rect(d, 640, 460, 18, 120, "#a8814e")
    # oasis
    d.ellipse([760, 590, 1000, 650], fill=rgb("#3fa8b0"))
    d.ellipse([780, 596, 980, 638], fill=rgb("#7de0d0"))
    place(img, "palm.png", 800, 600, 1.3)
    place(img, "palm.png", 930, 605, 1.1, flip=True)
    place(img, "cactus.png", 1120, 630, 1.4)
    place(img, "cactus.png", 350, 640, 1.2)
    place(img, "tent.png", 480, 680, 1.8)
    place(img, "crate.png", 600, 690, 1.0)
    place(img, "signpost.png", 720, 700, 1.1)
    place(img, "rock-sand.png", 180, 680, 1.2)
    place(img, "rock-sand.png", 1050, 700, 0.9)
    # sand swirls
    rnd = random.Random(8)
    for _ in range(70):
        x, y = rnd.randrange(0, W), rnd.randrange(420, 700)
        d.arc([x, y, x + rnd.randint(30, 90), y + 12], 200, 340, fill=rgb("#f6d79a"), width=2)
    fireflies(img, 15, (300, 450, 1000, 650), "#fff0b8", seed=2)
    finish(img, "world-5-looping-desert.png", 55)
