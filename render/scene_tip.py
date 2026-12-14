"""Daal section: a glass jar of red lentils tips over and pours them into a brass dish."""
import math
import random

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

import labels
import lib as L
import pantry
import physics
import props

S = 1.8  # a lentil drawn this much larger than life, so a few thousand make a heap
_k = pantry.KINDS["masoor"]
_k["r"] = tuple(v * S for v in _k["r"])
_k["size"] *= S
_k["rest"] *= S
pantry.register()
physics.BODY["masoor"] = (0.056, 0.0)

FRAMES = 84  # the film: 24 pictures a second
SIZE = (900, 900)
SIM_END = 186
RIM = (0.64, props.JAR_TOP)  # radius and height of the lip, in the jar's own frame
LIP_TARGET = Vector((0.1, 0.0, 2.45))
START = Vector((-2.15, 0.2, 0.0))
DISH = Vector((0.85, 0.0, 0.0))
DISH_R = 1.55
FILL = 1.72
RATE = 22


def smooth(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def tilt_at(f):
    deg = 100 * smooth(7, 34, f) + 28 * smooth(40, 150, f) - 58 * smooth(152, 182, f)
    return math.radians(deg)


def origin_at(f):
    phi = tilt_at(f)
    pour = LIP_TARGET - Matrix.Rotation(phi, 3, "Y") @ Vector((RIM[0], 0, RIM[1]))
    away = Vector((-2.4, 0, 2.0)) * smooth(152, 184, f)
    return START.lerp(pour, smooth(5, 32, f)) + away


def level_at(f):
    """Height of the lentils' flat top in the world while the jar empties."""
    return LIP_TARGET.z - 0.1 + 1.7 * (1 - smooth(42, 150, f))


SLOPE = 0.5  # lentils lie at an angle of about 27 degrees, higher on the side of the base


def poured():
    rnd = random.Random(7)
    pieces = []
    for f in range(26, 150):
        rate = max(2, int(RATE * (1 - 0.88 * smooth(108, 146, f)))) if f >= 36 else (9 if f > 28 else 3)
        phi = tilt_at(f)
        rot = Matrix.Rotation(phi, 3, "Y")
        for k in range(rate):
            a = ((k + rnd.random()) / rate - 0.5) * 1.1
            depth = rnd.uniform(0.06, 0.22)
            local = Vector(((RIM[0] - depth) * math.cos(a), (RIM[0] - depth) * math.sin(a), RIM[1] - rnd.uniform(0.0, 0.1)))
            start = origin_at(f) + rot @ local
            vel = rot @ Vector((0, 0, rnd.uniform(0.7, 1.15))) + Vector((rnd.uniform(-0.05, 0.05), rnd.uniform(-0.08, 0.08), 0))
            pieces.append(dict(kind="masoor", release=f - 1, start=start, velocity=vel, axis=Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1)))))
    return pieces


class Tip:
    name = "tip"
    count = FRAMES
    size = SIZE

    def build(self):
        L.reset()
        L.setup_render(*SIZE, samples=24, exposure=0.22)
        c = bpy.context.scene.cycles
        c.adaptive_threshold, c.max_bounces, c.transmission_bounces = 0.06, 6, 6
        L.table()
        pieces = poured()
        props.bowl(DISH_R, 0.46, L.metal("dish_brass", "#c7994e", roughness=0.34, wear=0.22), location=DISH)
        self.drop = physics.Drop(pieces, SIM_END, dish_x=DISH.x, dish_y=DISH.y, dish_r=DISH_R * 0.95, dish_base=0.07, dish_rim=0.46)
        self.flying = [L.instance(L.spice("masoor", i)) for i in range(len(pieces))]

        self.jar = L.empty("jar_root")
        self.jar.rotation_mode = "QUATERNION"
        props.jar(parent=self.jar)
        props.label(labels.label("masoor-daal"), parent=self.jar)
        # what is inside: a solid core, cut flat by the surface of the lentils, and real lentils against the glass
        col = props.CORE["masoor"]
        core = L.organic("core_masoor", stops=[(0.4, col), (0.65, col)], roughness=0.9, bump=0, vary=0)
        self.core = L.revolve("core", [(0.001, 0.08), (0.58, 0.08), (0.6, FILL - 0.2), (0.001, FILL - 0.1)], core, segments=48, parent=self.jar)
        cutter = bpy.data.objects.new("level", bpy.data.meshes.new("level"))
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=60.0)
        bm.to_mesh(cutter.data)
        bm.free()
        bpy.context.scene.collection.objects.link(cutter)
        cutter.hide_render = True
        cutter.hide_viewport = True
        cutter.parent = self.jar
        cutter.rotation_mode = "QUATERNION"
        self.cutter = cutter
        mod = self.core.modifiers.new("level", "BOOLEAN")
        mod.operation, mod.object, mod.solver = "INTERSECT", cutter, "FLOAT"

        self.shell = props.jar_contents("masoor", fill=FILL, seed=5, parent=self.jar)

        rnd = random.Random(11)
        placed = 0
        while placed < 70:
            x, y = rnd.uniform(-3.5, 4.2), rnd.uniform(-2.7, 2.4)
            if math.hypot(x - DISH.x, y) < DISH_R + 0.25 or math.hypot(x - START.x, y - START.y) < 1.2:
                continue
            kind = ("moong", "chana_daal", "toor", "masoor")[placed % 4]
            L.instance(L.spice(kind, placed), (x, y, 0.06), L.random_quat(rnd), 1.0 if kind == "masoor" else 1.5)
            placed += 1
        L.window_light()
        L.area((-3.4, -2.6, 2.2), 70, 0.35, (1.0, 0.94, 0.86), (0, 0, 1.2), size_y=3.6)
        self.cam = L.camera((0, -11.2, 7.4), (0, 0, 1.45), lens=68, fstop=0.9)

    def pose(self, i):
        t = i / (FRAMES - 1)
        f = 1 + t * (SIM_END - 2)
        phi = tilt_at(f)
        origin = origin_at(f)
        rot = Matrix.Rotation(phi, 3, "Y")
        self.jar.location = origin
        self.jar.rotation_quaternion = rot.to_quaternion()

        level = level_at(f)
        for o in self.shell:
            p = origin + rot @ o.location
            o.hide_render = p.z > level + SLOPE * (LIP_TARGET.x - p.x) + 0.04 or f > 154
        self.core.hide_render = f > 154
        # the cutter is a big block whose top is the surface of the lentils; it sits in the jar's frame but is posed in the world
        slope = Matrix.Rotation(math.atan(SLOPE), 3, "Y")
        centre = Vector((LIP_TARGET.x, 0, level)) - slope @ Vector((0, 0, 30.0))
        inv = rot.inverted()
        self.cutter.location = inv @ (centre - origin)
        self.cutter.rotation_quaternion = (inv @ slope).to_quaternion()

        self.drop.place(self.flying, f - 1)

        az = -0.1 + 0.22 * smooth(0, 1, t)
        dist = 12.1 - 0.6 * smooth(0.76, 1, t)
        target = Vector((0.0, 0, 1.5)).lerp(Vector((DISH.x * 0.12, 0, 0.85)), smooth(0.74, 1.0, t))
        self.cam.location = (target.x + math.sin(az) * dist, -math.cos(az) * dist, 7.4 - 0.4 * smooth(0.76, 1, t))
        L.look_at(self.cam, target)
        self.cam.data.dof.focus_distance = (target - self.cam.location).length
