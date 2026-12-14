"""Ground spices section: a brass spoon scoops turmeric from its heap and lets it fall back."""
import math
import random

import bpy
from mathutils import Euler, Matrix, Vector

import lib as L
import props

FRAMES = 84  # the film: 24 pictures a second
SIZE = (900, 900)
MOUND_R, MOUND_H = 1.75, 1.0
SCOOP = Vector((0.1, -0.15, 0.0))
SCALE = 1.4
GRAINS = 5200
GRAVITY = 8.5
FPS = 24
SIM_END = 150
POUR_FROM, POUR_TO = 78, 142


def smooth(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def surface(x, y):
    rho = math.hypot(x, y) / MOUND_R
    return MOUND_H * max(0.0, 1 - rho**1.35) ** 1.12 if rho < 1 else 0.0


# simulated frame: bowl position and tip angle (negative dips the tip)
KEYS = [
    (0, Vector((1.15, -0.2, 2.55)), -8),
    (30, Vector((0.55, -0.18, 1.05)), -34),
    (42, Vector((0.05, -0.15, 0.78)), -14),
    (68, Vector((0.0, -0.15, 2.45)), 2),
    (88, Vector((0.0, -0.15, 2.5)), -17),
    (SIM_END, Vector((-0.05, -0.15, 2.55)), -36),
]


def spoon_pose(f):
    for (f0, p0, a0), (f1, p1, a1) in zip(KEYS, KEYS[1:]):
        if f <= f1:
            k = smooth(f0, f1, f)
            return p0.lerp(p1, k), math.radians(a0 + (a1 - a0) * k)
    return KEYS[-1][1], math.radians(KEYS[-1][2])


def falling_grains():
    """Where each speck leaves the spoon, how fast, and when it lands."""
    rnd = random.Random(33)
    out = []
    for i in range(GRAINS):
        release = POUR_FROM + (POUR_TO - POUR_FROM) * (i / GRAINS) + rnd.uniform(-0.6, 0.6)
        pos, tip = spoon_pose(release)
        spread = rnd.gauss(0, 1)
        local = Vector((-0.6 + rnd.uniform(-0.03, 0.09), spread * 0.08, rnd.uniform(-0.04, 0.05))) * SCALE
        p0 = pos + Matrix.Rotation(tip, 3, "Y") @ local
        v0 = Vector((-rnd.uniform(0.15, 0.7), rnd.gauss(0, 0.12) + spread * 0.06, -rnd.uniform(0.0, 0.5)))
        t = 0.0
        while t < 3.0:
            t += 1 / 120
            p = p0 + v0 * t + Vector((0, 0, -0.5 * GRAVITY * t * t))
            if p.z <= surface(p.x, p.y) + 0.012:
                break
        out.append((release, p0, v0, t, rnd.uniform(-0.05, 0.05), rnd.uniform(-0.05, 0.05)))
    return out


class Spoon:
    name = "spoon"
    count = FRAMES
    size = SIZE

    def build(self):
        L.reset()
        L.setup_render(*SIZE, samples=24, exposure=0.22)
        c = bpy.context.scene.cycles
        c.adaptive_threshold, c.max_bounces = 0.05, 4

        turmeric = L.powder_mat("turmeric", "#d4850a", "#eda91c", "#a25c04")
        chilli = L.powder_mat("chilli_powder", "#96200a", "#bd3512", "#681004")
        coriander = L.powder_mat("coriander_powder", "#9a7c42", "#bb9d5e", "#745a2c")
        # loose specks catch light from all round; without a little of their own they read as grit
        air = L.powder_mat("turmeric_air", "#eaa114", "#f6bb30", "#cf8208")
        shade = air.node_tree.nodes["Principled BSDF"]
        shade.inputs["Emission Color"].default_value = L.lin("#c98006")
        shade.inputs["Emission Strength"].default_value = 0.22
        L.table()
        self.mound = L.mound(MOUND_R, MOUND_H, turmeric, seed=4, rings=170, around=340, lumps=1.1, sink=0.022)
        self.rest = [v.co.copy() for v in self.mound.data.vertices]
        L.mound(1.35, 0.7, chilli, seed=9, rings=90, around=180, location=(-2.55, 2.35, 0), sink=0.022)
        L.mound(1.25, 0.66, coriander, seed=13, rings=90, around=180, location=(2.5, 2.7, 0), sink=0.022)
        L.grains(520, air, lambda r: ((lambda a, d: (math.cos(a) * d, math.sin(a) * d, surface(math.cos(a) * d, math.sin(a) * d) + 0.008))(r.random() * math.tau, MOUND_R * (1.0 + 0.4 * r.random() ** 2))), size=0.012)

        for k, (x, y, rz) in enumerate([(-2.35, -0.75, 0.5), (-2.0, -1.4, 1.05), (2.45, -0.55, 2.3)]):
            L.instance(L.spice("chili", k), (x, y, 0.1), Euler((math.pi / 2, 0, rz)).to_quaternion())
        L.instance(L.spice("bay", 1), (2.05, -1.35, 0.06), Euler((0, 0, 0.9)).to_quaternion())

        self.spoon = props.spoon()
        self.spoon.scale = (SCALE,) * 3
        self.heap = L.mound(0.54, 0.34, turmeric, seed=6, rings=60, around=120, parent=self.spoon, location=(0.0, 0.0, -0.12), lumps=0.8)

        self.specks = falling_grains()
        self.flying = L.grains(GRAINS, air, lambda r: (0, 0, -1), seed=12, size=0.019)
        self.clumps = L.grains(90, air, lambda r: (0, 0, -1), seed=17, size=0.03)

        L.window_light()
        self.cam = L.camera((-0.4, -9.4, 5.9), (0.15, 0, 1.25), lens=72, fstop=0.6)

    def _dent(self, amount):
        verts = self.mound.data.vertices
        for v, base in zip(verts, self.rest):
            d = math.hypot((base.x - SCOOP.x - 0.2) * 0.8, base.y - SCOOP.y)
            dz = -0.34 * math.exp(-((d / 0.5) ** 2)) + 0.07 * math.exp(-(((d - 0.7) / 0.2) ** 2))
            v.co.z = base.z + dz * amount
        self.mound.data.update()

    def pose(self, i):
        t = i / (FRAMES - 1)
        f = t * SIM_END
        pos, tip = spoon_pose(f)
        self.spoon.location = pos
        self.spoon.rotation_euler = (0, tip, 0)
        self._dent(smooth(30, 52, f))

        full = smooth(30, 40, f)
        left = 1 - 0.7 * smooth(POUR_FROM, POUR_TO + 6, f)
        self.heap.hide_render = full <= 0.02
        self.heap.scale = (0.8 + 0.2 * left, (0.8 + 0.2 * left) * 0.72, max(0.05, full * (0.52 + 0.48 * left)))

        for k, o in enumerate(self.flying):
            self._speck(o, self.specks[k], f)
        for k, o in enumerate(self.clumps):
            self._speck(o, self.specks[k * 57], f)

        az = -0.12 + 0.2 * smooth(0, 1, t)
        dist = 9.4 - 0.8 * smooth(0, 1, t)
        target = Vector((0.15, 0, 1.3))
        self.cam.location = (math.sin(az) * dist, -math.cos(az) * dist, 5.9)
        L.look_at(self.cam, target)
        self.cam.data.dof.focus_distance = (Vector((-0.4, -0.15, 1.8)) - self.cam.location).length

    def _speck(self, o, speck, f):
        release, p0, v0, land, jx, jy = speck
        age = (f - release) / FPS
        o.hide_render = age < 0
        if age < 0:
            return
        a = min(age, land)
        p = p0 + v0 * a + Vector((0, 0, -0.5 * GRAVITY * a * a))
        if age >= land:  # settled: spread a little so the pile is not a single point
            p.x += jx * 3
            p.y += jy * 3
            p.z = surface(p.x, p.y) + 0.012
        o.location = p
