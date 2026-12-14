"""Draws the printed jar labels with the site's own fonts."""
from pathlib import Path

from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

from catalog import JARS, NET

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
CACHE = HERE / "cache"

# the paper wraps 250 degrees of a jar; this matches props.label(z0=0.5, z1=1.4)
W, H = 2048, 536

FONTS = {
    "display": "node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2",
    "sans": "node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2",
    "serif": "node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2",
}


def font(role, size, weight=None):
    out = CACHE / f"{role}.ttf"
    if not out.exists():
        CACHE.mkdir(exist_ok=True)
        f = TTFont(ROOT / FONTS[role])
        f.flavor = None
        f.save(out)
    face = ImageFont.truetype(str(out), size)
    if weight:
        face.set_variation_by_axes([weight])
    return face


def label(slug):
    name, local, band, _, _ = JARS[slug]
    path = CACHE / f"label-{slug}.png"
    img = Image.new("RGB", (W, H), "#f2ece0")
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 74], fill=band)
    d.rectangle([0, H - 26, W, H], fill=band)
    cx = W / 2
    d.text((cx, 38), "Organic Spices", font=font("display", 44, 700), fill="#f7f1e4", anchor="mm")

    size = 122
    while font("display", size, 700).getlength(name) > W * 0.37 and size > 60:
        size -= 2
    words = name.split()
    if size < 96 and len(words) > 1:  # long names read better on two lines
        cut = len(words) // 2 if len(words) > 2 else 1
        lines = [" ".join(words[:cut]), " ".join(words[cut:])]
        size = 104
        while max(font("display", size, 700).getlength(t) for t in lines) > W * 0.36:
            size -= 2
        for k, t in enumerate(lines):
            d.text((cx, 158 + k * size * 0.98), t, font=font("display", size, 700), fill="#1d140e", anchor="mm")
        local_y = 158 + size * 0.98 + size * 0.95
    else:
        d.text((cx, 212), name, font=font("display", size, 700), fill="#1d140e", anchor="mm")
        local_y = 330
    if local != name:
        d.text((cx, local_y), local, font=font("serif", 74), fill=band, anchor="mm")
    d.text((cx, H - 66), f"Net weight {NET.get(slug, '100 g')}", font=font("sans", 34, 500), fill="#5b4c40", anchor="mm")
    img.save(path)
    return path


if __name__ == "__main__":
    for s in JARS:
        label(s)
    sheet = Image.new("RGB", (W, H * 3 + 20), "#333")
    for k, s in enumerate(["green-cardamom", "whole-red-chilli", "garam-masala"]):
        sheet.paste(Image.open(CACHE / f"label-{s}.png"), (0, k * (H + 10)))
    sheet.resize((W // 2, (H * 3 + 20) // 2)).save("/tmp/bt/labels.jpg")
