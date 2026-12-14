"""Whole spices section: a hammered brass pail lifts, tips and pours whole spices into a heap."""
import math
import random

import bpy
from mathutils import Euler, Matrix, Vector

import lib as L
import physics
import props

FRAMES = 84  # the film: 24 pictures a second
SIZE = (900, 900)
SIM_END = 186
MIX = [("pepper", 0.31), ("cardamom", 0.2), ("coriander", 0.22), ("clove", 0.17), ("cumin", 0.1)]
LIP_TARGET = Vector((0.02, 0.0, 2.3))
START = Vector((-2.08, 0.35, 0.0))  # where the pail stands before it lifts
DISH = Vector((0.74, 0.0, 0.0))
DISH_R = 1.72


def smooth(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def tilt_at(f):
    deg = 114 * smooth(7, 32, f) + 14 * smooth(40, 148, f) - 58 * smooth(150, 180, f)
    return math.radians(deg)


def pail_origin(f):
    phi = tilt_at(f)
    rim_r, rim_h = props.PAIL_RIM
    pour = LIP_TARGET - Matrix.Rotation(phi, 3, "Y") @ Vector((rim_r, 0, rim_h))
    away = Vector((-2.4, 0, 2.2)) * smooth(150, 184, f)
    return START.lerp(pour, smooth(5, 30, f)) + away


def pick(rnd):
    u = rnd.random()
    for kind, w in MIX:
        if u < w:
            return kind
        u -= w
    return "pepper"


def poured_pieces():
    """The spice leaving the lip: a few pieces every simulated frame, spread across the width of the stream."""
    rnd = random.Random(7)
    pieces = []
    for f in range(23, 150):
        rate = 7 if 34 < f < 138 else (4 if f > 26 else 2)
        phi = tilt_at(f)
        rot = Matrix.Rotation(phi, 3, "Y")
        for k in range(rate):
            kind = pick(rnd)
            u = rnd.random()
            if u < 0.012:
                kind = "anise"
            elif u < 0.024:
                kind = "quill"
            a = ((k + rnd.random()) / rate - 0.5) * 0.95
            depth = rnd.uniform(0.08, 0.36)
            rim_r, rim_h = props.PAIL_RIM
            local = Vector(((rim_r - depth) * math.cos(a), (rim_r - depth) * math.sin(a), rim_h - rnd.uniform(0.0, 0.14)))
            start = pail_origin(f) + rot @ local
            vel = rot @ Vector((0, 0, rnd.uniform(0.95, 1.35))) + Vector((rnd.uniform(-0.08, 0.08), rnd.uniform(-0.12, 0.12), 0))
            along = vel.normalized() + Vector((rnd.uniform(-0.6, 0.6), rnd.uniform(-0.6, 0.6), rnd.uniform(-0.6, 0.6)))
            pieces.append(dict(kind=kind, release=f - 1, start=start, velocity=vel, axis=along))
    return pieces


def mesh_for(kind, i):
    return L.quill_mesh(2, 0.52, 0.058) if kind == "quill" else L.spice(kind, i)


class Pour:
    name = "pour"
    count = FRAMES
    size = SIZE

    def build(self):
        L.reset()
        L.setup_render(*SIZE, samples=24, exposure=0.22)
        c = bpy.context.scene.cycles
        c.adaptive_threshold, c.max_bounces = 0.06, 4

        pieces = poured_pieces()
        dish_metal = L.metal("dish_brass", "#c7994e", roughness=0.34, wear=0.22)
        props.bowl(DISH_R, 0.46, dish_metal, location=DISH)
        self.drop = physics.Drop(pieces, SIM_END, dish_x=DISH.x, dish_y=DISH.y, dish_r=DISH_R * 0.95, dish_base=0.07, dish_rim=0.46)
        self.flying = [L.instance(mesh_for(p["kind"], i)) for i, p in enumerate(pieces)]

        L.table()
        self.pail, self.handle = props.pail()
        self.pail.rotation_mode = "QUATERNION"
        self.handle.rotation_euler = (0, -1.2, 0)

        # the spice still inside the pail, heaped above the rim at the start
        rnd = random.Random(11)
        self.inside = []
        i = 0
        while len(self.inside) < 1500:
            z = rnd.uniform(1.05, 2.04)
            wall = props.pail_radius(z) - (0.24 if z < 1.8 else 0.12)
            r = math.sqrt(rnd.random()) * wall
            if z > 1.68 + 0.34 * (1 - (r / 0.95) ** 2):
                continue
            a = rnd.random() * math.tau
            kind = pick(rnd)
            local = Vector((math.cos(a) * r, math.sin(a) * r, z))
            o = L.instance(L.spice(kind, i), rotation=L.random_quat(rnd), parent=self.pail)
            o.location = local
            self.inside.append((o, local, r, rnd.random()))
            i += 1
        for k in range(5):  # a few stars and sticks tucked on top
            a, r = k * 1.35 + 0.4, 0.28 + 0.12 * (k % 3)
            local = Vector((math.cos(a) * r, math.sin(a) * r, 2.0 - r * 0.22))
            mesh = L.spice("anise", k) if k % 2 == 0 else L.quill_mesh(k, 0.75, 0.07)
            q = Euler((rnd.uniform(-0.35, 0.35), rnd.uniform(-0.35, 0.35), rnd.uniform(0, 6))).to_quaternion() if k % 2 == 0 else Euler((math.pi / 2 - 0.3, 0, a + 1.2)).to_quaternion()
            o = L.instance(mesh, rotation=q, parent=self.pail)
            o.location = local
            self.inside.append((o, local, r, 0.0))

        # dressing on the stone, kept clear of the dish and the pail
        placed = 0
        while placed < 40:
            x, y = rnd.uniform(-3.4, 4.0), rnd.uniform(-2.6, 2.4)
            if math.hypot(x - DISH.x, y) < DISH_R + 0.25 or math.hypot(x - START.x, y - START.y) < 1.3:
                continue
            kind = pick(rnd)
            q = L.random_quat(rnd) if kind in ("pepper", "coriander") else Euler((math.pi / 2, 0, rnd.uniform(0, 6))).to_quaternion()
            L.instance(L.spice(kind, placed), (x, y, 0.07), q)
            placed += 1
        L.instance(L.quill_mesh(1, 1.6, 0.12), (-2.35, -1.35, 0.12), Euler((math.pi / 2, 0, 0.75)).to_quaternion())
        L.instance(L.quill_mesh(3, 1.5, 0.11), (-2.05, -1.65, 0.11), Euler((math.pi / 2, 0, 1.15)).to_quaternion())
        L.instance(L.spice("anise", 1), (-1.2, -1.75, 0.07), Euler((0.05, 0.02, 0.7)).to_quaternion())
        L.instance(L.spice("anise", 2), (2.6, -1.75, 0.07), Euler((-0.03, 0.06, 2.1)).to_quaternion())

        L.window_light()
        self.cam = L.camera((0, -11.2, 7.4), (0, 0, 1.45), lens=68, fstop=0.9)

    def pose(self, i):
        f = 1 + i / (FRAMES - 1) * (SIM_END - 2)
        phi = tilt_at(f)
        origin = pail_origin(f)
        self.pail.location = origin
        rot = Matrix.Rotation(phi, 3, "Y") @ Matrix.Rotation(math.radians(38), 3, "Z")
        self.pail.rotation_quaternion = rot.to_quaternion()

        lifted = smooth(6, 28, f)
        emptied = smooth(24, 152, f)
        lip = LIP_TARGET
        for o, local, r, jitter in self.inside:
            hidden = local.z > 1.68 + 0.34 * (1 - (r / 0.95) ** 2) * (1 - lifted)
            if lifted > 0.45:
                p = origin + rot @ local
                surface = lip.z + 0.16 - 1.25 * emptied + (lip.x - p.x) * 0.2
                hidden = hidden or p.z > surface + jitter * 0.1
            if f > 154:
                hidden = True
            o.hide_render = hidden

        self.drop.place(self.flying, f - 1)

        t = i / (FRAMES - 1)
        az = -0.1 + 0.22 * smooth(0, 1, t)
        dist = 12.1 - 0.6 * smooth(0.76, 1, t)
        target = Vector((0.0, 0, 1.5)).lerp(Vector((DISH.x * 0.12, 0, 0.85)), smooth(0.74, 1.0, t))
        self.cam.location = (target.x + math.sin(az) * dist, -math.cos(az) * dist, 7.4 - 0.4 * smooth(0.76, 1, t))
        L.look_at(self.cam, target)
        self.cam.data.dof.focus_distance = (target - self.cam.location).length
