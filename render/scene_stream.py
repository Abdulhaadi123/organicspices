"""Ghee section: a brass spoon lifts set ghee from its bowl, carries it over a hot pan and lets it run in a thin stream."""
import math
import random

import bmesh
import bpy
from mathutils import Euler, Matrix, Quaternion, Vector

import lib as L
import props
from catalog import JARS

FRAMES = 84  # the film: 24 pictures a second
SIZE = (900, 900)
SCALE = 1.4
SIM_END = 160
BOWL = Vector((-2.35, 0.25, 0.0))
BOWL_R = 1.25
PAN = Vector((1.65, 0.0, 0.0))
PAN_R = 1.7
GHEE = JARS["desi-ghee"][4]
POOL_Z = 0.12


def smooth(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


# frame, position of the spoon's centre, tip angle in degrees (negative dips the tip)
KEYS = [
    (0, Vector((BOWL.x + 0.9, BOWL.y, 2.7)), -6),
    (24, Vector((BOWL.x + 0.3, BOWL.y, 1.18)), -30),
    (38, Vector((BOWL.x + 0.05, BOWL.y, 1.0)), -12),
    (58, Vector((BOWL.x + 0.2, BOWL.y, 2.35)), 2),
    (86, Vector((PAN.x + 0.95, 0.0, 2.8)), 0),
    (100, Vector((PAN.x + 0.95, 0.0, 2.8)), -6),
    (150, Vector((PAN.x + 0.9, 0.0, 2.75)), -34),
    (SIM_END, Vector((PAN.x + 0.9, 0.0, 2.75)), -38),
]


def spoon_pose(f):
    for (f0, p0, a0), (f1, p1, a1) in zip(KEYS, KEYS[1:]):
        if f <= f1:
            k = smooth(f0, f1, f)
            return p0.lerp(p1, k), math.radians(a0 + (a1 - a0) * k)
    return KEYS[-1][1], math.radians(KEYS[-1][2])


def tip_point(f):
    pos, tip = spoon_pose(f)
    return pos + Matrix.Rotation(tip, 3, "Y") @ (Vector((-0.64, 0.0, -0.06)) * SCALE)


class Stream:
    name = "stream"
    count = FRAMES
    size = SIZE

    def build(self):
        L.reset()
        L.setup_render(*SIZE, samples=24, exposure=0.22)
        c = bpy.context.scene.cycles
        c.adaptive_threshold, c.max_bounces, c.transmission_bounces = 0.05, 6, 6
        L.table()
        brass = L.metal("dish_brass", "#c7994e", roughness=0.3, wear=0.2)

        solid = props.cream_mat("ghee_set", *GHEE)
        props.bowl(BOWL_R, 0.55, brass, location=BOWL)
        top = 0.9 * 0.55
        L.revolve("ghee_base", [(0.001, 0.12), (0.7 * BOWL_R, 0.16), (0.9 * BOWL_R, 0.7 * 0.55), (0.935 * BOWL_R, top), (0.001, top - 0.01)], solid, segments=72).location = BOWL
        self.set = L.mound(0.9 * BOWL_R, 0.1, solid, seed=3, rings=60, around=140, location=(BOWL.x, BOWL.y, top - 0.02), lumps=0.5)
        self.rest = [v.co.copy() for v in self.set.data.vertices]

        props.bowl(PAN_R, 0.34, brass, location=PAN)
        melted = props.liquid_mat("ghee_melted", *GHEE, glow=0.1)
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=96, radius1=1.0, radius2=1.0, depth=0.05)
        me = bpy.data.meshes.new("pool")
        bm.to_mesh(me)
        bm.free()
        me.materials.append(melted)
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
        self.pool = L.link(bpy.data.objects.new("pool", me), None)

        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=False, segments=20, radius1=1.0, radius2=0.72, depth=1.0)
        for v in bm.verts:
            v.co.z += 0.5  # stands on z = 0, grows up to z = 1
        me = bpy.data.meshes.new("stream")
        bm.to_mesh(me)
        bm.free()
        me.materials.append(melted)
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
        self.stream = L.link(bpy.data.objects.new("stream", me), None)
        self.stream.rotation_mode = "QUATERNION"

        self.spoon = props.spoon()
        self.spoon.scale = (SCALE,) * 3
        self.heap = L.mound(0.54, 0.34, solid, seed=6, rings=60, around=120, parent=self.spoon, location=(0.0, 0.0, -0.12), lumps=0.8)

        rnd = random.Random(5)
        for k, (x, y, rz) in enumerate([(-2.55, -1.55, 0.5), (-0.4, -2.3, 1.05), (3.2, -1.1, 2.3)]):
            L.instance(L.spice("cumin", k), (x, y, 0.05), Euler((math.pi / 2, 0, rz)).to_quaternion(), 1.0)
        for k in range(26):
            a = rnd.uniform(0, 6.3)
            r = rnd.uniform(1.9, 3.3)
            L.instance(L.spice("cumin", k), (PAN.x + math.cos(a) * r * 1.05, math.sin(a) * r * 0.8 - 0.2, 0.05), Euler((math.pi / 2, 0, rnd.uniform(0, 6))).to_quaternion())
        L.window_light()
        self.cam = L.camera((0.1, -10.8, 5.6), (0.1, 0, 1.4), lens=54, fstop=1.0)

    def pose(self, i):
        t = i / (FRAMES - 1)
        f = t * SIM_END
        pos, tip = spoon_pose(f)
        self.spoon.location = pos
        self.spoon.rotation_euler = (0, tip, 0)

        # the set ghee is dented where the spoon went in
        dent = smooth(22, 40, f) * (1 - smooth(46, 60, f) * 0.0)
        for v, base in zip(self.set.data.vertices, self.rest):
            d = math.hypot(base.x - 0.0 + 0.05, base.y)
            v.co.z = base.z - 0.1 * dent * math.exp(-((d / 0.5) ** 2))
        self.set.data.update()

        full = smooth(26, 38, f)
        left = 1 - 0.78 * smooth(100, 154, f)
        self.heap.hide_render = full <= 0.02
        s = 0.8 + 0.2 * left
        self.heap.scale = (s, s * 0.72, max(0.05, full * (0.2 + 0.3 * left)))

        # the stream and the pool of melted ghee in the pan
        run = smooth(98, 110, f) * (1 - smooth(146, 160, f) * 0.7)
        grow = smooth(104, 152, f)
        pool_r = 0.03 + 1.37 * grow**0.8
        self.pool.hide_render = run <= 0.01
        self.pool.location = (PAN.x - 0.05, PAN.y, POOL_Z)
        self.pool.scale = (pool_r, pool_r * 0.94, 0.3 + 0.9 * grow)
        a = tip_point(f)
        b = Vector((a.x - 0.04, a.y, POOL_Z + 0.03 + 0.02 * grow))
        v = b - a
        self.stream.hide_render = run <= 0.01
        length = v.length
        wobble = 1 + 0.12 * math.sin(f * 1.9) + 0.07 * math.sin(f * 3.1)
        width = 0.062 * run * wobble
        self.stream.location = b
        self.stream.rotation_quaternion = (-v).to_track_quat("Z", "Y")
        self.stream.scale = (width, width, length)

        az = -0.02 + 0.1 * smooth(0, 1, t)
        dist = 10.8 - 1.8 * smooth(0.6, 1, t)
        target = Vector((0.1, 0, 1.4)).lerp(Vector((PAN.x * 0.7, 0, 1.2)), smooth(0.62, 1, t))
        self.cam.location = (target.x + math.sin(az) * dist, -math.cos(az) * dist, 5.6 - 0.8 * smooth(0.6, 1, t))
        L.look_at(self.cam, target)
        self.cam.data.dof.focus_distance = (Vector((0.2, 0, 1.2)) - self.cam.location).length
