#!/usr/bin/env python3
"""Layered pixel-art world scenes (worlds 6-10) plus hero layers and the world map."""
import math
import random
from PIL import Image, ImageDraw, ImageFilter
from art_common import (out, rgb, mix, shade, dither_gradient, glow, cloud,
                        rect, poly, line, px, BAYER)
from art_scenes import (W, H, base_sky, rays, sun, cloud_puff, skyline, forest_line,
                        water, path, place, fireflies, vignette, finish)


def ground(img, top_y, color, edge="#5a8f4a"):
    d = ImageDraw.Draw(img)
    steps = 8
    for y in range(top_y, H):
        t = (y - top_y) / max(1, H - top_y - 1)
        band = int(t * (steps - 1))
        frac = t * (steps - 1) - band
        c0 = mix(color, shade(color, -26), band / (steps - 1))
        c1 = mix(color, shade(color, -26), min(1, (band + 1) / (steps - 1)))
        for x in range(W):
            thr = (BAYER[y % 4][x % 4] + 0.5) / 16
            d.point((x, y), c1 if frac > thr else c0)
    line(d, [(-10, top_y), (W + 10, top_y - 5)], edge, 4)
    rnd = random.Random(11)
    for _ in range(650):
        x, y = rnd.randrange(0, W), rnd.randrange(top_y + 10, H)
        d.rectangle([x, y, x + rnd.randint(1, 3), y + 1],
                    fill=rgb(rnd.choice([shade(color, 20), shade(color, 8), shade(color, -16)])))


def castle_gate(d, x, y, scale=1.0, stone="#b9aec0"):
    s = scale
    rect(d, x - 150 * s, y - 210 * s, 300 * s, 210 * s, stone)
    rect(d, x - 150 * s, y - 230 * s, 300 * s, 30 * s, shade(stone, -12))
    for i in range(7):
        rect(d, x - 150 * s + i * 44 * s, y - 254 * s, 26 * s, 30 * s, shade(stone, 8))
    poly(d, [(x - 70 * s, y), (x - 70 * s, y - 120 * s), (x, y - 175 * s), (x + 70 * s, y - 120 * s),
             (x + 70 * s, y)], shade(stone, -40))
    poly(d, [(x - 58 * s, y), (x - 58 * s, y - 116 * s), (x, y - 164 * s), (x + 58 * s, y - 116 * s),
             (x + 58 * s, y)], "#4a3545")
    for i in range(5):
        rect(d, x - 50 * s + i * 24 * s, y - 10 * s, 12 * s, 10 * s, "#5c4352")
    for wx in (-105, 70):
        rect(d, x + wx * s, y - 180 * s, 34 * s, 48 * s, "#3a3450")
        rect(d, x + (wx + 5) * s, y - 175 * s, 24 * s, 38 * s, "#ffd36b")


def scene_kingdom():
    img = base_sky("#6f7fc9", "#ffd3b0", 16)
    sun(img, 300, 150, 44, "#fff4d8", "#ffc89a")
    cloud_puff(img, 180, 90, 1.1, "#fbf0e8", "#d8c4d4")
    cloud_puff(img, 760, 70, 0.8, "#fbf0e8", "#d8c4d4")
    cloud_puff(img, 1120, 150, 1.0, "#fbf0e8", "#d8c4d4")
    skyline(img, 470, "#7a6f9e", "#9488b0", peak_h=170, seed=41)
    # castle hill
    d = ImageDraw.Draw(img)
    d.ellipse([520, 440, 1100, 760], fill=rgb("#5f9e6a"))
    d.ellipse([540, 430, 1080, 720], fill=rgb("#77bb72"))
    ground(img, 560, "#7ec25f", "#5a8f4a")
    path(img, [(660, 720), (760, 640), (820, 580), (850, 500)], 560, width=105)
    # castle
    place(img, "castle-keep.png", 850, 500, 1.55)
    place(img, "tower-purple.png", 1080, 510, 1.05)
    place(img, "tower.png", 620, 505, 0.9)
    place(img, "banner.png", 720, 520, 1.4)
    place(img, "banner.png", 990, 515, 1.4)
    # town below
    place(img, "house-village.png", 300, 610, 0.95)
    place(img, "house-market.png", 480, 640, 0.8)
    place(img, "house-purple.png", 1150, 620, 0.8)
    place(img, "stall.png", 380, 675, 1.0)
    place(img, "stall.png", 1040, 680, 0.95)
    place(img, "fence.png", 160, 680, 1.0)
    place(img, "well.png", 210, 670, 0.85)
    place(img, "signpost.png", 620, 690, 1.0)
    place(img, "tree-autumn.png", 90, 660, 1.3)
    place(img, "tree-green-1.png", 1220, 680, 1.4)
    place(img, "pine-1.png", 1140, 570, 1.0)
    place(img, "lantern.png", 560, 650, 0.9)
    place(img, "flowers-warm.png", 680, 700, 1.4)
    place(img, "flowers.png", 900, 710, 1.2)
    # banners in air / sparkles
    fireflies(img, 35, (300, 350, 1100, 660), "#ffe08a", seed=9)
    finish(img, "world-6-function-kingdom.png", 60)


def clock_tower(d, x, y):
    rect(d, x - 60, y - 300, 120, 300, "#d9c9a8")
    rect(d, x - 66, y - 310, 132, 20, "#b8a684")
    poly(d, [(x - 70, y - 310), (x, y - 400), (x + 70, y - 310)], "#8e5b9e")
    d.ellipse([x - 40, y - 270, x + 40, y - 190], fill=rgb("#f0dfb8"), outline=rgb("#6b4a34"), width=6)
    line(d, [(x, y - 230), (x, y - 258)], "#3d3226", 5)
    line(d, [(x, y - 230), (x + 22, y - 230)], "#3d3226", 5)
    rect(d, x - 30, y - 170, 60, 170, "#b4553f")
    rect(d, x - 24, y - 160, 48, 160, "#5c3b2a")
    for i in range(3):
        rect(d, x - 22, y - 150 + i * 46, 44, 6, "#3d2a20")


def scene_city():
    img = base_sky("#f7c48f", "#a8dbe0", 16)
    sun(img, 1080, 150, 46, "#fff8dc", "#ffd9a0")
    cloud_puff(img, 220, 100, 1.0, "#fff3e0", "#e0c9c4")
    cloud_puff(img, 700, 60, 0.8, "#fff3e0", "#e0c9c4")
    skyline(img, 500, "#8f7f9e", "#a89ab0", peak_h=120, seed=51)
    ground(img, 540, "#a8b89a", "#879a78")
    # river/canal behind city
    water(img, 500, 50, "#3f7fa8", "#5fb8c0", "#c7f4ef", seed=5)
    d = ImageDraw.Draw(img)
    # plaza
    poly(d, [(320, 620), (980, 600), (1200, 720), (120, 720)], "#c9b896")
    for i in range(5):
        line(d, [(340 + i * 12, 630), (150 + i * 24, 715)], "#b8a684", 2)
    # city buildings
    place(img, "house-market.png", 260, 620, 1.05)
    place(img, "house-shop.png", 450, 610, 0.9)
    place(img, "house-village.png", 700, 625, 1.0)
    place(img, "house-lab.png", 1010, 640, 0.85)
    clock_tower(d, 860, 600)
    place(img, "stall.png", 360, 690, 1.1)
    place(img, "stall.png", 1080, 700, 1.0)
    place(img, "lantern.png", 540, 680, 1.1)
    place(img, "lantern.png", 930, 685, 1.0)
    place(img, "banner.png", 800, 660, 1.2)
    place(img, "signpost.png", 660, 710, 1.0)
    place(img, "flowers-warm.png", 200, 710, 1.2)
    place(img, "crate.png", 560, 720, 0.9)
    fireflies(img, 30, (250, 450, 1050, 700), "#ffe08a", seed=3)
    finish(img, "world-7-event-city.png", 55)


def scene_dom_castle():
    img = base_sky("#7a8fd9", "#ffd9c9", 16)
    sun(img, 220, 130, 38, "#fff6dc", "#ffcf9a")
    cloud_puff(img, 340, 80, 1.0, "#fbf2ec", "#d8ccd8")
    cloud_puff(img, 940, 100, 1.2, "#fbf2ec", "#d8ccd8")
    skyline(img, 470, "#7a6f9e", "#9a8fb0", peak_h=150, seed=61)
    # grand castle facade
    d = ImageDraw.Draw(img)
    castle_gate(d, 640, 500, 1.35, "#cfc4d4")
    rect(d, 250, 220, 130, 300, "#cfc4d4")
    rect(d, 900, 210, 150, 310, "#c4b8cc")
    for bx in (250, 900):
        for i in range(5):
            rect(d, bx + i * 28, 200, 16, 24, "#e0d8e6")
        poly(d, [(bx - 12, 220), (bx + 65, 150), (bx + 142, 220)], "#8e5b9e")
        rect(d, bx + 30, 260, 22, 40, "#3a3450")
        rect(d, bx + 34, 264, 14, 32, "#ffd36b")
    ground(img, 560, "#7ec25f", "#5a8f4a")
    path(img, [(620, 720), (660, 640), (640, 560)], 560, width=150)
    place(img, "tree-autumn.png", 100, 660, 1.5)
    place(img, "tree-green-1.png", 1170, 680, 1.5)
    place(img, "banner.png", 400, 620, 1.5)
    place(img, "banner.png", 880, 620, 1.5)
    place(img, "statue.png", 500, 670, 1.1)
    place(img, "statue.png", 780, 670, 1.1)
    place(img, "fence.png", 150, 690, 1.1)
    place(img, "well.png", 1080, 690, 0.9)
    place(img, "flowers-warm.png", 250, 710, 1.4)
    place(img, "flowers.png", 1050, 720, 1.2)
    place(img, "lantern.png", 710, 680, 1.0)
    fireflies(img, 30, (300, 350, 1000, 650), "#ffe08a", seed=8)
    finish(img, "world-8-dom-castle.png", 55)


def floating_island(img, x, y, w, h, top="#8fd0c0", rock="#7a6f8a", seed=1):
    d = ImageDraw.Draw(img)
    rnd = random.Random(seed)
    poly(d, [(x - w / 2, y), (x, y - 40), (x + w / 2, y), (x + w * 0.3, y + h),
             (x, y + h * 1.25), (x - w * 0.28, y + h)], rock)
    poly(d, [(x - w / 2, y), (x - w * 0.2, y - 24), (x + w * 0.25, y - 18), (x + w / 2, y),
             (x + w * 0.3, y + 14), (x - w * 0.3, y + 14)], shade(rock, -16))
    poly(d, [(x - w / 2 - 8, y + 4), (x - w * 0.2, y - 16), (x + w * 0.26, y - 10), (x + w / 2 + 8, y + 6),
             (x + w * 0.3, y + 20), (x - w * 0.3, y + 20)], top)
    for i in range(8):
        rx = x + rnd.randint(int(-w * 0.4), int(w * 0.4))
        ry = y + rnd.randint(20, int(h * 0.9))
        d.ellipse([rx, ry, rx + rnd.randint(4, 12), ry + rnd.randint(3, 7)], fill=rgb(shade(rock, -12)))


def scene_academy():
    img = base_sky("#2f3560", "#6f5f9e", 16)
    # stars
    d = ImageDraw.Draw(img)
    rnd = random.Random(4)
    for _ in range(160):
        x, y = rnd.randrange(0, W), rnd.randrange(0, 420)
        c = rnd.choice(["#fff6d0", "#b8e8ff", "#f0c9ff"])
        d.rectangle([x, y, x + 1, y + 1], fill=rgb(c))
    sun(img, 960, 130, 34, "#f0e8ff", "#c9b8ff")
    # big moon planet
    d.ellipse([1010, 40, 1110, 140], fill=rgb("#e8e0f8"))
    d.ellipse([1022, 52, 1098, 128], fill=rgb("#f8f4ff"))
    d.ellipse([1038, 62, 1062, 78], fill=rgb("#d8cfe8"))
    d.ellipse([1070, 96, 1086, 108], fill=rgb("#d8cfe8"))
    # aurora bands
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    dl = ImageDraw.Draw(layer)
    for i in range(5):
        dl.ellipse([-100 + i * 120, 60 + i * 20, 900 + i * 80, 300 + i * 20],
                   outline=rgb(["#7de0d0", "#b58cff", "#5fc9e8"][i % 3]) + (28,), width=26)
    img.alpha_composite(layer.filter(ImageFilter.GaussianBlur(12)))
    cloud_puff(img, 200, 420, 1.6, "#c9c4e8", "#9a94c9")
    cloud_puff(img, 900, 500, 1.4, "#c9c4e8", "#9a94c9")
    # floating islands
    floating_island(img, 250, 500, 340, 150, "#7ec25f", "#6b5f8a", seed=2)
    floating_island(img, 1030, 560, 390, 170, "#6fb3a8", "#5c537a", seed=5)
    floating_island(img, 640, 380, 200, 90, "#8f7fc9", "#4a4569", seed=7)
    floating_island(img, 480, 600, 180, 80, "#6f8fc9", "#4a4569", seed=9)
    # academy buildings
    place(img, "house-lab.png", 250, 500, 1.0)
    place(img, "tower-purple.png", 370, 510, 0.85)
    place(img, "bookshelf.png", 130, 520, 1.3)
    place(img, "crystal-purple.png", 160, 510, 1.2)
    place(img, "terminal.png", 300, 510, 1.0)
    place(img, "house-purple.png", 1000, 560, 0.9)
    place(img, "tower-blue.png", 1140, 565, 0.9)
    place(img, "crystal-teal.png", 900, 580, 1.1)
    place(img, "banner.png", 780, 420, 1.0)
    place(img, "statue.png", 1100, 600, 0.7)
    # bridge between islands
    d.line([(400, 505), (520, 490), (640, 470), (760, 485)], fill=rgb("#c9b896"), width=8)
    for i in range(9):
        bx = 410 + i * 42
        rect(d, bx, 470 - i * 2, 6, 16, "#8a7a5e")
    # clouds below
    cloud_puff(img, 600, 690, 2.2, "#9a94c9", "#7a749e")
    fireflies(img, 40, (200, 300, 1100, 650), "#b8e8ff", seed=13)
    fireflies(img, 25, (400, 200, 900, 500), "#f0c9ff", seed=2)
    finish(img, "world-9-object-academy.png", 80)


def scene_final():
    img = base_sky("#1a1030", "#4a1f5a", 16)
    d = ImageDraw.Draw(img)
    rnd = random.Random(7)
    for _ in range(220):
        x, y = rnd.randrange(0, W), rnd.randrange(0, 500)
        c = rnd.choice(["#fff6d0", "#7de0d0", "#f0a0ff", "#9cf0ff"])
        s = rnd.choice([1, 1, 2])
        d.rectangle([x, y, x + s, y + s], fill=rgb(c))
    # aurora
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    dl = ImageDraw.Draw(layer)
    for i in range(6):
        col = ["#7de0d0", "#b56bff", "#5f9aff"][i % 3]
        dl.ellipse([-200 + i * 180, 20 + (i % 3) * 40, 1000 + i * 120, 380],
                   outline=rgb(col) + (40,), width=22)
    img.alpha_composite(layer.filter(ImageFilter.GaussianBlur(14)))
    sun(img, 640, 120, 46, "#ffe8ff", "#b56bff")
    # dark spires
    d = ImageDraw.Draw(img)
    for (x, hh, ww, c) in [(140, 300, 90, "#2a1a40"), (1080, 260, 110, "#241636"), (1180, 330, 80, "#2f1d48")]:
        poly(d, [(x - ww, 600), (x - ww * 0.4, 600 - hh), (x, 600 - hh - 50), (x + ww * 0.5, 600 - hh),
                 (x + ww, 600)], c)
    # final castle
    place(img, "castle-keep.png", 640, 620, 1.9)
    place(img, "tower-purple.png", 860, 600, 1.35)
    place(img, "tower-blue.png", 430, 600, 1.2)
    # portal
    place(img, "portal.png", 640, 700, 1.8)
    # floating platforms
    floating_island(img, 230, 640, 240, 100, "#4f6f8a", "#2f2445", seed=11)
    floating_island(img, 1050, 680, 260, 100, "#6f4f8a", "#2f2445", seed=12)
    place(img, "crystal-purple.png", 200, 640, 1.4)
    place(img, "crystal-teal.png", 1080, 690, 1.3)
    place(img, "crystal-gold.png", 980, 690, 0.9)
    place(img, "terminal.png", 300, 650, 1.0)
    # neon grid floor
    poly(d, [(0, 720), (500, 600), (780, 600), (1280, 720)], "#160f28")
    for i in range(14):
        x = 640 + (i - 7) * 110
        line(d, [(640, 600), (x * 1.4 - 200, 720)], "#7a3f9e", 1)
    for i in range(6):
        yy = 610 + i * i * 5
        line(d, [(0, yy), (W, yy)], "#4a2f6e", 1)
    # glow accents
    img = glow(img, (640, 520), 150, "#b56bff", 60)
    img = glow(img, (430, 460), 60, "#7de0d0", 40)
    fireflies(img, 50, (100, 300, 1180, 700), "#f0a0ff", seed=21)
    finish(img, "world-10-final-developer-realm.png", 100)


# ---------------------------------------------------------------- hero layers (1280x720)
def hero_layers():
    # sky layer (opaque)
    img = base_sky("#7fc7e8", "#ffe4bd", 18)
    rays(img, 1060, -80, "#fff6d0", count=8, spread=1100, alpha=22)
    sun(img, 1060, 120, 48, "#fff8dc", "#ffd08a")
    cloud_puff(img, 180, 110, 0.95, "#fbf6e8", "#d4e2e8")
    cloud_puff(img, 560, 70, 0.75, "#fbf6e8", "#d4e2e8")
    cloud_puff(img, 980, 190, 0.6, "#fbf6e8", "#d4e2e8")
    skyline(img, 450, "#8fbba0", "#a8cfb0", peak_h=150, seed=22)
    forest_line(img, 500, "#5a9e72", height=100, density=22, seed=23)
    ground(img, 512, "#7ec25f", "#5a8f4a")
    img.convert("RGB").save(out("backgrounds", "hero-sky.png"), optimize=True)

    # middle layer (transparent village)
    mid = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    path(mid, [(520, 530), (600, 620), (760, 700), (980, 760)], 600, width=130)
    path(mid, [(600, 560), (400, 580), (300, 620)], 560, width=60)
    place(mid, "house-village.png", 880, 570, 0.95)
    place(mid, "house-shop.png", 650, 540, 0.68)
    place(mid, "tower.png", 1090, 520, 0.62)
    place(mid, "house-purple.png", 1190, 600, 0.62)
    place(mid, "tree-green-0.png", 400, 570, 1.1)
    place(mid, "tree-green-1.png", 1240, 560, 1.2)
    place(mid, "pine-0.png", 1110, 550, 0.9)
    place(mid, "well.png", 330, 670, 0.85)
    place(mid, "fence.png", 760, 650, 0.9)
    place(mid, "signpost.png", 680, 690, 1.0)
    place(mid, "stall.png", 1000, 670, 0.9)
    place(mid, "lantern.png", 790, 690, 1.0)
    place(mid, "flowers-warm.png", 880, 710, 1.1)
    place(mid, "flowers.png", 480, 710, 1.0)
    place(mid, "crate.png", 1080, 700, 0.8)
    mid.save(out("backgrounds", "hero-mid.png"), optimize=True)

    # foreground framing
    fore = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    place(fore, "tree-green-0.png", -20, 780, 2.1)
    place(fore, "tree-autumn.png", 1300, 800, 1.9)
    place(fore, "bush-forest.png", 160, 760, 2.0)
    place(fore, "flowers-warm.png", 250, 760, 2.0)
    place(fore, "flowers-teal.png", 1040, 770, 1.8)
    place(fore, "bush-forest.png", 1130, 760, 1.6)
    d = ImageDraw.Draw(fore)
    for x in range(0, W, 90):
        d.rectangle([x, 700 + (x % 180) // 10, x + 30, 720], fill=(54, 96, 52, 255))
    fore.save(out("backgrounds", "hero-fore.png"), optimize=True)


# ---------------------------------------------------------------- parchment world map
def world_map():
    MW, MH = 1600, 1000
    img = Image.new("RGB", (MW, MH), rgb("#e8d4ac"))
    d = ImageDraw.Draw(img)
    rnd = random.Random(31)
    # parchment grain
    for _ in range(14000):
        x, y = rnd.randrange(0, MW), rnd.randrange(0, MH)
        c = rnd.choice(["#dfc9a0", "#f0e0bd", "#d9c096", "#eddbb6"])
        d.rectangle([x, y, x + rnd.randint(1, 3), y + 1], fill=rgb(c))
    # ocean stains
    for _ in range(250):
        x, y = rnd.randrange(0, MW), rnd.randrange(0, MH)
        d.arc([x, y, x + rnd.randint(20, 70), y + rnd.randint(8, 20)], 200, 340,
              fill=rgb("#7fa8b0"), width=1)
    for _ in range(70):
        x, y = rnd.randrange(0, MW), rnd.randrange(0, MH)
        r = rnd.randint(30, 120)
        d.ellipse([x, y, x + r, y + r * 0.6], outline=rgb("#a8c0b0"), width=1)
    # landmass
    land = [(90, 900), (60, 740), (160, 640), (140, 520), (260, 430), (300, 300), (430, 250),
            (500, 150), (700, 120), (820, 60), (1010, 110), (1120, 70), (1290, 130), (1400, 230),
            (1520, 280), (1530, 420), (1470, 520), (1510, 650), (1440, 760), (1340, 820),
            (1240, 930), (1040, 900), (900, 950), (760, 880), (620, 940), (480, 880), (360, 950),
            (230, 940)]
    poly(d, land, "#a8c48a")
    poly(d, [(x, y + 14) for x, y in land], "#8aae72")
    d.line([(x, y) for x, y in land] + [land[0]], fill=rgb("#5f6e4a"), width=5, joint="curve")
    # inner land shading
    poly(d, [(150, 810), (150, 690), (230, 560), (390, 470), (520, 360), (650, 380), (720, 500),
             (640, 620), (700, 760), (610, 860), (450, 850), (330, 900)], "#98b87c")
    # rivers
    d.line([(720, 200), (700, 330), (760, 430), (700, 560), (740, 690), (680, 820)],
           fill=rgb("#6f9fb0"), width=10, joint="curve")
    d.line([(720, 200), (700, 330), (760, 430), (700, 560), (740, 690), (680, 820)],
           fill=rgb("#a8d0d0"), width=4, joint="curve")
    d.line([(320, 620), (440, 680), (580, 640), (700, 560)], fill=rgb("#6f9fb0"), width=7, joint="curve")
    # mountain glyphs
    def mtn(x, y, s=1.0, c="#7a6b55"):
        d.polygon([(x, y), (x + 24 * s, y - 40 * s), (x + 50 * s, y)], fill=rgb(c))
        d.polygon([(x + 18 * s, y - 26 * s), (x + 24 * s, y - 40 * s), (x + 30 * s, y - 26 * s)],
                  fill=rgb("#f0e8d8"))
    for (x, y, s) in [(330, 380, 1.4), (390, 350, 1.1), (450, 390, 1.0), (270, 430, 1.0),
                      (1240, 250, 1.5), (1310, 220, 1.2), (1180, 300, 1.0)]:
        mtn(x, y, s)
    # forest glyphs
    for (x, y, s) in [(480, 620, 1.0), (530, 640, 0.8), (560, 600, 1.0), (600, 660, 0.9),
                      (980, 720, 1.1), (1020, 740, 0.8), (940, 690, 0.7), (450, 700, 0.9)]:
        d.polygon([(x, y), (x + 14 * s, y - 30 * s), (x + 28 * s, y)], fill=rgb("#4f7a4a"))
        d.rectangle([x + 12 * s, y - 4, x + 17 * s, y + 8], fill=rgb("#6b4a34"))
    # desert dunes glyphs
    for i in range(5):
        d.arc([1050 + i * 40, 730 + i * 8, 1170 + i * 40, 790 + i * 12], 190, 350,
              fill=rgb("#c9a878"), width=3)
    # sea waves
    for _ in range(50):
        x, y = rnd.randrange(0, MW), rnd.randrange(0, MH)
        d.arc([x, y, x + 30, y + 10], 200, 340, fill=rgb("#8fa8a8"), width=1)
    # dotted trail connecting worlds
    nodes = [(250, 820), (390, 700), (560, 810), (720, 660), (880, 780), (1030, 620),
             (1160, 740), (1290, 560), (1400, 430), (1460, 250)]
    for i in range(len(nodes) - 1):
        x1, y1 = nodes[i]
        x2, y2 = nodes[i + 1]
        mx = (x1 + x2) / 2 + (20 if i % 2 else -20)
        my = (y1 + y2) / 2 - 30
        for t in range(1, 18):
            u = t / 18
            bx = (1 - u) ** 2 * x1 + 2 * (1 - u) * u * mx + u * u * x2
            by = (1 - u) ** 2 * y1 + 2 * (1 - u) * u * my + u * u * y2
            d.ellipse([bx - 3, by - 3, bx + 3, by + 3], fill=rgb("#7a5a3a"))
    # compass rose
    cx, cy = 1440, 860
    d.ellipse([cx - 70, cy - 70, cx + 70, cy + 70], outline=rgb("#7a5a3a"), width=3)
    d.ellipse([cx - 56, cy - 56, cx + 56, cy + 56], outline=rgb("#9a7a52"), width=1)
    for ang, ln in [(0, 62), (90, 62), (180, 62), (270, 62), (45, 34), (135, 34), (225, 34), (315, 34)]:
        a = math.radians(ang - 90)
        d.polygon([(cx, cy), (cx + math.cos(a) * ln - math.cos(a + 1.57) * 7,
                                cy + math.sin(a) * ln - math.sin(a + 1.57) * 7),
                   (cx + math.cos(a) * ln + math.cos(a + 1.57) * 7,
                    cy + math.sin(a) * ln + math.sin(a + 1.57) * 7)], fill=rgb("#7a5a3a"))
    # title cartouche
    d.rounded_rectangle([560, 20, 1040, 110], radius=18, fill=rgb("#f0e0bd"), outline=rgb("#7a5a3a"), width=3)
    d.rounded_rectangle([570, 30, 1030, 100], radius=12, outline=rgb("#b49a72"), width=1)
    # sea monster / ship doodles
    d.arc([180, 240, 300, 320], 20, 160, fill=rgb("#5f6e4a"), width=3)
    d.line([(250, 300), (270, 260), (290, 300)], fill=rgb("#5f6e4a"), width=3)
    # edge burn
    d.rectangle([6, 6, MW - 7, MH - 7], outline=rgb("#b49a72"), width=3)
    for _ in range(60):
        x = rnd.choice([rnd.randrange(0, 80), rnd.randrange(MW - 80, MW), rnd.randrange(0, MW)])
        y = rnd.randrange(0, MH)
        d.ellipse([x, y, x + rnd.randint(30, 100), y + rnd.randint(10, 30)],
                  fill=None, outline=rgb("#d0b080"), width=1)
    img.save(out("backgrounds", "map.png"), optimize=True)


def generate():
    for fn in [scene_kingdom, scene_city, scene_dom_castle, scene_academy, scene_final]:
        fn()
    hero_layers()
    world_map()


if __name__ == "__main__":
    generate()
    print("scenes part 2 generated")
