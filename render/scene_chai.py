"""Chai section: cinnamon, cardamom, cloves and star anise fall and settle around a clay cup of tea."""
import math
import random

import bpy
from mathutils import Euler, Matrix, Vector

import lib as L
import physics
import props

FRAMES = 84  # the film: 24 pictures a second
SIZE = (900, 900)
SIM_END = 120
CUP_SCALE = 1.45
MIX = [("cardamom", 38), ("clove", 52), ("anise", 11), ("quill", 18), ("pepper", 16), ("fennel", 40)]


def smooth(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def falling_pieces():
    rnd = random.Random(41)
    kinds = [k for k, n in MIX for _ in range(n)]
    rnd.shuffle(kinds)
    pieces = []
    for i, kind in enumerate(kinds):
        r = 1.55 + rnd.random() ** 1.4 * 1.5
        a = rnd.random() * math.tau
        if math.sin(a) < -0.75 and r > 2.4:  # keep the very front of the frame open
            r -= 0.8
        start = (math.cos(a) * r, math.sin(a) * r * 0.85, rnd.uniform(4.3, 6.2))
        pieces.append(dict(kind=kind, release=2 + int(i / len(kinds) * 62), start=start, velocity=(rnd.uniform(-0.25, 0.25), rnd.uniform(-0.25, 0.25), -rnd.uniform(1.0, 2.4))))
    return pieces


def mesh_for(kind, i):
    return L.quill_mesh(i % 4 + 1, 0.52, 0.062) if kind == "quill" else L.spice(kind, i)


def drop():
    return physics.Drop(falling_pieces(), SIM_END, post_x=0.0, post_y=0.0, post_r=0.8 * CUP_SCALE + 0.02, post_top=1.49 * CUP_SCALE)


class Chai:
    name = "chai"
    count = FRAMES
    size = SIZE

    def build(self):
        L.reset()
        L.setup_render(*SIZE, samples=24, exposure=0.22)
        c = bpy.context.scene.cycles
        c.adaptive_threshold, c.max_bounces = 0.05, 4

        self.drop = drop()
        self.flying = [L.instance(mesh_for(p["kind"], i)) for i, p in enumerate(self.drop.pieces)]
        L.table()
        cup = L.empty("cup")
        props.kulhad(parent=cup)
        cup.scale = (CUP_SCALE,) * 3

        for seed, x, y, rz, length in [(1, -2.35, -0.55, 0.55, 1.9), (3, -2.15, -0.95, 0.95, 1.75), (2, 2.25, 0.75, -0.7, 1.8)]:
            L.instance(L.quill_mesh(seed, length, 0.13), (x, y, 0.13), Euler((math.pi / 2, 0, rz)).to_quaternion())

        L.window_light()
        self.cam = L.camera((0, -10.5, 6.6), (0, 0, 1.25), lens=70, fstop=0.8)

    def pose(self, i):
        t = i / (FRAMES - 1)
        f = 1 + t * (SIM_END - 2)
        self.drop.place(self.flying, f)
        az = -0.34 + 0.46 * smooth(0, 1, t)
        dist = 11.2 - 1.5 * smooth(0, 1, t)
        target = Vector((0, 0, 1.3 - 0.15 * smooth(0, 1, t)))
        self.cam.location = (math.sin(az) * dist, -math.cos(az) * dist, 7.0 - 0.5 * smooth(0, 1, t))
        L.look_at(self.cam, target)
        self.cam.data.dof.focus_distance = (Vector((0, -1.1, 1.4)) - self.cam.location).length
