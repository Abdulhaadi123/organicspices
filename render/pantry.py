"""Everyday groceries beyond the spice shelf: nuts and dried fruit, pulses, rice and tea.

Every piece is one low-poly blob (an ellipsoid pushed about by a few parameters) with its own material, so a dozen
different foods come from one builder. `register()` adds them to the spice tables in lib.py, fill.py and props.py,
so the jar, bowl and flat-lay code treats them like any other whole spice. Long axis is Z, as for the spices.
"""
import math
import random

import bpy  # noqa: F401  (must come before bmesh)
import bmesh
from mathutils import Vector, noise

import lib as L

# kind: blob shape, material, piece width (for spacing), whether it is long and thin, rest height when lying, jar core colour
# r = radii (x, y, z); point = taper to the +z tip; bend = curve; flat = cut a flat face (split pulses); waist = pinch in the middle
KINDS = {
    # ---- nuts and dried fruit
    "almond": dict(r=(0.098, 0.064, 0.172), point=0.55, wrinkle=0.025, fine=0.02, wscale=3.0, size=0.34, long=True, rest=0.062, core="#72492a", subdiv=4,
                   mat=dict(stops=[(0.28, "#5a3719"), (0.5, "#85552b"), (0.74, "#ad7c48")], scale=6, roughness=0.6, bump=0.7, bump_scale=26, vary=0.28, stretch=(1, 1, 0.12), ridge=0.3)),
    "cashew": dict(r=(0.075, 0.082, 0.15), point=0.2, bend=0.95, wrinkle=0.02, fine=0.01, wscale=3.0, size=0.3, long=True, rest=0.075, core="#b79b68", subdiv=4,
                   mat=dict(stops=[(0.3, "#cdb07c"), (0.52, "#e6d1a2"), (0.75, "#f1e2bb")], scale=5, roughness=0.42, bump=0.18, bump_scale=30, vary=0.1, sss=0.12, coat=0.08)),
    "pistachio": dict(r=(0.068, 0.062, 0.115), point=0.32, wrinkle=0.03, fine=0.015, wscale=3.5, size=0.23, long=True, rest=0.062, core="#6d7a2d", subdiv=3,
                      mat=dict(stops=[(0.28, "#6f3b2e"), (0.46, "#8fa23c"), (0.64, "#a8bb54"), (0.82, "#7a5a3a")], scale=9, roughness=0.5, bump=0.3, bump_scale=34, vary=0.22, sss=0.1)),
    "walnut": dict(r=(0.17, 0.11, 0.21), flat=0.35, wrinkle=0.17, fine=0.06, wscale=3.2, size=0.42, long=False, rest=0.1, core="#7a542a", subdiv=4,
                   mat=dict(stops=[(0.28, "#573616"), (0.5, "#8c5f30"), (0.72, "#bd8f55")], scale=5, roughness=0.62, bump=0.85, bump_scale=14, vary=0.25, ridge=0.55)),
    "raisin": dict(r=(0.07, 0.058, 0.098), wrinkle=0.15, fine=0.07, wscale=4.5, size=0.19, long=True, rest=0.058, core="#2a140a", subdiv=3,
                   mat=dict(stops=[(0.3, "#1e0e06"), (0.52, "#41210f"), (0.76, "#6b3c1d")], scale=8, roughness=0.34, bump=0.8, bump_scale=18, vary=0.3, coat=0.18, ridge=0.45)),
    "date": dict(r=(0.14, 0.125, 0.235), point=0.05, wrinkle=0.06, fine=0.035, wscale=2.6, size=0.47, long=True, rest=0.125, core="#4e2812", subdiv=4,
                 mat=dict(stops=[(0.3, "#3a1a0c"), (0.52, "#6a3416"), (0.76, "#9a5a2a")], scale=6, roughness=0.26, bump=0.55, bump_scale=18, vary=0.2, coat=0.3, ridge=0.4)),
    "fig": dict(r=(0.19, 0.12, 0.215), point=0.5, flat=0.3, wrinkle=0.09, fine=0.05, wscale=3.0, size=0.41, long=False, rest=0.1, core="#8a6f46", subdiv=4,
                mat=dict(stops=[(0.3, "#4a3418"), (0.52, "#7c5e34"), (0.76, "#ab8a56")], scale=6, roughness=0.55, bump=0.75, bump_scale=16, vary=0.22, ridge=0.4)),
    "apricot": dict(r=(0.21, 0.075, 0.185), wrinkle=0.1, fine=0.05, wscale=3.2, size=0.4, long=False, rest=0.07, core="#a95f12", subdiv=4,
                    mat=dict(stops=[(0.3, "#92440a"), (0.52, "#cc7a1b"), (0.76, "#e8a741")], scale=5, roughness=0.5, bump=0.7, bump_scale=15, vary=0.25, ridge=0.4)),
    "peanut": dict(r=(0.066, 0.062, 0.112), waist=0.14, wrinkle=0.01, fine=0.01, wscale=3.0, size=0.22, long=True, rest=0.062, core="#b9875c", subdiv=3,
                   mat=dict(stops=[(0.3, "#9b6844"), (0.52, "#c08e62"), (0.76, "#dcb487")], scale=7, roughness=0.5, bump=0.3, bump_scale=30, vary=0.2, stretch=(1, 1, 0.2))),
    # ---- pulses
    "masoor": dict(r=(0.034, 0.02, 0.034), flat=0.35, wrinkle=0.01, fine=0.01, wscale=3.0, size=0.07, long=False, rest=0.02, core="#c6551a", subdiv=2,
                   mat=dict(stops=[(0.3, "#c2481a"), (0.52, "#e0702a"), (0.76, "#f29a48")], scale=10, roughness=0.48, bump=0.12, bump_scale=40, vary=0.18, sss=0.1)),
    "moong": dict(r=(0.026, 0.013, 0.04), flat=0.5, wrinkle=0.01, fine=0.01, wscale=3.0, size=0.08, long=True, rest=0.014, core="#d9b92f", subdiv=2,
                  mat=dict(stops=[(0.3, "#cda622"), (0.52, "#e9cc47"), (0.76, "#f4e07a")], scale=10, roughness=0.45, bump=0.1, bump_scale=40, vary=0.15, sss=0.08)),
    "chana_daal": dict(r=(0.04, 0.03, 0.056), flat=0.55, wrinkle=0.03, fine=0.015, wscale=3.0, size=0.11, long=False, rest=0.03, core="#c7961c", subdiv=3,
                       mat=dict(stops=[(0.3, "#b8861a"), (0.52, "#dcae36"), (0.76, "#ecc659")], scale=9, roughness=0.5, bump=0.2, bump_scale=36, vary=0.2, sss=0.06)),
    "mash": dict(r=(0.03, 0.017, 0.04), flat=0.5, wrinkle=0.012, fine=0.01, wscale=3.0, size=0.08, long=True, rest=0.017, core="#d6cdaa", subdiv=2,
                 mat=dict(stops=[(0.3, "#cfc59f"), (0.52, "#e7dfc2"), (0.76, "#f3edd6")], scale=10, roughness=0.5, bump=0.1, bump_scale=40, vary=0.12)),
    "toor": dict(r=(0.034, 0.021, 0.04), flat=0.45, wrinkle=0.012, fine=0.01, wscale=3.0, size=0.08, long=False, rest=0.021, core="#cf8a1c", subdiv=2,
                 mat=dict(stops=[(0.3, "#c47a14"), (0.52, "#e19a2a"), (0.76, "#efb852")], scale=10, roughness=0.45, bump=0.12, bump_scale=40, vary=0.18, sss=0.08)),
    "sabut_moong": dict(r=(0.027, 0.025, 0.037), wrinkle=0.006, fine=0.006, wscale=3.0, size=0.074, long=True, rest=0.026, core="#4f6a22", subdiv=2,
                        mat=dict(stops=[(0.3, "#3e5a1a"), (0.52, "#5f8030"), (0.76, "#7ea044")], scale=10, roughness=0.3, bump=0.06, bump_scale=40, vary=0.2, coat=0.1)),
    "kala_chana": dict(r=(0.058, 0.056, 0.064), point=0.25, wrinkle=0.1, fine=0.05, wscale=3.5, size=0.13, long=False, rest=0.056, core="#432913", subdiv=3,
                       mat=dict(stops=[(0.3, "#2f1b0c"), (0.52, "#583519"), (0.76, "#80552d")], scale=8, roughness=0.55, bump=0.75, bump_scale=22, vary=0.28, ridge=0.4)),
    "kabuli": dict(r=(0.078, 0.075, 0.082), point=0.3, wrinkle=0.085, fine=0.04, wscale=3.2, size=0.17, long=False, rest=0.075, core="#b79456", subdiv=3,
                   mat=dict(stops=[(0.3, "#a98446"), (0.52, "#d1b176"), (0.76, "#e6cd98")], scale=8, roughness=0.55, bump=0.6, bump_scale=20, vary=0.2, ridge=0.35)),
    "rajma": dict(r=(0.082, 0.066, 0.128), bend=0.55, wrinkle=0.012, fine=0.008, wscale=3.0, size=0.26, long=True, rest=0.07, core="#6e2018", subdiv=3,
                  mat=dict(stops=[(0.28, "#4c130d"), (0.5, "#82261b"), (0.72, "#a8452e"), (0.9, "#c98f78")], scale=7, roughness=0.3, bump=0.1, bump_scale=30, vary=0.18, coat=0.2)),
    # ---- rice, tea, jaggery
    "basmati": dict(r=(0.012, 0.011, 0.062), point=0.45, wrinkle=0.01, fine=0.01, wscale=3.0, size=0.125, long=True, rest=0.012, core="#e8dcb6", subdiv=2,
                    mat=dict(stops=[(0.3, "#e1d3a8"), (0.52, "#f2e8c8"), (0.76, "#faf3dc")], scale=14, roughness=0.42, bump=0.06, bump_scale=50, vary=0.1, sss=0.12)),
    "sella": dict(r=(0.014, 0.012, 0.062), point=0.45, wrinkle=0.012, fine=0.01, wscale=3.0, size=0.125, long=True, rest=0.013, core="#d2a95a", subdiv=2,
                  mat=dict(stops=[(0.3, "#c79a46"), (0.52, "#e2bc6c"), (0.76, "#efd592")], scale=14, roughness=0.38, bump=0.06, bump_scale=50, vary=0.12, sss=0.1)),
    "black_tea": dict(r=(0.022, 0.015, 0.075), bend=1.7, wrinkle=0.2, fine=0.1, wscale=4.0, size=0.15, long=True, rest=0.02, core="#2a180a", subdiv=2,
                      mat=dict(stops=[(0.3, "#1a0e06"), (0.52, "#38200e"), (0.76, "#5b3a1c")], scale=9, roughness=0.6, bump=0.6, bump_scale=30, vary=0.3)),
    "green_tea": dict(r=(0.04, 0.012, 0.1), bend=2.2, wrinkle=0.2, fine=0.08, wscale=3.5, size=0.2, long=True, rest=0.02, core="#566a2a", subdiv=3,
                      mat=dict(stops=[(0.3, "#3d4d1a"), (0.52, "#62772c"), (0.76, "#8a9c4a")], scale=8, roughness=0.55, bump=0.5, bump_scale=26, vary=0.28)),
    "jaggery": dict(r=(0.2, 0.17, 0.19), wrinkle=0.12, fine=0.06, wscale=2.4, size=0.4, long=False, rest=0.15, core="#6f3d14", subdiv=4, cube=True,
                    mat=dict(stops=[(0.3, "#5c2e0c"), (0.52, "#8a5018"), (0.76, "#b2762c")], scale=4, roughness=0.5, bump=0.7, bump_scale=12, vary=0.25, ridge=0.35)),
}  # fmt: skip

VARIANT_COUNT = 6


def _blob(kind, seed):
    p = KINDS[kind]
    rnd = random.Random(seed * 131 + len(kind))
    off = Vector((rnd.uniform(-30, 30), rnd.uniform(-30, 30), rnd.uniform(-30, 30)))
    rx, ry, rz = (c * rnd.uniform(0.9, 1.12) for c in p["r"])
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=p["subdiv"], radius=1.0)
    point, bend, flat, waist = p.get("point", 0.0), p.get("bend", 0.0), p.get("flat", 0.0), p.get("waist", 0.0)
    for v in bm.verts:
        n = v.co.normalized()
        if p.get("cube"):  # rounded block: pull the sphere out towards a cube
            m = max(abs(n.x), abs(n.y), abs(n.z))
            n = n / (m ** 0.55) * 0.82
        t = n.z
        k = 1.0
        if point:
            k *= 1 - point * max(0.0, t) ** 1.5
        if waist:
            k *= 1 - waist * math.exp(-((t * 2.6) ** 2))
        x, y, z = n.x * rx * k, n.y * ry * k, n.z * rz
        if point and t > 0.8:
            z += point * 0.28 * rz * (t - 0.8) / 0.2
        if bend:
            x += bend * rz * (t * t - 0.33) * 0.55
        if flat:
            y = max(y, -flat * ry)
        d = 1 + p["wrinkle"] * noise.noise(n * p["wscale"] + off) + p["fine"] * noise.noise(n * p["wscale"] * 3.3 + off)
        v.co = Vector((x * d, y * d, z * d))
    me = bpy.data.meshes.new(f"{kind}{seed}")
    bm.to_mesh(me)
    bm.free()
    me.materials.append(L.spice_mat(kind))
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    me.update()
    return me


def register():
    """Teach lib.py, fill.py and props.py about these kinds. Safe to call more than once."""
    import fill
    import props

    for kind, p in KINDS.items():
        L.SPICE_MATERIALS[kind] = p["mat"]
        L._BUILDERS[kind] = lambda s, kind=kind: _blob(kind, s)
        L.VARIANTS[kind] = VARIANT_COUNT
        fill.PIECE[kind] = (p["size"] * 0.9, p["long"])
        fill.REST[kind] = p["rest"]
        props.SIZE[kind] = p["size"]
        props.CORE[kind] = p["core"]
        if p["long"]:
            props.ELONG.add(kind)
