#!/usr/bin/env python3
"""Original monster sprite sheets: 32x40 frames, four directions, six columns.
Columns 0-1 idle, 2-5 walk. Rows: down, left, right, up (same as the hero)."""
import math
from PIL import Image, ImageDraw
from art_common import out, rgb, mix, shade, rect, poly, line, outline

FW, FH = 32, 40

PALETTES = {
    "slime": dict(body="#77c95f", light="#b8f08a", dark="#3f8f4a", eye="#211b33", glint="#f2ffdd"),
    "bat": dict(body="#8a6bb8", light="#c3a8ea", dark="#543a7a", eye="#ffd36b", glint="#3a2a4f"),
    "crab": dict(body="#e88849", light="#ffc07d", dark="#a8552c", eye="#241b2f", glint="#fff1d0"),
    "scarab": dict(body="#c8a23a", light="#f4d978", dark="#80621d", eye="#211b33", glint="#fff4c4"),
    "wisp": dict(body="#6fd8d0", light="#c8fff5", dark="#2f8f83", eye="#fff6e0", glint="#2a2036"),
    "imp": dict(body="#e8614c", light="#ff9c7a", dark="#9c3628", eye="#ffe08a", glint="#211b33"),
    "golem": dict(body="#8d7f9c", light="#c3b6cd", dark="#564b66", eye="#ffd36b", glint="#2a2036"),
}


def shadow(d, bob=0):
    d.ellipse([7, 35, 25, 39], fill=(24, 18, 34, 80))


def slime(img, pal, direction, frame, bob):
    body_top = 22 + bob
    # squash/stretch as it bounces
    squash = 1.0 if frame % 2 else 0.92
    h = int(11 * squash)
    w = int(18 / squash)
    d = ImageDraw.Draw(img)
    poly(d, [(16 - w // 2, 34), (16 - w // 2 + 2, body_top + 3), (16 - 3, body_top),
             (16 + 3, body_top), (16 + w // 2 - 2, body_top + 3), (16 + w // 2, 34)],
         pal["body"])
    d.ellipse([16 - w // 2, body_top + 4, 16 + w // 2, body_top + 4 + h],
              fill=rgb(pal["body"]))
    d.ellipse([16 - w // 2 + 2, body_top + 6, 16 + 2, body_top + 4 + h - 2],
              fill=rgb(pal["light"]))
    d.ellipse([16 - w // 2 + 1, body_top + 5, 16 + w // 2 - 1, body_top + 4 + h],
              fill=None, outline=rgb(pal["dark"]))
    # eyes follow the facing
    ex = {"left": -3, "right": 3}.get(direction, 0)
    ey = -2 if direction == "up" else 0
    for sx in (-4, 4):
        d.rectangle([15 + sx + ex, body_top + 7 + ey, 16 + sx + ex, body_top + 9 + ey],
                    fill=rgb(pal["eye"]))
        if direction != "up":
            d.point((15 + sx + ex, body_top + 7 + ey), fill=rgb(pal["glint"]))
    # drip
    d.rectangle([8, body_top + 10, 9, body_top + 12], fill=rgb(pal["dark"]))


def bat(img, pal, direction, frame, bob):
    d = ImageDraw.Draw(img)
    flap = (frame % 4) in (2, 3)
    y = 16 + bob
    wing_y = y - (4 if flap else 0)
    poly(d, [(16 - 2, y + 2), (7, wing_y - 2), (5, wing_y + 4), (9, wing_y + 8),
             (13, y + 8), (16, y + 5)], pal["dark"])
    poly(d, [(16 + 2, y + 2), (25, wing_y - 2), (27, wing_y + 4), (23, wing_y + 8),
             (19, y + 8), (16, y + 5)], pal["dark"])
    poly(d, [(16 - 1, y + 2), (9, wing_y), (8, wing_y + 5), (12, wing_y + 7), (16, y + 5)], pal["body"])
    poly(d, [(16 + 1, y + 2), (23, wing_y), (24, wing_y + 5), (20, wing_y + 7), (16, y + 5)], pal["body"])
    d.ellipse([12, y, 20, y + 9], fill=rgb(pal["body"]))
    d.ellipse([14, y + 1, 18, y + 6], fill=rgb(pal["light"]))
    # ears
    for sx in (-3, 3):
        poly(d, [(16 + sx - 2, y + 1), (16 + sx, y - 4), (16 + sx + 2, y + 1)], pal["dark"])
    # eyes
    ex = {"left": -2, "right": 2}.get(direction, 0)
    if direction != "up":
        d.rectangle([13 + ex, y + 4, 14 + ex, y + 5], fill=rgb(pal["eye"]))
        d.rectangle([18 + ex, y + 4, 19 + ex, y + 5], fill=rgb(pal["eye"]))
    else:
        d.rectangle([13, y + 3, 19, y + 4], fill=rgb(pal["dark"]))
    # fangs
    d.point((15, y + 8), fill=rgb("#fff6e0"))
    d.point((17, y + 8), fill=rgb("#fff6e0"))


def crab(img, pal, direction, frame, bob):
    d = ImageDraw.Draw(img)
    y = 23 + bob
    # legs
    for side in (-1, 1):
        for i in range(3):
            lx = 16 + side * (9 + i * 2)
            d.line([(16 + side * 6, y + 5 + i), (lx, y + 8 + i), (lx + side * 2, y + 12)],
                   fill=rgb(pal["dark"]), width=1)
    # claws
    claw_y = y + 2 if frame % 2 else y + 4
    for side in (-1, 1):
        x = 16 + side * 12
        poly(d, [(x, claw_y), (x + side * 4, claw_y - 3), (x + side * 6, claw_y + 1),
                 (x + side * 3, claw_y + 4)], pal["light"])
    # shell
    d.ellipse([6, y, 26, y + 12], fill=rgb(pal["dark"]))
    d.ellipse([8, y + 1, 24, y + 10], fill=rgb(pal["body"]))
    d.ellipse([10, y + 2, 18, y + 6], fill=rgb(pal["light"]))
    d.rectangle([15, y + 1, 17, y + 11], fill=rgb(pal["dark"]))
    # eyes on stalks
    ex = {"left": -2, "right": 2}.get(direction, 0)
    if direction != "up":
        for sx in (-4, 4):
            d.rectangle([15 + sx + ex, y - 3, 16 + sx + ex, y + 1], fill=rgb(pal["dark"]))
            d.rectangle([14 + sx + ex, y - 5, 17 + sx + ex, y - 2], fill=rgb(pal["eye"]))
    else:
        d.rectangle([11, y - 2, 21, y + 1], fill=rgb(pal["dark"]))
        d.rectangle([13, y - 4, 15, y - 2], fill=rgb(pal["eye"]))
        d.rectangle([17, y - 4, 19, y - 2], fill=rgb(pal["eye"]))


def scarab(img, pal, direction, frame, bob):
    d = ImageDraw.Draw(img)
    y = 22 + bob
    # legs
    for side in (-1, 1):
        for i in range(3):
            lx = 16 + side * (8 + i)
            d.line([(16 + side * 6, y + 4 + i * 2), (lx, y + 6 + i * 2), (lx + side * 2, y + 10 + i * 2)],
                   fill=rgb(pal["dark"]))
    # shell
    d.ellipse([7, y, 25, y + 14], fill=rgb(pal["dark"]))
    d.ellipse([8, y + 1, 24, y + 12], fill=rgb(pal["body"]))
    d.arc([10, y + 2, 22, y + 11], 200, 340, fill=rgb(pal["light"]))
    d.line([(16, y + 2), (16, y + 11)], fill=rgb(pal["dark"]))
    # horn
    if direction != "up":
        poly(d, [(16, y), (14, y - 4), (18, y - 4)], pal["light"])
    # eyes
    ex = {"left": -2, "right": 2}.get(direction, 0)
    if direction != "up":
        d.point((12 + ex, y + 4), fill=rgb(pal["eye"]))
        d.point((20 + ex, y + 4), fill=rgb(pal["eye"]))
    else:
        d.rectangle([11, y + 3, 21, y + 5], fill=rgb(pal["dark"]))


def wisp(img, pal, direction, frame, bob):
    d = ImageDraw.Draw(img)
    y = 15 + bob
    # trailing sparks
    for i, sx in enumerate((-9, -5, 0, 5, 9)):
        sy = y + 10 + (i % 2) * 3 + int(math.sin(frame + i) * 2)
        d.rectangle([16 + sx, sy, 17 + sx, sy + 1], fill=rgb(pal["dark"]))
    # aura
    d.ellipse([7, y - 1, 25, y + 15], outline=rgb(pal["dark"]))
    d.ellipse([8, y, 24, y + 14], fill=rgb(pal["body"]))
    d.ellipse([10, y + 1, 20, y + 8], fill=rgb(pal["light"]))
    # flame tuft
    poly(d, [(16, y - 7), (13, y), (16, y + 2), (19, y)], pal["light"])
    # eyes
    ex = {"left": -2, "right": 2}.get(direction, 0)
    if direction != "up":
        d.rectangle([13 + ex, y + 5, 14 + ex, y + 7], fill=rgb(pal["glint"]))
        d.rectangle([18 + ex, y + 5, 19 + ex, y + 7], fill=rgb(pal["glint"]))
    else:
        d.rectangle([14, y + 5, 18, y + 6], fill=rgb(pal["glint"]))


def imp(img, pal, direction, frame, bob):
    d = ImageDraw.Draw(img)
    y = 18 + bob
    # little wings
    flap = (frame % 4) in (2, 3)
    wy = y + 3 - (4 if flap else 0)
    poly(d, [(14, y + 2), (6, wy), (8, wy + 6), (13, y + 7)], pal["dark"])
    poly(d, [(18, y + 2), (26, wy), (24, wy + 6), (19, y + 7)], pal["dark"])
    # body
    d.ellipse([11, y, 21, y + 12], fill=rgb(pal["body"]))
    d.ellipse([13, y + 1, 19, y + 7], fill=rgb(pal["light"]))
    # horns
    poly(d, [(12, y + 1), (9, y - 5), (14, y - 1)], pal["dark"])
    poly(d, [(20, y + 1), (23, y - 5), (18, y - 1)], pal["dark"])
    # tail
    d.line([(16, y + 11), (19, y + 15), (16, y + 17)], fill=rgb(pal["dark"]))
    poly(d, [(16, y + 17), (18, y + 15), (14, y + 16)], pal["body"])
    # feet
    d.rectangle([12, y + 11, 15, y + 14], fill=rgb(pal["dark"]))
    d.rectangle([17, y + 11, 20, y + 14], fill=rgb(pal["dark"]))
    # eyes
    ex = {"left": -2, "right": 2}.get(direction, 0)
    if direction != "up":
        d.rectangle([12 + ex, y + 4, 14 + ex, y + 6], fill=rgb(pal["eye"]))
        d.rectangle([18 + ex, y + 4, 20 + ex, y + 6], fill=rgb(pal["eye"]))
        d.point((13 + ex, y + 5), fill=rgb(pal["glint"]))
        d.point((19 + ex, y + 5), fill=rgb(pal["glint"]))
    else:
        d.rectangle([12, y + 3, 20, y + 5], fill=rgb(pal["dark"]))


def golem(img, pal, direction, frame, bob):
    d = ImageDraw.Draw(img)
    y = 15 + bob
    step = 1 if frame % 4 in (2, 3) else 0
    # legs
    d.rectangle([10, y + 16, 14, y + 22 - step], fill=rgb(pal["dark"]))
    d.rectangle([18, y + 16, 22, y + 22 - (1 - step)], fill=rgb(pal["dark"]))
    # arms
    d.rectangle([5, y + 8 + step, 9, y + 19], fill=rgb(pal["body"]))
    d.rectangle([23, y + 8 - step, 27, y + 19], fill=rgb(pal["body"]))
    # torso
    d.rectangle([9, y + 4, 23, y + 18], fill=rgb(pal["dark"]))
    d.rectangle([10, y + 5, 22, y + 16], fill=rgb(pal["body"]))
    d.rectangle([12, y + 7, 20, y + 11], fill=rgb(pal["light"]))
    # head
    d.rectangle([11, y - 4, 21, y + 5], fill=rgb(pal["dark"]))
    d.rectangle([12, y - 3, 20, y + 4], fill=rgb(pal["body"]))
    # cracks
    d.line([(14, y + 12), (17, y + 14), (15, y + 17)], fill=rgb(pal["dark"]))
    # eyes
    ex = {"left": -1, "right": 1}.get(direction, 0)
    if direction != "up":
        d.rectangle([13 + ex, y - 1, 15 + ex, y + 1], fill=rgb(pal["eye"]))
        d.rectangle([17 + ex, y - 1, 19 + ex, y + 1], fill=rgb(pal["eye"]))
    else:
        d.rectangle([14, y - 2, 18, y], fill=rgb(pal["dark"]))
    # glowing rune on chest
    d.point((16, y + 12), fill=rgb(pal["eye"]))
    d.point((15, y + 13), fill=rgb(pal["eye"]))
    d.point((17, y + 13), fill=rgb(pal["eye"]))


DRAW = {
    "slime": slime,
    "bat": bat,
    "crab": crab,
    "scarab": scarab,
    "wisp": wisp,
    "imp": imp,
    "golem": golem,
}


def make_frame(kind, direction, frame):
    c = PALETTES[kind]
    bob = 0
    if frame in (2, 4):
        bob = -1
    elif frame in (3, 5):
        bob = -2
    fig = Image.new("RGBA", (FW, FH), (0, 0, 0, 0))
    DRAW[kind](fig, c, direction, frame, bob)
    fig = outline(fig, "#241b2f", 1)
    base = Image.new("RGBA", (FW, FH), (0, 0, 0, 0))
    d = ImageDraw.Draw(base)
    shadow(d, bob)
    return Image.alpha_composite(base, fig)


def monster_sheet(kind):
    rows = ["down", "left", "right", "up"]
    sheet = Image.new("RGBA", (FW * 6, FH * 4), (0, 0, 0, 0))
    for r, direction in enumerate(rows):
        for f in range(6):
            sheet.alpha_composite(make_frame(kind, direction, f), (f * FW, r * FH))
    sheet.save(out("characters", f"monster-{kind}.png"), optimize=True)
    print(f"  monster-{kind}.png")


def generate():
    for kind in DRAW:
        monster_sheet(kind)


if __name__ == "__main__":
    generate()
