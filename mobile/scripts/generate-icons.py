#!/usr/bin/env python3
"""Generate Krishi Mitra icon / adaptive icon / splash PNGs with PIL.

Why a script? The repo's snapshot push is UTF-8 text only, so PNG binaries
cannot be committed from the assistant side. CI runs this before
`expo prebuild`; locally you can run it too:  python3 scripts/generate-icons.py
Design: earthy-green rounded square, cream sprout (stem + two leaves),
brown soil arc. No fonts needed, so it works on any runner.
"""
import math
import os

from PIL import Image, ImageDraw

GREEN = (107, 142, 35, 255)       # #6B8E23
DARK = (63, 98, 18, 255)          # #3F6212
CREAM = (245, 240, 225, 255)      # #F5F0E1
LEAF = (220, 232, 196, 255)
BROWN = (109, 76, 47, 255)
OUT = os.path.join(os.path.dirname(__file__), "..", "assets")


def leaf(draw, cx, cy, length, width, angle_deg, fill):
    """A pointed leaf: two quadratic-ish arcs approximated with points."""
    a = math.radians(angle_deg)
    ux, uy = math.cos(a), math.sin(a)          # along leaf
    px, py = -uy, ux                            # across leaf
    pts = []
    for i in range(41):                         # upper edge, base -> tip
        t = i / 40
        w = width * math.sin(math.pi * t) ** 0.8
        pts.append((cx + ux * length * t + px * w, cy + uy * length * t + py * w))
    for i in range(40, -1, -1):                 # lower edge, tip -> base
        t = i / 40
        w = width * 0.72 * math.sin(math.pi * t) ** 0.8
        pts.append((cx + ux * length * t - px * w, cy + uy * length * t - py * w))
    draw.polygon(pts, fill=fill)
    # centre vein
    draw.line([(cx, cy), (cx + ux * length * 0.94, cy + uy * length * 0.94)],
              fill=(107, 142, 35, 160), width=max(3, int(length * 0.018)))


def sprout(img, cx, cy, scale, stem=CREAM):
    d = ImageDraw.Draw(img, "RGBA")
    s = scale
    # stem (slight curve)
    pts = [(cx + 0.05 * s * math.sin(t * 1.6), cy + 0.34 * s - 0.52 * s * t)
           for t in [i / 30 for i in range(31)]]
    d.line(pts, fill=stem, width=max(6, int(0.045 * s)), joint="curve")
    # soil mound
    d.pieslice([cx - 0.34 * s, cy + 0.10 * s, cx + 0.34 * s, cy + 0.62 * s],
               180, 360, fill=BROWN)
    top_x, top_y = pts[-1]
    leaf(d, top_x, top_y + 0.04 * s, 0.42 * s, 0.15 * s, -128, LEAF)   # left
    leaf(d, top_x, top_y + 0.02 * s, 0.46 * s, 0.16 * s, -38, CREAM)   # right


def icon(size=1024, rounded=True, bg=GREEN, scale=0.86):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if bg:
        if rounded:
            d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 0.22), fill=bg)
            # soft darker base band for depth
            band = Image.new("RGBA", (size, size), (0, 0, 0, 0))
            ImageDraw.Draw(band).rectangle([0, int(size * 0.78), size, size], fill=DARK[:3] + (90,))
            mask = Image.new("L", (size, size), 0)
            ImageDraw.Draw(mask).rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 0.22), fill=255)
            img.paste(Image.alpha_composite(img, band), (0, 0), mask)
        else:
            d.rectangle([0, 0, size, size], fill=bg)
    sprout(img, size / 2, size * 0.52, size * scale)
    return img


def main():
    os.makedirs(OUT, exist_ok=True)
    icon().save(os.path.join(OUT, "icon.png"))
    # Adaptive icon: transparent foreground, art inside the safe zone.
    fg = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    sprout(fg, 512, 530, 1024 * 0.62)
    fg.save(os.path.join(OUT, "adaptive-icon.png"))
    # Splash badge (expo-splash-screen centres it on the beige background).
    icon().save(os.path.join(OUT, "splash.png"))
    print("Wrote icon.png, adaptive-icon.png, splash.png to", os.path.normpath(OUT))


if __name__ == "__main__":
    main()
