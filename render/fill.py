"""Heaps of whole or ground spice inside a bowl or cup."""
import math
import random

from mathutils import Euler

import lib as L

# kind: (spacing between pieces, whether it lies flat)
PIECE = {
    "pepper": (0.15, False), "coriander": (0.145, False), "cardamom": (0.19, True), "clove": (0.16, True),
    "cumin": (0.12, True), "fennel": (0.13, True), "anise": (0.36, True), "cinnamon": (0.3, True),
    "chili": (0.34, True), "bay": (0.3, True),
}  # fmt: skip


# height of a piece's middle above the table when it lies there
REST = {"pepper": 0.085, "coriander": 0.085, "cardamom": 0.09, "clove": 0.06, "cumin": 0.035, "fennel": 0.05, "anise": 0.055, "cinnamon": 0.12, "chili": 0.09, "bay": 0.05}


def whole(kind, radius, base, dome, seed=1, centre=(0.0, 0.0), parent=None):
    """Pieces heaped in a circle of `radius`, starting at height `base` and rising to a soft dome."""
    rnd = random.Random(seed)
    step, flat = PIECE[kind]
    out, i = [], 0
    layers = 3 if kind not in ("chili", "bay", "cinnamon", "anise") else 2
    for layer in range(layers):
        count = max(3, int(1.25 * (radius / step) ** 2 * (2.4 if kind not in ("chili", "bay") else 4.0)))
        for _ in range(count):
            r = math.sqrt(rnd.random()) * max(0.05, radius - step * 0.55)
            a = rnd.random() * math.tau
            z = base + (layer + rnd.uniform(0.1, 0.9)) / layers * dome * max(0.15, 1 - (r / radius) ** 2)
            if flat:
                q = Euler((math.pi / 2 + rnd.uniform(-0.45, 0.45), rnd.uniform(-0.45, 0.45), rnd.uniform(0, math.tau))).to_quaternion()
                if kind in ("anise", "bay"):
                    q = Euler((rnd.uniform(-0.4, 0.4), rnd.uniform(-0.4, 0.4), rnd.uniform(0, math.tau))).to_quaternion()
            else:
                q = L.random_quat(rnd)
            mesh = L.quill_mesh(i % 5 + 1, 0.95, 0.1) if kind == "cinnamon" else L.spice(kind, i)
            scale = 0.72 if kind in ("chili", "bay") else 1.0
            out.append(L.instance(mesh, (centre[0] + math.cos(a) * r, centre[1] + math.sin(a) * r, z), q, scale * rnd.uniform(0.92, 1.06), parent=parent))
            i += 1
    return out


def loose(kind, count, spot, seed=4, floor=0.0):
    """Pieces scattered on the table. `spot(rnd)` returns (x, y)."""
    rnd = random.Random(seed)
    flat_z = REST[kind]
    for i in range(count):
        x, y = spot(rnd)
        if kind in ("pepper", "coriander") or not PIECE[kind][1]:
            q = L.random_quat(rnd)
        elif kind in ("anise", "bay"):
            q = Euler((rnd.uniform(-0.06, 0.06), rnd.uniform(-0.06, 0.06), rnd.uniform(0, math.tau))).to_quaternion()
        else:
            q = Euler((math.pi / 2, 0, rnd.uniform(0, math.tau))).to_quaternion()
        mesh = L.quill_mesh(i % 5 + 1, 1.3, 0.11) if kind == "cinnamon" else L.spice(kind, i)
        L.instance(mesh, (x, y, floor + flat_z), q)
