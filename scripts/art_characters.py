#!/usr/bin/env python3
"""Original character sprite sheets. 32x40 frames, 4 directions, walk cycle."""
import math
import random
from PIL import Image, ImageDraw, ImageFilter
from art_common import (out, rgb, mix, shade, rect, poly, line, outline, px)

FW, FH = 32, 40

HERO = dict(
    skin="#f0bd93", skin_d="#ce9269", hair="#6b4130", hair_l="#a56445",
    cloak="#2f8f83", cloak_d="#1e5d5d", cloak_l="#53b8a5",
    tunic="#f4e3bd", scarf="#e8734a", pants="#3b4668", boot="#5a3a2e",
    eye="#2a2138", bag="#a86d3c",
)


def blob(d, x, y, w, h, c):
    rect(d, x, y, w, h, c)


def draw_hero_frame(direction, leg, bob, arm=None, action=None):
    img = Image.new("RGBA", (FW, FH), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    C = HERO
    cx = 16
    damp = 0.55
    # shadow
    d.ellipse([cx - 8, 35, cx + 8, 39], fill=(30, 24, 40, 70))
    oy = bob
    # legs
    if action == "victory":
        rect(d, cx - 6, 29 + oy, 4, 7, C["pants"])
        rect(d, cx + 2, 29 + oy, 4, 7, C["pants"])
        rect(d, cx - 7, 34 + oy, 5, 3, C["boot"])
        rect(d, cx + 2, 34 + oy, 5, 3, C["boot"])
        arm = "up"
    else:
        l1 = max(-2, min(2, leg))
        rect(d, cx - 6, 28 + oy, 4, 7, C["pants"])
        rect(d, cx + 2, 28 + oy, 4, 7, C["pants"])
        rect(d, cx - 7 + l1, 34 + oy, 5, 3, C["boot"])
        rect(d, cx + 2 - l1, 34 + oy, 5, 3, C["boot"])
        if leg != 0:
            rect(d, cx - 7 + l1, 36 + oy, 5, 1, shade(C["boot"], -20))
            rect(d, cx + 2 - l1, 36 + oy, 5, 1, shade(C["boot"], -20))
    # satchel strap / bag on right hip
    if direction in ("down", "right", "left"):
        rect(d, cx + 1, 26 + oy, 6, 5, C["bag"])
        rect(d, cx + 2, 26 + oy, 4, 1, shade(C["bag"], 26))
        rect(d, cx + 8, 27 + oy, 1, 2, "#6f4526")
    # cloak / body
    poly(d, [(cx - 7, 19 + oy), (cx + 7, 19 + oy), (cx + 6, 30 + oy), (cx - 6, 30 + oy)], C["cloak"])
    rect(d, cx - 5, 19 + oy, 10, 10, C["tunic"])
    # cloak edges
    poly(d, [(cx - 7, 19 + oy), (cx - 5, 19 + oy), (cx - 5, 30 + oy), (cx - 7, 30 + oy)], C["cloak_d"])
    poly(d, [(cx + 5, 19 + oy), (cx + 7, 19 + oy), (cx + 7, 30 + oy), (cx + 5, 30 + oy)], C["cloak"])
    # belt / scarf
    rect(d, cx - 5, 24 + oy, 10, 2, C["scarf"])
    rect(d, cx - 5, 24 + oy, 10, 1, shade(C["scarf"], 24))
    rect(d, cx + 4, 25 + oy, 2, 4, shade(C["scarf"], -16))
    # arms
    def arm_rect(x, y, lit=True):
        rect(d, x, y, 3, 7, C["cloak"])
        rect(d, x, y + 5, 3, 2, C["skin"])
        if lit:
            rect(d, x, y, 1, 6, C["cloak_l"])
    if action == "interact":
        arm_rect(cx - 10, 20 + oy)
        arm_rect(cx + 7, 17 + oy)
        rect(d, cx + 9, 15 + oy, 3, 3, "#ffe08a")
    elif arm == "up":
        arm_rect(cx - 10, 14 + oy)
        arm_rect(cx + 7, 14 + oy)
    elif arm == "swing":
        arm_rect(cx - 10, 19 + oy)
        arm_rect(cx + 8, 21 + oy)
    else:
        arm_rect(cx - 9, 20 + oy)
        arm_rect(cx + 6, 20 + oy)
    # head
    hx0 = cx - 6
    hy = 7 + oy
    d.ellipse([hx0, hy, hx0 + 11, hy + 11], fill=rgb(C["skin"]))
    d.ellipse([hx0, hy + 3, hx0 + 11, hy + 11], fill=rgb(C["skin"]))
    # hair / hood
    if direction == "up":
        d.ellipse([hx0 - 1, hy - 2, hx0 + 12, hy + 8], fill=rgb(C["hair"]))
        poly(d, [(hx0 - 1, hy + 3), (hx0 + 12, hy + 3), (hx0 + 10, hy + 10), (hx0 + 2, hy + 10)], C["hair"])
        rect(d, hx0 + 1, hy + 2, 8, 1, C["hair_l"])
    else:
        d.ellipse([hx0 - 1, hy - 3, hx0 + 12, hy + 6], fill=rgb(C["hair"]))
        rect(d, hx0 - 1, hy + 2, 2, 5, C["hair"])
        rect(d, hx0 + 10, hy + 2, 2, 5, C["hair"])
        rect(d, hx0 + 2, hy + 1, 6, 1, C["hair_l"])
        poly(d, [(hx0 + 2, hy + 3), (hx0 + 5, hy + 3), (hx0 + 4, hy + 4)], C["hair"] )
        # hood rim behind head
        poly(d, [(hx0 - 2, hy + 4), (hx0, hy - 1), (hx0 + 5, hy - 2), (hx0 + 11, hy), (hx0 + 13, hy + 9),
                 (hx0 + 10, hy + 8), (hx0 + 9, hy + 1), (hx0 + 1, hy + 1), (hx0 + 1, hy + 8)],
             C["cloak_d"])
    # face
    if direction == "down":
        rect(d, cx - 3, hy + 5, 2, 2, C["eye"])
        rect(d, cx + 2, hy + 5, 2, 2, C["eye"])
        px(d, cx - 3, hy + 5, "#7de0d0")
        px(d, cx + 2, hy + 5, "#7de0d0")
        px(d, cx - 3, hy + 4, shade(C["hair"], -10))
        px(d, cx + 3, hy + 4, shade(C["hair"], -10))
        rect(d, cx - 1, hy + 8, 3, 1, shade(C["skin"], -55))
        px(d, cx - 5, hy + 7, "#e79a82")
        px(d, cx + 5, hy + 7, "#e79a82")
    elif direction == "left":
        rect(d, cx - 5, hy + 5, 2, 2, C["eye"])
        px(d, cx - 5, hy + 5, "#7de0d0")
        px(d, cx - 5, hy + 4, shade(C["hair"], -10))
        rect(d, cx - 6, hy + 8, 2, 1, shade(C["skin"], -55))
        px(d, cx + 2, hy + 7, "#e79a82")
    elif direction == "right":
        rect(d, cx + 3, hy + 5, 2, 2, C["eye"])
        px(d, cx + 4, hy + 5, "#7de0d0")
        px(d, cx + 4, hy + 4, shade(C["hair"], -10))
        rect(d, cx + 4, hy + 8, 2, 1, shade(C["skin"], -55))
        px(d, cx - 2, hy + 7, "#e79a82")
    # tiny sparkle in victory
    if action == "victory":
        for (sx, sy) in [(-10, 2), (10, 6), (-8, 14)]:
            px(d, cx + sx, 12 + sy, "#ffe08a")
            px(d, cx + sx + 1, 12 + sy, "#fff6cf")
            px(d, cx + sx, 13 + sy, "#fff6cf")
    return outline(img, "#241a2e", 1)


def hero_sheet():
    dirs = ["down", "left", "right", "up"]
    frames = 6  # idle x2, walk x4
    sheet = Image.new("RGBA", (FW * frames, FH * len(dirs)), (0, 0, 0, 0))
    for r, dr in enumerate(dirs):
        for c in range(frames):
            if c < 2:
                leg, bob = 0, -1 if c == 1 else 0
            else:
                leg = [-2, 0, 2, 0][c - 2]
                bob = -1 if c in (4, 6) else 0
            fr = draw_hero_frame(dr, leg, bob)
            sheet.alpha_composite(fr, (c * FW, r * FH))
    sheet.save(out("characters", "hero-sheet.png"))
    actions = Image.new("RGBA", (FW * 4, FH), (0, 0, 0, 0))
    for i, act in enumerate(["interact", "interact", "victory", "victory"]):
        bob = -1 if i % 2 else 0
        actions.alpha_composite(draw_hero_frame("down", 0, bob, action=act), (i * FW, 0))
    actions.save(out("characters", "hero-actions.png"))


# ------------------------------------------------------------------ NPCs
def person(palette, hat=None, beard=None, extra=None, frames=2, hat_color=None,
           hair_style="short", glasses=False):
    """Draw a 32x40 NPC in 'down' pose, with a gentle idle bob."""
    sheet = Image.new("RGBA", (FW * frames, FH), (0, 0, 0, 0))
    for f in range(frames):
        oy = -1 if f == 1 else 0
        img = Image.new("RGBA", (FW, FH), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        cx = 16
        C = palette
        d.ellipse([cx - 8, 35, cx + 8, 39], fill=(30, 24, 40, 70))
        rect(d, cx - 6, 29 + oy, 4, 7, C.get("pants", "#3b4668"))
        rect(d, cx + 2, 29 + oy, 4, 7, C.get("pants", "#3b4668"))
        rect(d, cx - 7, 35 + oy, 5, 2, C.get("boot", "#4c3530"))
        rect(d, cx + 2, 35 + oy, 5, 2, C.get("boot", "#4c3530"))
        # robe / torso
        poly(d, [(cx - 7, 19 + oy), (cx + 7, 19 + oy), (cx + 6, 30 + oy), (cx - 6, 30 + oy)], C["robe"])
        rect(d, cx - 5, 19 + oy, 10, 9, C.get("tunic", shade(C["robe"], 30)))
        poly(d, [(cx - 7, 19 + oy), (cx - 5, 19 + oy), (cx - 5, 30 + oy), (cx - 7, 30 + oy)],
             shade(C["robe"], -22))
        rect(d, cx - 5, 25 + oy, 10, 2, C.get("belt", "#6b4a34"))
        rect(d, cx - 1, 25 + oy, 2, 2, C.get("buckle", "#ffd36b"))
        # arms
        rect(d, cx - 9, 20 + oy, 3, 7, C["robe"])
        rect(d, cx + 6, 20 + oy, 3, 7, shade(C["robe"], -12))
        rect(d, cx - 9, 26 + oy, 3, 2, C.get("skin", "#f0bd93"))
        rect(d, cx + 6, 26 + oy, 3, 2, C.get("skin", "#f0bd93"))
        # head
        hx = cx - 6
        hy = 7 + oy
        d.ellipse([hx, hy, hx + 11, hy + 11], fill=rgb(C.get("skin", "#f0bd93")))
        # hair
        if hair_style == "long":
            rect(d, hx - 2, hy + 2, 3, 12, C.get("hair", "#6b4130"))
            rect(d, hx + 9, hy + 2, 3, 12, C.get("hair", "#6b4130"))
        d.ellipse([hx - 1, hy - 3, hx + 12, hy + 6], fill=rgb(C.get("hair", "#6b4130")))
        rect(d, hx + 1, hy + 2, 8, 1, shade(C.get("hair", "#6b4130"), 28))
        rect(d, hx - 1, hy + 2, 2, 5, C.get("hair", "#6b4130"))
        rect(d, hx + 10, hy + 2, 2, 5, C.get("hair", "#6b4130"))
        # eyes
        rect(d, cx - 3, hy + 5, 2, 2, C.get("eye", "#2a2138"))
        rect(d, cx + 2, hy + 5, 2, 2, C.get("eye", "#2a2138"))
        px(d, cx - 2, hy + 5, "#ffffff")
        px(d, cx + 3, hy + 5, "#ffffff")
        rect(d, cx - 1, hy + 8, 3, 1, shade(C.get("skin", "#f0bd93"), -45))
        if glasses:
            d.rectangle([cx - 5, hy + 4, cx - 1, hy + 7], outline=rgb("#f6d365"))
            d.rectangle([cx + 1, hy + 4, cx + 5, hy + 7], outline=rgb("#f6d365"))
            px(d, cx, hy + 5, "#f6d365")
        if beard:
            poly(d, [(hx, hy + 7), (hx + 11, hy + 7), (hx + 9, hy + 13), (hx + 5, hy + 15), (hx + 2, hy + 12)],
                 beard)
            rect(d, cx - 2, hy + 8, 4, 1, shade(beard, -14))
        # hat
        hc = hat_color or C.get("hat", "#7a4fa0")
        if hat == "wizard":
            poly(d, [(cx - 10, hy + 1), (cx + 10, hy + 1), (cx + 7, hy - 1), (cx + 2, hy - 12), (cx - 1, hy - 2),
                     (cx - 7, hy - 1)], hc)
            rect(d, cx - 11, hy, 22, 3, shade(hc, -18))
            poly(d, [(cx - 10, hy + 1), (cx + 10, hy + 1), (cx, hy - 2)], shade(hc, 16))
            px(d, cx + 1, hy - 8, "#ffe08a")
            px(d, cx - 3, hy - 4, "#ffe08a")
        elif hat == "cap":
            d.ellipse([cx - 7, hy - 5, cx + 7, hy + 4], fill=rgb(hc))
            rect(d, cx - 8, hy + 2, 17, 2, shade(hc, -20))
            rect(d, cx + 1, hy - 4, 4, 2, shade(hc, 30))
        elif hat == "turban":
            d.ellipse([cx - 8, hy - 6, cx + 8, hy + 5], fill=rgb(hc))
            rect(d, cx - 8, hy + 1, 16, 3, shade(hc, -18))
            poly(d, [(cx, hy - 7), (cx + 4, hy - 4), (cx + 1, hy - 2)], shade(hc, 26))
            px(d, cx, hy - 5, "#ffd36b")
        elif hat == "helmet":
            d.ellipse([cx - 7, hy - 5, cx + 7, hy + 5], fill=rgb(hc))
            rect(d, cx - 7, hy + 2, 14, 2, shade(hc, -26))
            rect(d, cx - 1, hy - 6, 3, 2, "#e8604c")
        elif hat == "hardhat":
            d.ellipse([cx - 7, hy - 5, cx + 7, hy + 3], fill=rgb(hc))
            rect(d, cx - 9, hy + 1, 18, 2, shade(hc, -16))
        elif hat == "hood":
            d.ellipse([cx - 8, hy - 5, cx + 8, hy + 8], fill=rgb(hc))
            poly(d, [(cx - 8, hy + 2), (cx - 6, hy + 12), (cx - 3, hy + 8), (cx - 3, hy + 2)], shade(hc, -20))
            poly(d, [(cx + 8, hy + 2), (cx + 6, hy + 12), (cx + 3, hy + 8), (cx + 3, hy + 2)], shade(hc, -20))
        elif hat == "crown":
            poly(d, [(cx - 6, hy - 1), (cx - 6, hy - 7), (cx - 3, hy - 4), (cx, hy - 9), (cx + 3, hy - 4),
                     (cx + 6, hy - 7), (cx + 6, hy - 1)], hc)
        # extras
        if extra == "map":
            rect(d, cx + 7, 21 + oy, 6, 7, "#f0dfb8")
            rect(d, cx + 8, 23 + oy, 4, 1, "#b4553f")
            rect(d, cx + 8, 25 + oy, 3, 1, "#3f7d5a")
        elif extra == "staff":
            rect(d, cx + 8, 6 + oy, 2, 28, "#8a5e3b")
            d.ellipse([cx + 6, 2 + oy, cx + 12, 8 + oy], fill=rgb("#67e8d5"))
            d.ellipse([cx + 8, 4 + oy, cx + 10, 6 + oy], fill=rgb("#d7fff9"))
        elif extra == "hammer":
            rect(d, cx + 8, 16 + oy, 2, 15, "#8a5e3b")
            rect(d, cx + 5, 13 + oy, 8, 4, "#9aa3b0")
        elif extra == "orb":
            d.ellipse([cx + 6, 12 + oy, cx + 12, 18 + oy], fill=rgb("#ff7a5c"))
            d.ellipse([cx + 8, 14 + oy, cx + 10, 16 + oy], fill=rgb("#ffd36b"))
        elif extra == "scroll":
            rect(d, cx - 13, 22 + oy, 5, 6, "#f0dfb8")
            rect(d, cx - 12, 23 + oy, 3, 1, "#7a4c33")
        if C.get("glow"):
            px(d, cx - 4, hy + 5, C["glow"])
            px(d, cx + 3, hy + 5, C["glow"])
        sheet.alpha_composite(outline(img, "#241a2e", 1), (f * FW, 0))
    return sheet


NPCS = {
    "professor": dict(palette=dict(robe="#6b4f9e", tunic="#9a7ac9", hair="#e8e1d5", skin="#e8b98f",
                                   pants="#4a3a68", boot="#3d2f52", hat="#57408a", belt="#c9a24a",
                                   eye="#3a2f4d"), hat="wizard", beard="#ece5d8", extra="scroll", glasses=True),
    "guide": dict(palette=dict(robe="#4b8a55", tunic="#7fbc6a", hair="#8a5538", skin="#f0bd93",
                               pants="#3d5c46", boot="#4c3530", hat="#3f7d4a", belt="#8a5e3b"),
                  hat="cap", extra="map", hair_style="short"),
    "merchant": dict(palette=dict(robe="#c9773e", tunic="#f0b55e", hair="#4b3030", skin="#d99a6a",
                                  pants="#6b4a34", boot="#4c3530", hat="#2f8f83", belt="#8a5e3b",
                                  buckle="#ffd36b"), hat="turban"),
    "guardian": dict(palette=dict(robe="#7d8494", tunic="#a9b2c0", hair="#3f3a4d", skin="#cf9a70",
                                  pants="#4a4f60", boot="#38323f", hat="#596175", belt="#c9a24a",
                                  eye="#2a2138"), hat="helmet", extra="hammer"),
    "wizard": dict(palette=dict(robe="#3b6fb5", tunic="#5f9bd8", hair="#d8d3cf", skin="#e8b98f",
                                pants="#2f4f80", boot="#2a3550", hat="#2c5da3", belt="#f0c85a",
                                eye="#2a2138"), hat="wizard", beard="#e8e4dc", extra="staff"),
    "engineer": dict(palette=dict(robe="#3f7d8a", tunic="#e6a54a", hair="#5a3a2e", skin="#c9885c",
                                  pants="#3b4668", boot="#4c3530", hat="#f0b23f", belt="#4b5563",
                                  eye="#2a2138"), hat="hardhat"),
    "boss": dict(palette=dict(robe="#3a2b52", tunic="#57406f", hair="#241b2f", skin="#8a7aa8",
                              pants="#241b2f", boot="#1a1226", hat="#2b1f3d", belt="#e8604c",
                              eye="#ff6b57", glow="#ff9b6b"), hat="hood", extra="orb"),
    "villager": dict(palette=dict(robe="#d78a6a", tunic="#f2c7a0", hair="#b4553f", skin="#f2c39a",
                                  pants="#7a5a8a", boot="#5a3a2e", hat="#c9a24a", belt="#8a5e3b",
                                  eye="#3a2f4d"), hair_style="long"),
    "smith": dict(palette=dict(robe="#7a5a3f", tunic="#c9a24a", hair="#3f2d28", skin="#b97a4e",
                               pants="#4b3427", boot="#3d2a20", hat="#8a5e3b", belt="#3d2a20"),
                  extra="hammer"),
}


def npc_sheets():
    for name, spec in NPCS.items():
        sheet = person(**spec)
        sheet.save(out("characters", f"npc-{name}.png"))


if __name__ == "__main__":
    hero_sheet()
    npc_sheets()
    print("characters generated")
