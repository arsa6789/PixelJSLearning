"""Build square avatar portraits from the original character sheets.

The hero sheet is a 6 x 4 grid of 32 x 40 frames. NPC sheets are two
32 x 40 frames side by side. The picker and profile card want a single
portrait with breathing room, so we crop frame zero, scale it 2x with
nearest-neighbour sampling (keeping the pixels crisp) and centre it on a
transparent 96 x 96 canvas.
"""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
CHARACTERS = ROOT / "public" / "assets" / "characters"
OUT = ROOT / "public" / "assets" / "avatars"

ROLES = [
    "hero",
    "professor",
    "guide",
    "merchant",
    "wizard",
    "guardian",
    "engineer",
    "villager",
    "boss",
    "smith",
]

FRAME = (0, 0, 32, 40)
SCALE = 2
CANVAS = 96


def portrait(role: str) -> Image.Image:
    if role == "hero":
        source = Image.open(CHARACTERS / "hero-sheet.png").convert("RGBA")
    else:
        source = Image.open(CHARACTERS / f"npc-{role}.png").convert("RGBA")

    frame = source.crop(FRAME)
    frame = frame.resize(
        (frame.width * SCALE, frame.height * SCALE), Image.Resampling.NEAREST
    )

    canvas = Image.new("RGBA", (CANVAS, CANVAS), (0, 0, 0, 0))
    canvas.alpha_composite(
        frame,
        ((CANVAS - frame.width) // 2, (CANVAS - frame.height) // 2),
    )
    return canvas


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for role in ROLES:
        image = portrait(role)
        image.save(OUT / f"{role}.png", optimize=True)
        print(f"  avatars/{role}.png")


if __name__ == "__main__":
    main()
