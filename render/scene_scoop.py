"""Dry fruits section: a brass scoop lifts almonds from their heap and lets them tumble back."""
import math
import random

import bpy
from mathutils import Euler, Matrix, Quaternion, Vector

import lib as L
import pantry
import props

pantry.register()

FRAMES = 84  # the film: 24 pictures a second
SIZE = (900, 900)
SCALE = 1.4  # the scoop
FPS = 24
GRAVITY = 9.5
SIM_END = 150
POUR_FROM, POUR_TO = 80, 142
PILE_R, PILE_H = 1.95, 0.85
SCOOP = Vector((0.1, -0.15, 0.0))
NUTS = 70  # how many fall back
LOOK = 1.05  # nut size against the real mesh: the scene is seen from further away than a jar


def smooth(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def heap(x, y, r=PILE_R, h=PILE_H, cx=0.0, cy=0.0):
    rho = math.hypot(x - cx, y - cy) / r
    return h * max(0.0, 1 - rho**1.35) ** 1.12 if rho < 1 else 0.0


KEYS = [
    (0, Vector((1.15, -0.2, 2.75)), -8),
    (30, Vector((0.55, -0.18, 1.2)), -34),
    (42, Vector((0.05, -0.15, 0.92)), -14),
    (68, Vector((0.0, -0.15, 2.6)), 2),
    (88, Vector((0.0, -0.15, 2.65)), -17),
    (SIM_END, Vector((-0.05, -0.15, 2.7)), -36),
]


def spoon_pose(f):
    for (f0, p0, a0), (f1, p1, a1) in zip(KEYS, KEYS[1:]):
        if f <= f1:
            k = smooth(f0, f1, f)
            return p0.lerp(p1, k), math.radians(a0 + (a1 - a0) * k)
    return KEYS[-1][1], math.radians(KEYS[-1][2])


def lying(kind, rnd):
    """A nut resting on others: long ones lie on their side, turned any way round the vertical, with a little tilt."""
    if props.SIZE[kind] and pantry.KINDS[kind]["long"]:
        return Euler((math.pi / 2 + rnd.uniform(-0.5, 0.5), rnd.uniform(-0.5, 0.5), rnd.uniform(0, math.tau))).to_quaternion()
    return L.random_quat(rnd)


def pile(kind, cx, cy, r, h, seed, scale=LOOK):
    """A heap of nuts: a dark core with two layers of real pieces on its skin."""
    rnd = random.Random(seed)
    out = []
    step = props.SIZE[kind] * scale * 0.6
    n = int(r / step) + 1
    for layer in range(3):
        for gx in range(-n, n + 1):
            for gy in range(-n, n + 1):
                x = cx + (gx + rnd.uniform(-0.4, 0.4) + 0.37 * layer) * step
                y = cy + (gy + rnd.uniform(-0.4, 0.4) + 0.61 * layer) * step
                if math.hypot(x - cx, y - cy) > r * 0.97:
                    continue
                z = heap(x, y, r, h, cx, cy) + (0.0 + 0.08 * layer) * scale * 2.2 - 0.06
                q = lying(kind, rnd)
                o = L.instance(L.spice(kind, len(out)), (x, y, z), q, scale)
                out.append((o, Vector((x, y, z)), layer))
    return out


class Scoop:
    name = "scoop"
    count = FRAMES
    size = SIZE

    def build(self):
        L.reset()
        L.setup_render(*SIZE, samples=24, exposure=0.22)
        c = bpy.context.scene.cycles
        c.adaptive_threshold, c.max_bounces = 0.05, 4
        L.table()
        core = L.organic("pile_core", stops=[(0.4, "#4a301c"), (0.62, "#5c3c22")], roughness=0.9, bump=0, vary=0)
        L.mound(PILE_R * 0.96, PILE_H * 0.9, core, seed=4, rings=40, around=90, lumps=0.4, sink=0.03)
        self.main = pile("almond", 0, 0, PILE_R, PILE_H, 5)
        for kind, cx, cy, r, h, seed, hide in (("cashew", -2.75, 2.45, 1.35, 0.6, 6, 0), ("pistachio", 2.7, 2.75, 1.25, 0.55, 7, 0)):
            L.mound(r * 0.96, h * 0.9, core, seed=seed, rings=24, around=60, location=(cx, cy, 0), lumps=0.4, sink=0.03)
            pile(kind, cx, cy, r, h, seed)
        rnd = random.Random(2)
        for k, (kind, x, y) in enumerate([("date", -2.5, -0.9), ("date", -2.05, -1.45), ("walnut", 2.4, -0.7), ("walnut", 2.0, -1.4), ("raisin", -1.5, -2.0), ("raisin", -1.35, -1.9), ("raisin", 1.2, -2.05), ("almond", 0.9, -2.2), ("almond", -0.4, -2.35)]):
            q = Euler((math.pi / 2, 0, rnd.uniform(0, 6))).to_quaternion() if kind in ("date", "raisin", "almond") else L.random_quat(rnd)
            L.instance(L.spice(kind, k), (x, y, 0.1), q, LOOK if kind != "date" else 0.9)

        self.spoon = props.spoon()
        self.spoon.scale = (SCALE,) * 3
        self.held = []  # nuts lying in the bowl of the scoop
        for k in range(15):
            a, r = k * 2.4, 0.07 + 0.38 * math.sqrt((k + 0.5) / 15)
            o = L.instance(L.spice("almond", k + 3), (0, 0, 0), Euler((math.pi / 2 + rnd.uniform(-0.3, 0.3), rnd.uniform(-0.3, 0.3), rnd.uniform(0, 6))).to_quaternion(), LOOK / SCALE, parent=self.spoon)
            o.location = (math.cos(a) * r * 0.9, math.sin(a) * r * 0.62, -0.1 + 0.28 * (1 - r / 0.5) ** 0.6 * 0.5 + 0.04)
            self.held.append((o, r))

        rnd = random.Random(33)
        self.falling = []
        for i in range(NUTS):
            release = POUR_FROM + (POUR_TO - POUR_FROM) * (i / NUTS) + rnd.uniform(-0.8, 0.8)
            pos, tip = spoon_pose(release)
            spread = rnd.gauss(0, 1)
            local = Vector((-0.6 + rnd.uniform(-0.03, 0.09), spread * 0.18, rnd.uniform(-0.04, 0.05))) * SCALE
            p0 = pos + Matrix.Rotation(tip, 3, "Y") @ local
            v0 = Vector((-rnd.uniform(0.2, 0.8), rnd.gauss(0, 0.12) + spread * 0.08, -rnd.uniform(0.0, 0.5)))
            t = 0.0
            while t < 3.0:
                t += 1 / 120
                p = p0 + v0 * t + Vector((0, 0, -0.5 * GRAVITY * t * t))
                if p.z <= heap(p.x, p.y) + 0.1:
                    break
            land = Vector((p0.x + v0.x * t, p0.y + v0.y * t, 0))
            self.falling.append(dict(release=release, p0=p0, v0=v0, land=t, spin=Vector((rnd.gauss(0, 7), rnd.gauss(0, 7), rnd.gauss(0, 7))), q0=L.random_quat(rnd), end=land, q1=lying("almond", rnd)))
        stack = {}
        for fall in sorted(self.falling, key=lambda d: d["release"]):  # a nut that lands on another sits a little higher
            key = (round(fall["end"].x / 0.22), round(fall["end"].y / 0.22))
            fall["end"].z = heap(fall["end"].x, fall["end"].y) + 0.1 + 0.11 * stack.get(key, 0)
            stack[key] = stack.get(key, 0) + 1
        self.flying = [L.instance(L.spice("almond", i + 7), (0, 0, -9), None, LOOK) for i in range(NUTS)]
        for o in self.flying:
            o.rotation_mode = "QUATERNION"

        L.window_light()
        self.cam = L.camera((-0.4, -9.4, 5.9), (0.15, 0, 1.25), lens=72, fstop=0.6)

    def pose(self, i):
        t = i / (FRAMES - 1)
        f = t * SIM_END
        pos, tip = spoon_pose(f)
        self.spoon.location = pos
        self.spoon.rotation_euler = (0, tip, 0)

        dent = smooth(30, 52, f)
        for o, base, layer in self.main:
            d = math.hypot((base.x - SCOOP.x - 0.2) * 0.8, base.y - SCOOP.y)
            dz = (-0.3 * math.exp(-((d / 0.55) ** 2)) + 0.05 * math.exp(-(((d - 0.8) / 0.25) ** 2))) * dent * (1.0 if layer >= 1 else 0.4)
            o.location = (base.x, base.y, base.z + dz)

        full = smooth(30, 42, f)
        left = 1 - smooth(POUR_FROM - 4, POUR_TO + 6, f)
        for k, (o, r) in enumerate(self.held):
            o.hide_render = full <= 0.02 or (k / len(self.held)) > left + 0.02

        for fall, o in zip(self.falling, self.flying):
            age = (f - fall["release"]) / FPS
            o.hide_render = age < 0
            if age < 0:
                continue
            a = min(age, fall["land"])
            p = fall["p0"] + fall["v0"] * a + Vector((0, 0, -0.5 * GRAVITY * a * a))
            q = fall["q0"]
            if age >= fall["land"]:
                p = fall["end"].copy()
                since = age - fall["land"]
                p.z += 0.07 * abs(math.sin(since * 14)) * math.exp(-since * 9)  # one small hop
                q = fall["q1"]
            else:
                ang = fall["spin"] * a
                q = Euler(ang).to_quaternion() @ fall["q0"]
            o.location = p
            o.rotation_quaternion = q

        az = -0.12 + 0.2 * smooth(0, 1, t)
        dist = 9.4 - 0.8 * smooth(0, 1, t)
        target = Vector((0.15, 0, 1.3))
        self.cam.location = (math.sin(az) * dist, -math.cos(az) * dist, 5.9)
        L.look_at(self.cam, target)
        self.cam.data.dof.focus_distance = (Vector((-0.4, -0.15, 1.8)) - self.cam.location).length
