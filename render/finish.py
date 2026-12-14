"""Turns the renders in render/out/ into the WebP files the site serves. Safe to run at any time; it converts what is new.
Pass --all to convert everything again."""
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
OUT = HERE / "out"
PUBLIC = HERE.parent / "public"
_masks = {}


def ramp(length, near, far):
    """0 at either end of a line, easing up to 255 over the given share of its length."""
    out = []
    for i in range(length):
        k = min(1.0, i / max(1, length * near), (length - 1 - i) / max(1, length * far))
        out.append(int(255 * k * k * (3 - 2 * k)))
    return bytes(out)


def feather(img):
    """The soft shadow must fade out before the picture ends, or its edge shows as a box on the page. Solid parts stay."""
    w, h = img.size
    if (w, h) not in _masks:
        across = Image.frombytes("L", (w, 1), ramp(w, 0.16, 0.16)).resize((w, h))
        down = Image.frombytes("L", (1, h), ramp(h, 0.08, 0.11)).resize((w, h))
        _masks[(w, h)] = ImageChops.multiply(across, down)
    alpha = img.getchannel("A")
    solid = alpha.point(lambda v: 255 if v >= 235 else max(0, (v - 150) * 3))
    img.putalpha(Image.composite(alpha, ImageChops.multiply(alpha, _masks[(w, h)]), solid))
    return img


# middle of the box in each table picture, and its radius as a share of the width
UNDER_BOX = {"wide": (0.70, 0.55, 0.211), "tall": (0.50, 0.64, 0.419)}


def lift_under_box(img, layout):
    """No light reaches the stone under the box, so it renders black. The box covers it, except while the page is still
    bringing the box in: lift it to the tone of a soft shadow."""
    w, h = img.size
    cx, cy, r = UNDER_BOX[layout]
    x, y, radius = cx * w, cy * h, r * w + 5
    mask = Image.new("L", img.size, 0)
    ImageDraw.Draw(mask).ellipse([x - radius, y - radius, x + radius, y + radius], fill=255)
    lifted = ImageChops.lighter(img, Image.new("RGB", img.size, (166, 156, 139)))
    return Image.composite(lifted, img, mask.filter(ImageFilter.GaussianBlur(1.5)))


def load(path):
    """The render as it should be served: cut-outs keep their transparency, photographs of the table stay as they are."""
    img = Image.open(path)
    if img.mode == "RGBA" and img.getchannel("A").getextrema()[0] < 250:
        return feather(img)
    return img.convert("RGB")


def save(img, path, quality):
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, "WEBP", quality=quality, method=5)


def stale(src, dst):
    return "--all" in sys.argv or not dst.exists() or dst.stat().st_mtime < src.stat().st_mtime


def still_target(name):
    if name.startswith("cat-"):
        return PUBLIC / "categories" / f"{name[4:]}.webp"
    for prefix, suffix in (("pack-", ""), ("bowl-", "-bowl"), ("macro-", "-close"), ("set-", "")):
        if name.startswith(prefix):
            return PUBLIC / "products" / f"{name[len(prefix):]}{suffix}.webp"
    return None


def main():
    done = 0
    for src in sorted((OUT / "stills").glob("*.png")):
        dst = still_target(src.stem)
        if dst and stale(src, dst):
            save(load(src), dst, 84)
            done += 1
    for folder in sorted(OUT.iterdir()):
        if not folder.is_dir() or folder.name in ("stills", "test", "hero"):
            continue
        for src in sorted(folder.glob("*.png")):
            dst = PUBLIC / "seq" / folder.name / f"{src.stem}.webp"
            if stale(src, dst):
                save(load(src), dst, 80)
                done += 1
    # the home page table: two crops of the stone with its spices, and the box as a layer of its own
    for source, target, quality in (("wide", "table-wide", 80), ("tall", "table-tall", 80), ("box", "masala-box", 86)):
        src, dst = OUT / "hero" / f"{source}.png", PUBLIC / "hero" / f"{target}.webp"
        if src.exists() and stale(src, dst):
            picture = Image.open(src)
            if source in UNDER_BOX:
                picture = lift_under_box(picture.convert("RGB"), source)
            save(picture, dst, quality)
            done += 1
    total = sum(f.stat().st_size for f in PUBLIC.rglob("*.webp"))
    print(f"wrote {done} files; public/ now holds {total / 1e6:.1f} MB of pictures")


if __name__ == "__main__":
    main()
