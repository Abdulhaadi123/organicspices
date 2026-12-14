"""The home page's first picture: the masala box on a pale stone table in window light, whole spices around it.

Two layers are rendered from one camera position above the middle of the box:
  table   everything except the box, with the box's shadow on the stone (wide for desktop, tall for phones)
  box     the box and its contents alone, on a clear background
Because the camera looks straight down the box's own axis, the page can turn the box layer and it stays in register.

    python render/scene_table.py [box] [wide] [tall]      (DRAFT=1 renders small, for checking)
"""
import json
import math
import os
import random
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
OUT = HERE / "out" / "hero"

import lib as L  # noqa: E402  (loads bpy, which provides mathutils)
import bpy  # noqa: E402
from bpy_extras.object_utils import world_to_camera_view  # noqa: E402
from mathutils import Euler, Vector  # noqa: E402

import fill  # noqa: E402
import props  # noqa: E402
import scene_box  # noqa: E402

CAMERA_Z = 27.0
RIM = 0.75
BOX_LENS = 215.0
# lens, picture size, where the middle of the box falls in it (from the left, from the top)
FRAMES = {"wide": (100.0, (2400, 1350), (0.70, 0.55)), "tall": (200.0, (1100, 1500), (0.5, 0.64))}
CUPS = ["turmeric-powder", "red-chilli-powder", "cumin-seed", "coriander-powder", "black-pepper", "green-cardamom", "cloves"]


def dressing(frame):
    """Whole spices around the box, placed by where they should appear in the picture."""
    lens, (w, h), (u0, v0) = FRAMES[frame]
    across = CAMERA_Z * 36.0 / lens  # width of the table seen
    down = across * h / w

    def at(u, v):
        return ((u - u0) * across, (v0 - v) * down)

    def put(kind, u, v, turn=None, seed=0, z=0.0, size=1.0):
        rnd = random.Random(seed + len(kind) * 31)
        x, y = at(u, v)
        mesh = L.quill_mesh(seed % 5 + 1, 1.35, 0.11) if kind == "cinnamon" else L.spice(kind, seed)
        angle = rnd.uniform(0, math.tau) if turn is None else math.radians(turn)
        flat = 0.0 if kind in ("anise", "bay") else math.pi / 2
        height = {"pepper": 0.085, "cardamom": 0.09, "clove": 0.06, "anise": 0.055, "cinnamon": 0.12, "chili": 0.09, "bay": 0.04}[kind]
        L.instance(mesh, (x, y, height * size + z), Euler((flat, 0, angle)).to_quaternion(), size)

    def spill(u, v, colours, name, radius, seed):
        """Powder tipped on the stone: a few overlapping low heaps and a drift of grains, so it has no round outline."""
        x, y = at(u, v)
        rnd = random.Random(seed)
        m = L.powder_mat(f"spill_{name}", *colours)
        for k, (dx, dy, r, tall) in enumerate([(0, 0, 1.0, 0.17), (0.75, -0.45, 0.62, 0.08), (-0.55, -0.6, 0.45, 0.05), (1.3, -0.62, 0.3, 0.035)]):
            L.mound(radius * r, tall, m, seed=seed + k, rings=50, around=100, location=(x + dx * radius, y + dy * radius, -0.004 * k), lumps=0.8)
        L.grains(900, m, lambda r: (lambda t: (x + radius * (2.1 * t - 0.4) + r.gauss(0, radius * 0.42), y - radius * 1.0 * t + r.gauss(0, radius * 0.4), 0.006))(rnd.random()), seed=seed, size=0.011)

    turmeric = ("#d4850a", "#eda91c", "#a25c04")
    chilli = ("#96200a", "#bd3512", "#681004")
    if frame == "wide":
        for k, (u, v, a) in enumerate([(0.935, 0.20, 58), (0.968, 0.235, 66), (0.95, 0.30, 40)]):
            put("cinnamon", u, v, a, seed=k, z=0.06 * (k == 2))
        for k, (u, v) in enumerate([(0.945, 0.83), (0.975, 0.915), (0.465, 0.885)]):
            put("anise", u, v, seed=k, size=1.15)
        for k, (u, v, a) in enumerate([(0.972, 0.535, 100), (0.99, 0.60, 74), (0.968, 0.665, 122)]):
            put("chili", u, v, a, seed=k)
        for k, (u, v, a) in enumerate([(0.475, 0.19, 38), (0.452, 0.27, 76)]):
            put("bay", u, v, a, seed=k, z=0.02 * k)
        for k, (u, v) in enumerate([(0.49, 0.93), (0.515, 0.885), (0.448, 0.945), (0.505, 0.965), (0.535, 0.94)]):
            put("cardamom", u, v, seed=k, size=1.1)
        rnd = random.Random(9)
        for k in range(24):
            u, v = rnd.choice([(rnd.gauss(0.905, 0.016), rnd.gauss(0.13, 0.035)), (rnd.gauss(0.452, 0.01), rnd.gauss(0.575, 0.024))])
            put("pepper", u, v, seed=k)
        for k, (u, v) in enumerate([(0.935, 0.42), (0.962, 0.45), (0.925, 0.465), (0.975, 0.40), (0.95, 0.485), (0.44, 0.70), (0.458, 0.735)]):
            put("clove", u, v, seed=k, size=1.1)
        spill(0.448, 0.385, turmeric, "turmeric", 0.27, 3)
        spill(0.935, 0.74, chilli, "chilli", 0.2, 5)
    else:
        for k, (u, v, a) in enumerate([(0.9, 0.36, 52), (0.95, 0.385, 64)]):
            put("cinnamon", u, v, a, seed=k)
        for k, (u, v) in enumerate([(0.09, 0.93), (0.92, 0.915), (0.075, 0.37)]):
            put("anise", u, v, seed=k, size=1.1)
        put("chili", 0.86, 0.975, 15, seed=1)
        put("chili", 0.75, 0.968, -20, seed=2)
        put("bay", 0.17, 0.385, 44, seed=1)
        for k, (u, v) in enumerate([(0.2, 0.95), (0.255, 0.925), (0.29, 0.965), (0.17, 0.985)]):
            put("cardamom", u, v, seed=k, size=1.1)
        rnd = random.Random(4)
        for k in range(14):
            put("pepper", rnd.gauss(0.57, 0.06), rnd.gauss(0.955, 0.012), seed=k)
        spill(0.92, 0.88, turmeric, "turmeric", 0.2, 3)


def scene(frame):
    """Builds table, box, spices and light, and returns (box parts, everything else)."""
    L.reset()
    before = set(bpy.data.objects)
    lid = scene_box.build_box()
    for part in (lid, *lid.children_recursive):
        part.hide_render = True
    box = [o for o in set(bpy.data.objects) - before if o.type == "MESH"]
    L.table()
    dressing(frame)
    L.window_light()
    others = [o for o in set(bpy.data.objects) - before if o.type == "MESH" and o not in box]
    return box, others


def camera(lens, centre=(0.5, 0.5), aspect=1.0):
    cam = L.camera((0, 0, CAMERA_Z), (0, 0, 0), lens=lens)
    cam.rotation_euler = (0, 0, 0)
    cam.data.sensor_fit = "HORIZONTAL"
    cam.data.shift_x = -(centre[0] - 0.5)
    cam.data.shift_y = (centre[1] - 0.5) * aspect
    return cam


def setup(width, height, samples, transparent):
    L.setup_render(width, height, samples=samples, transparent=transparent, exposure=0.28)
    c = bpy.context.scene.cycles
    c.adaptive_threshold, c.max_bounces = 0.035, 5
    if os.environ.get("DRAFT"):
        bpy.context.scene.render.resolution_percentage = 35


def render(name):
    start = time.time()
    folder = HERE / "out" / "test" / "hero" if os.environ.get("DRAFT") else OUT
    folder.mkdir(parents=True, exist_ok=True)
    if name == "box":
        box, others = scene("wide")
        for o in others:
            # the stone still lights the steel from below; the spices would leave reflections that turn with the box
            if o.name == "table":
                o.visible_camera = False
            else:
                o.hide_render = True
        setup(1400, 1400, 56, True)
        cam = camera(BOX_LENS)
        bpy.context.view_layer.update()
        sc = bpy.context.scene

        def on_picture(x, y, z):
            v = world_to_camera_view(sc, cam, Vector((x, y, z)))
            return v.x * 100, (1 - v.y) * 100

        centres = [(0.0, 0.0)] + [(math.cos(math.tau * i / 6 + math.pi / 6) * 1.34, math.sin(math.tau * i / 6 + math.pi / 6) * 1.34) for i in range(6)]
        cups = []
        for slug, (x, y) in zip(CUPS, centres):
            left, top = on_picture(x, y, 0.7)
            edge, _ = on_picture(x + 0.63, y, 0.7)
            cups.append({"slug": slug, "left": round(left, 2), "top": round(top, 2), "size": round((edge - left) * 2, 2)})
        layout = {name: {"aspect": [w, h], "centre": list(c), "boxWidth": round(lens / BOX_LENS * 100, 3)} for name, (lens, (w, h), c) in FRAMES.items()}
        (HERE.parent / "src" / "data" / "hero-box.json").write_text(json.dumps({"layout": layout, "cups": cups}, indent=2) + "\n")
    else:
        box, others = scene(name)
        for o in box:
            o.visible_camera = False  # the box layer covers it; here it only casts its shadow
        lens, (w, h), centre = FRAMES[name]
        setup(w, h, 40, False)
        camera(lens, centre, h / w)
    L.render(folder / f"{name}.png")
    print(f"[hero] {name} in {time.time() - start:.1f}s", flush=True)


if __name__ == "__main__":
    for n in sys.argv[1:] or ["box", "wide", "tall"]:
        render(n)
