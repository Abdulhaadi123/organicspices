"""Storage section: cardamom pods fall into a glass jar, then the brass lid turns down and seals it."""
import math
import random

import bpy
from mathutils import Euler, Vector

import labels
import lib as L
import physics
import props

FRAMES = 84  # the film: 24 pictures a second
SIZE = (900, 900)
SIM_END = 170


def smooth(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def poured_pieces(count=262):
    rnd = random.Random(21)
    pieces = []
    for i in range(count):
        release = 2 + int(i / count * 92)
        r, a = math.sqrt(rnd.random()) * 0.36, rnd.random() * math.tau
        start = (math.cos(a) * r, math.sin(a) * r, 4.45 + rnd.uniform(-0.18, 0.18))
        pieces.append(dict(kind="cardamom", release=release, start=start, velocity=(rnd.uniform(-0.1, 0.1), rnd.uniform(-0.1, 0.1), -rnd.uniform(2.4, 3.2))))
    return pieces


def drop():
    return physics.Drop(poured_pieces(), SIM_END, jar_x=0.0, jar_y=0.0, jar_r=0.725, jar_floor=0.07, jar_top=props.JAR_TOP)


class Jar:
    name = "jar"
    count = FRAMES
    size = SIZE

    def build(self):
        L.reset()
        L.setup_render(*SIZE, samples=28, exposure=0.22)
        c = bpy.context.scene.cycles
        c.adaptive_threshold, c.max_bounces, c.transmission_bounces = 0.05, 8, 8

        self.drop = drop()
        self.flying = [L.instance(L.spice("cardamom", i)) for i in range(len(self.drop.pieces))]
        L.table()
        props.jar()
        props.label(labels.label("green-cardamom"))
        self.lid = props.lid("brass")

        rnd = random.Random(8)
        placed = 0
        while placed < 22:
            x, y = rnd.uniform(-2.7, 2.7), rnd.uniform(-1.9, 1.6)
            if math.hypot(x, y) < 1.15:
                continue
            L.instance(L.spice("cardamom", placed), (x, y, 0.095), Euler((math.pi / 2, 0, rnd.uniform(0, 6))).to_quaternion())
            placed += 1

        L.window_light()
        L.area((-3.4, -2.6, 2.2), 70, 0.35, (1.0, 0.94, 0.86), (0, 0, 1.2), size_y=3.6)  # the long highlight on the glass
        self.cam = L.camera((0, -9.2, 5.6), (0, 0, 1.85), lens=70, fstop=0.9)

    def pose(self, i):
        t = i / (FRAMES - 1)
        f = 1 + t * (SIM_END - 2)
        self.drop.place(self.flying, f)
        # the solver treats a pod as two small balls: draw the long ones in, so no tip passes through the glass
        for o in self.flying:
            x, y, z = o.location
            if not o.hide_render and z < props.JAR_TOP and math.hypot(x, y) <= 0.74:
                o.location = props._inside(o.data, x, y, z, o.rotation_quaternion, 1.0)

        down = smooth(98, 136, f)
        self.lid.location = (0, 0, 5.6 + (1.97 - 5.6) * down)
        self.lid.rotation_euler = (0, 0, 5.2 * smooth(118, 152, f))
        self.lid.hide_render = f < 98

        push = smooth(0.6, 1.0, t)
        az = -0.14 + 0.28 * smooth(0, 1, t)
        dist = 9.2 - 1.9 * push
        target = Vector((0, 0, 1.95 - 0.7 * push))
        self.cam.location = (math.sin(az) * dist, -math.cos(az) * dist, 5.6 - 1.0 * push)
        L.look_at(self.cam, target)
        self.cam.data.dof.focus_distance = (Vector((0, -0.7, 1.1)) - self.cam.location).length
