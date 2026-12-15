#!/usr/bin/env python3
"""Original dungeon interiors (1280x720) and the overworld dungeon entrance.

The engine draws its collision walls and torches over these painted rooms, so
the art stays atmospheric while the walkable space remains the source of truth.
"""
import math
import random
from PIL import Image, ImageDraw, ImageFilter

from art_common import out, rgb, mix, shade, rect, poly, line, glow, dither_gradient


def vignette(img, strength=120):
    mask = Image.new("L", img.size, 0)
    md = ImageDraw.Draw(mask)
    md.ellipse([-img.width * 0.18, -img.height * 0.25, img.width * 1.18, img.height * 1.25], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(120))
    dark = Image.new("RGB", img.size, (10, 8, 16))
    img.paste(Image.composite(img, dark, mask), (0, 0))

W, H = 1280, 720

THEMES = {
    "cellar": dict(
        wall="#3a3148", wall_hi="#57496a", wall_lo="#241d31",
        floor="#4a4056", floor_hi="#62556f", floor_lo="#332b40",
        accent="#ffc857", moss="#4f7a54", water="#3f6f7a",
    ),
    "cavern": dict(
        wall="#35303f", wall_hi="#4c4658", wall_lo="#211d2b",
        floor="#453d4a", floor_hi="#5c5163", floor_lo="#2e2736",
        accent="#8fd3ff", moss="#4d6e52", water="#345f74",
    ),
    "grotto": dict(
        wall="#283c45", wall_hi="#3b5560", wall_lo="#17262d",
        floor="#33464b", floor_hi="#456066", floor_lo="#223237",
        accent="#7fe0d4", moss="#3e7a6a", water="#2f6f7f",
    ),
    "keep": dict(
        wall="#3d3547", wall_hi="#5a4d63", wall_lo="#271f30",
        floor="#4c4150", floor_hi="#665868", floor_lo="#352c3b",
        accent="#ff9c7a", moss="#54704f", water="#3d5f6b",
    ),
    "tomb": dict(
        wall="#4a3d32", wall_hi="#67543f", wall_lo="#2f251d",
        floor="#584839", floor_hi="#73604a", floor_lo="#3b2f24",
        accent="#ffd36b", moss="#6a6a42", water="#43606a",
    ),
}


def brick_wall(d, pal, rnd):
    top = 0
    rect(d, 0, top, W, 150, pal["wall"])
    rect(d, 0, 0, W, 30, pal["wall_lo"])
    bw, bh = 96, 34
    for row, y in enumerate(range(24, 152, bh)):
        offset = (bw // 2) if row % 2 else 0
        for x in range(-bw, W + bw, bw):
            bx = x + offset
            shade_t = rnd.uniform(-0.08, 0.08)
            col = mix(pal["wall"], pal["wall_hi"] if shade_t > 0 else pal["wall_lo"], abs(shade_t) * 5)
            rect(d, bx + 3, y + 2, bw - 6, bh - 5, col)
            line(d, [(bx + 3, y + bh - 3), (bx + bw - 3, y + bh - 3)], pal["wall_lo"])
            if rnd.random() < 0.18:
                cx = bx + rnd.randint(10, bw - 12)
                line(d, [(cx, y + 6), (cx + rnd.randint(-6, 6), y + 18), (cx + rnd.randint(-4, 4), y + 26)], pal["wall_lo"])


def flagstones(d, pal, rnd):
    rect(d, 0, 140, W, H - 140, pal["floor"])
    tw, th = 128, 74
    for row, y in enumerate(range(150, H + th, th)):
        offset = (tw // 2) if row % 2 else 0
        for x in range(-tw, W + tw, tw):
            bx = x + offset
            t = rnd.uniform(-0.2, 0.2)
            col = mix(pal["floor"], pal["floor_hi"] if t > 0 else pal["floor_lo"], abs(t) * 3.6)
            rect(d, bx + 3, y + 3, tw - 6, th - 6, col)
            line(d, [(bx + 3, y + th - 3), (bx + tw - 3, y + th - 3)], pal["floor_lo"])
            if rnd.random() < 0.12:
                sx = bx + rnd.randint(12, tw - 18)
                sy = y + rnd.randint(10, th - 18)
                line(d, [(sx, sy), (sx + rnd.randint(-14, 14), sy + rnd.randint(4, 14)), (sx + rnd.randint(-10, 10), sy + rnd.randint(16, 26))], pal["floor_lo"])
    # big perspective cracks
    for _ in range(9):
        x = rnd.randint(40, W - 40)
        y = rnd.randint(180, H - 30)
        pts = [(x, y)]
        for _ in range(rnd.randint(2, 5)):
            pts.append((pts[-1][0] + rnd.randint(-46, 46), pts[-1][1] + rnd.randint(14, 42)))
        line(d, pts, pal["floor_lo"], width=2)


def wall_dressing(d, pal, rnd):
    # damp streaks and moss along the base of the top wall
    for _ in range(26):
        x = rnd.randint(0, W)
        h = rnd.randint(30, 120)
        line(d, [(x, 150), (x + rnd.randint(-16, 16), 150 + h)], pal["water"] if rnd.random() < 0.4 else pal["wall_lo"], width=rnd.choice([1, 1, 2]))
    for _ in range(22):
        x = rnd.randint(10, W - 30)
        r = rnd.randint(8, 26)
        d.ellipse([x, 146 - r // 2, x + r, 146 + r // 2], fill=pal["moss"])
    # rubble on the floor edges
    for _ in range(40):
        x = rnd.randint(0, W)
        y = rnd.randint(160, H)
        s = rnd.randint(3, 9)
        rect(d, x, y, s, s, mix(pal["floor_lo"], pal["wall_lo"], 0.4 + rnd.random() * 0.4))


def pillars(d, pal, rnd):
    for x in (150, 430, 850, 1130):
        if rnd.random() < 0.15:
            continue
        w = 54
        rect(d, x, 150, w, 210, pal["wall_lo"])
        rect(d, x + 6, 150, w - 12, 210, pal["wall"])
        rect(d, x + 12, 150, 8, 210, pal["wall_hi"])
        line(d, [(x + 6, 150), (x + 6, 360)], pal["wall_hi"])
        # pillar base shadow
        d.ellipse([x - 14, 352, x + w + 14, 380], fill=pal["floor_lo"])


def torch(img, x, y, pal, seed):
    d = ImageDraw.Draw(img)
    # bracket
    rect(d, x - 3, y, 6, 18, "#2a2036")
    rect(d, x - 7, y + 14, 14, 4, "#6a4a2c")
    glow(img, (x, y - 4), 78, pal["accent"], alpha=52)
    d.ellipse([x - 7, y - 14, x + 7, y + 4], fill="#ff9c3a")
    d.ellipse([x - 4, y - 17, x + 4, y - 1], fill="#ffe08a")
    d.point((x - 2, y - 10), fill="#fff6e0")
    d.point((x + 2, y - 6), fill="#fff6e0")


def theme_extra(img, d, pal, rnd, theme):
    if theme == "grotto":
        # shallow water pools along the edges
        for box in [(0, 610, 290, 720), (1000, 650, 1280, 720)]:
            x0, y0, x1, y1 = box
            d.ellipse(box, fill=pal["water"])
            d.ellipse([x0 + 20, y0 + 8, x1 - 30, y1 - 14], fill=mix(pal["water"], "#bff4ff", 0.22))
            for _ in range(7):
                wx = rnd.randint(x0 + 30, max(x0 + 40, x1 - 40))
                wy = rnd.randint(y0 + 24, y1 - 20)
                line(d, [(wx, wy), (wx + rnd.randint(10, 30), wy)], "#bff4ff", width=1)
    elif theme == "tomb":
        # hieroglyph bands on the top wall
        for x in range(80, W - 80, 120):
            d.rectangle([x, 48, x + 62, 116], outline=pal["accent"])
            d.rectangle([x + 6, 54, x + 56, 110], outline=mix(pal["accent"], pal["wall_lo"], 0.5))
            for _ in range(4):
                gx = x + rnd.randint(12, 48)
                gy = rnd.randint(64, 100)
                line(d, [(gx, gy), (gx + rnd.randint(-5, 5), gy + rnd.randint(6, 12))], pal["accent"])
    elif theme == "keep":
        # torn banners
        for x in (250, 640, 1020):
            rect(d, x, 150, 4, 120, "#2a2036")
            poly(d, [(x - 26, 160), (x + 30, 160), (x + 30, 250), (x + 2, 232), (x - 26, 250)], "#8f3f46")
            poly(d, [(x - 22, 164), (x + 26, 164), (x + 26, 244), (x + 2, 228), (x - 22, 244)], "#b4553f")
            line(d, [(x - 6, 180), (x + 8, 196), (x - 4, 212)], "#ffd36b", width=2)
    elif theme == "cellar":
        # stacked barrels and crates
        for x, y in ((120, 520), (200, 560), (1080, 540)):
            w, h = 58, 74
            rect(d, x, y, w, h, "#6b4a34")
            rect(d, x + 4, y + 4, w - 8, h - 8, "#8a6242")
            line(d, [(x, y + 16), (x + w, y + 16)], "#4a3324")
            line(d, [(x, y + h - 16), (x + w, y + h - 16)], "#4a3324")
            d.ellipse([x + 6, y + 8, x + w - 6, y + 24], outline="#4a3324")
        for x, y in ((1010, 420), (920, 610)):
            rect(d, x, y, 64, 54, "#7a5538")
            rect(d, x + 4, y + 4, 56, 46, "#9a6f4a")
            line(d, [(x + 32, y + 4), (x + 32, y + 50)], "#5a3f2a")
            line(d, [(x + 4, y + 27), (x + 60, y + 27)], "#5a3f2a")
    elif theme == "cavern":
        # crystal clusters
        for x, y, c in ((160, 430, "#8fd3ff"), (1110, 470, "#c9a8ff"), (980, 330, "#7fe0d4")):
            for i in range(4):
                hh = rnd.randint(18, 46)
                pts = [(x + i * 10, y), (x + i * 10 - 8, y - hh), (x + i * 10 + 8, y - hh + 4)]
                poly(d, pts, c)
                line(d, [pts[1], (x + i * 10, y)], mix(c, "#ffffff", 0.5))


def make_dungeon(theme):
    pal = THEMES[theme]
    rnd = random.Random(hash(theme) & 0xffff)
    img = Image.new("RGB", (W, H), pal["wall_lo"])
    d = ImageDraw.Draw(img)
    dither_gradient((W, H), pal["wall_lo"], pal["floor_lo"], steps=12).save("/tmp/opencode/_dungeon_base.png")
    img = Image.open("/tmp/opencode/_dungeon_base.png").convert("RGB")
    d = ImageDraw.Draw(img)
    brick_wall(d, pal, rnd)
    flagstones(d, pal, rnd)
    wall_dressing(d, pal, rnd)
    pillars(d, pal, rnd)
    theme_extra(img, d, pal, rnd, theme)
    for x in (330, 640, 950):
        torch(img, x, 172, pal, rnd.randint(0, 9))
    for _ in range(18):
        x = rnd.randint(20, W - 20)
        y = rnd.randint(170, H - 20)
        glow(img, (x, y), rnd.randint(10, 26), pal["accent"], alpha=rnd.randint(5, 12))
    vignette(img, strength=130)
    img.save(out("environments", f"dungeon-{theme}.png"), optimize=True)
    print(f"  dungeon-{theme}.png")


def entrance():
    img = Image.new("RGBA", (96, 108), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    # stone arch
    rect(d, 10, 18, 76, 84, "#3a3148")
    d.ellipse([10, 0, 86, 66], fill="#3a3148")
    rect(d, 18, 24, 60, 72, "#241d31")
    d.ellipse([18, 6, 78, 60], fill="#241d31")
    rect(d, 30, 40, 36, 54, "#141019")
    d.ellipse([30, 26, 66, 58], fill="#141019")
    # steps into the dark
    for i in range(4):
        rect(d, 24 + i * 3, 84 + i * 5, 48 - i * 6, 6, mix("#6a5a7a", "#241d31", i / 4))
        line(d, [(24 + i * 3, 84 + i * 5), (72 - i * 3, 84 + i * 5)], "#8a7a9a")
    # keystone and rune
    poly(d, [(48, 0), (58, 12), (48, 26), (38, 12)], "#ffc857")
    rect(d, 45, 8, 6, 8, "#3a2708")
    # moss
    for x, y in ((14, 66), (80, 50), (22, 30), (74, 90)):
        d.ellipse([x - 6, y - 3, x + 6, y + 4], fill="#4f7a54")
    img = img.filter(ImageFilter.SMOOTH)
    img.save(out("objects", "dungeon-entrance.png"), optimize=True)
    print("  dungeon-entrance.png")


if __name__ == "__main__":
    for name in THEMES:
        make_dungeon(name)
    entrance()
