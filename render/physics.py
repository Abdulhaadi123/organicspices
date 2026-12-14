"""Runs the granular solver in sim.c and turns its output into a position and rotation for every piece."""
import ctypes
import math
import random
import subprocess
from pathlib import Path

import numpy as np
from mathutils import Quaternion, Vector

HERE = Path(__file__).resolve().parent

# kind: (sphere radius, half length between two spheres; 0 for a round piece)
BODY = {
    "pepper": (0.092, 0.0),
    "coriander": (0.086, 0.0),
    "cardamom": (0.087, 0.105),
    "clove": (0.058, 0.1),
    "cumin": (0.043, 0.115),
    "fennel": (0.053, 0.1),
    "anise": (0.13, 0.0),
    "quill": (0.062, 0.2),
}


class World(ctypes.Structure):
    _fields_ = [(n, ctypes.c_float) for n in ("dish_x", "dish_y", "dish_r", "dish_base", "dish_rim", "jar_x", "jar_y", "jar_r", "jar_floor", "jar_top", "post_x", "post_y", "post_r", "post_top")]


def _library():
    out = HERE / "cache" / "sim.so"
    src = HERE / "sim.c"
    if not out.exists() or out.stat().st_mtime < src.stat().st_mtime:
        out.parent.mkdir(exist_ok=True)
        subprocess.run(["gcc", "-O3", "-march=native", "-ffast-math", "-shared", "-fPIC", str(src), "-o", str(out), "-lm"], check=True)
    return ctypes.CDLL(str(out))


class Drop:
    """
    pieces: list of dicts {kind, release (frame), start, velocity, axis (long direction, optional)}.
    After construction, `state(frame, i)` gives (location, quaternion) or None if the piece has not appeared yet.
    """

    def __init__(self, pieces, frames, gravity=12.0, fps=24, substeps=10, seed=3, **world):
        rnd = random.Random(seed)
        n = len(pieces)
        radius = np.array([BODY[p["kind"]][0] for p in pieces], np.float32)
        half = np.array([BODY[p["kind"]][1] for p in pieces], np.float32)
        release = np.array([p["release"] for p in pieces], np.int32)
        start = np.array([tuple(p["start"]) for p in pieces], np.float32)
        vel = np.array([tuple(p["velocity"]) for p in pieces], np.float32)
        axis = np.array([tuple(Vector(p.get("axis") or (rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized()) for p in pieces], np.float32)
        out = np.zeros((frames, n, 7), np.float32)
        w = World(**world)
        ptr = lambda a: a.ctypes.data_as(ctypes.c_void_p)
        _library().simulate(
            ctypes.c_int(n), ptr(radius), ptr(half), ptr(release), ptr(start), ptr(vel), ptr(axis),
            ctypes.c_int(frames), ctypes.c_int(substeps), ctypes.c_float(gravity), ctypes.c_float(fps), ctypes.byref(w), ptr(out),
        )  # fmt: skip
        self.out = out
        self.pieces = pieces
        self.quats = self._rotations(rnd, fps)

    def _rotations(self, rnd, fps):
        frames, n, _ = self.out.shape
        quats = [[None] * n for _ in range(frames)]
        for i, piece in enumerate(self.pieces):
            kind = piece["kind"]
            long = BODY[kind][1] > 0
            spin_axis = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized()
            spin = rnd.uniform(3, 9)
            rest = Quaternion((0, 0, 1), rnd.uniform(0, math.tau))
            base = Quaternion(spin_axis, rnd.uniform(0, math.tau))
            roll = rnd.uniform(0, math.tau)
            q = base.copy()
            last = None
            for f in range(frames):
                row = self.out[f, i]
                if row[6] < 0.5:
                    continue
                pos = Vector((float(row[0]), float(row[1]), float(row[2])))
                moving = 0.0 if last is None else (pos - last).length * fps
                if long:
                    d = Vector((float(row[3]), float(row[4]), float(row[5]))).normalized()
                    roll += min(moving, 4.0) * 0.06
                    q = d.to_track_quat("Z", "Y") @ Quaternion((0, 0, 1), roll)
                elif kind == "anise":
                    settle = max(0.0, min(1.0, 1 - moving / 1.2))
                    q = (Quaternion(spin_axis, spin * f / fps * min(1.0, moving)) @ base).slerp(rest, settle)
                elif last is not None:
                    step = pos - last
                    if step.length > 1e-5:  # round pieces roll as they travel
                        turn_axis = Vector((0, 0, 1)).cross(step)
                        if turn_axis.length > 1e-5:
                            q = Quaternion(turn_axis.normalized(), min(step.length / BODY[kind][0], 0.7) * 0.6) @ q
                quats[f][i] = q.copy()
                last = pos
        return quats

    def state(self, frame, i):
        row = self.out[frame, i]
        if row[6] < 0.5:
            return None
        return (float(row[0]), float(row[1]), float(row[2])), self.quats[frame][i]

    def place(self, objs, frame):
        """Put the Blender objects where their pieces are in this frame. A frame between two solver steps is the mean of both."""
        lo = int(math.floor(frame))
        k = frame - lo
        for i, o in enumerate(objs):
            a = self.state(lo, i)
            b = self.state(lo + 1, i) if k > 1e-6 and lo + 1 < self.out.shape[0] else None
            s = a if b is None else (b if a is None else None)
            if a and b:
                s = (tuple(x + (y - x) * k for x, y in zip(a[0], b[0])), a[1].slerp(b[1], k))
            o.hide_render = s is None
            if s:
                o.location = s[0]
                o.rotation_mode = "QUATERNION"
                o.rotation_quaternion = s[1]
