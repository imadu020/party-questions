#!/usr/bin/env python3
"""Generate Party Questions Hub's og.png + favicon/icon PNGs (PIL).
Run once; outputs are committed. Colour #E91E63 on pure white."""
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ACCENT = (233, 30, 99)       # #E91E63
DARK = (194, 24, 91)         # #C2185B
INK = (43, 18, 32)
WHITE = (255, 255, 255)

FONT_CANDIDATES = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
]
FONT = next((f for f in FONT_CANDIDATES if os.path.exists(f)), None)


def font(size):
    return ImageFont.truetype(FONT, size) if FONT else ImageFont.load_default()


def make_og():
    img = Image.new("RGB", (1200, 630), WHITE)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, 1200, 26], fill=ACCENT)
    d.rectangle([0, 604, 1200, 630], fill=ACCENT)
    # logo block — the real speech-bubble mark (assets/img/logo.svg, rendered to icon-512.png)
    mark = Image.open(os.path.join(ROOT, "icon-512.png")).convert("RGBA")
    mark.thumbnail((120, 120))
    img.paste(mark, (70, 70), mark)
    d.text((215, 105), "Party Questions Hub", font=font(64), fill=INK)
    d.text((218, 168), "Clean question games for kids, families & work", font=font(33), fill=DARK)
    d.text((70, 268), "Would You Rather? Truth or Dare?", font=font(52), fill=INK)
    stats = [("700", "clean cards"), ("11", "labelled decks"), ("0", "adult content")]
    x = 70
    for big, small in stats:
        d.rounded_rectangle([x, 380, x + 330, 520], radius=18, fill=ACCENT)
        d.text((x + 26, 408), big, font=font(54), fill=WHITE)
        d.text((x + 26, 472), small, font=font(29), fill=WHITE)
        x += 360
    d.text((70, 552), "Every deck age-labelled · checked clean · printable",
           font=font(28), fill=(122, 90, 106))
    img.save(os.path.join(ROOT, "assets", "og.png"))
    print("og.png written")


def make_icon(size, path):
    img = Image.new("RGB", (size, size), ACCENT)
    d = ImageDraw.Draw(img)
    f = font(int(size * 0.62))
    d.text((size / 2, size / 2 + size * 0.02), "?", font=f, fill=WHITE, anchor="mm")
    img.save(os.path.join(ROOT, path))
    print(path, "written")


if __name__ == "__main__":
    # Icons are NOT made here any more: they are rendered from the drawn
    # speech-bubble mark in assets/img/logo.svg via the fleet tool
    #   python3 ~/workspace/product-hunt-launch/logo-programme/render_icons.py assets/img/logo.svg .
    # (favicon-16/32/48.png, apple-touch-icon.png, icon-192/512.png, favicon.ico;
    #  assets/img/favicon.svg is a copy of logo.svg.) This script only makes og.png,
    #  which pastes icon-512.png, so run the icon render first.
    make_og()
