"""The hand-made objects: brass pail, glass jar, spoon, clay cup, masala box and bowls."""
import math
import random

import bpy
from mathutils import Euler, Matrix, Vector, noise

import lib as L

TAU = math.tau

# --------------------------------------------------------------------------------------------- brass pail

PAIL_RIM = (1.04, 1.74)  # radius, height of the pouring lip


def pail_radius(z):
    """Outer wall radius of the pail at height z."""
    return 0.83 + (min(1.62, max(0.08, z)) - 0.08) / 1.54 * 0.235


def pail():
    """A hammered brass bucket. Returns (root, handle): move the root to pose it, turn the handle about Y."""
    brass = L.metal("brass", "#d9ac5c", roughness=0.24, wear=0.2)
    inner = L.metal("brass_inner", "#b4883f", roughness=0.42, wear=0.2)
    polished = L.metal("brass_polish", "#e6bd70", roughness=0.15, wear=0.08)
    wood = L.organic("handle_wood", stops=[(0.35, "#2a1308"), (0.55, "#57290f"), (0.72, "#7d4720")], scale=5, roughness=0.34, bump=0.2, vary=0.0, stretch=(1, 1, 0.1), coat=0.3)
    root = L.empty("pail")

    wall = [(pail_radius(0.08 + i / 90 * 1.54), 0.08 + i / 90 * 1.54) for i in range(91)]
    outer = [(0.001, 0.0), (0.74, 0.0), (0.795, 0.012), (0.822, 0.04), *wall, (1.092, 1.655), (1.118, 1.7), (1.108, 1.742), (1.07, 1.757), (1.037, 1.742), (1.025, 1.705)]

    def hammer(v, a, r, z):
        if z < 0.14 or z > 1.56 or r < 0.5:
            return v
        step = 0.135
        row = z / step
        dent = 0.0
        for j in (math.floor(row), math.ceil(row)):
            marks = 46
            turn = a / TAU * marks - (j % 2) * 0.5 + 0.18 * noise.noise(Vector((j * 3.1, math.floor(a / TAU * marks) * 1.7, 0)))
            du = (turn - round(turn)) * (TAU * r / marks)
            dv = (row - j) * step
            dent = max(dent, max(0.0, 1 - (du * du + dv * dv) / 0.082**2))
        k = (r - 0.016 * dent**0.8) / r
        return Vector((v.x * k, v.y * k, v.z))

    L.revolve("pail_outer", outer, brass, segments=460, parent=root, deform=hammer)
    L.revolve("pail_inner", [(1.025, 1.705), (0.98, 1.4), (0.79, 0.11), (0.73, 0.07), (0.001, 0.07)], inner, segments=160, parent=root)
    for z in (0.17, 1.5):
        band = L.torus_arc("band", pail_radius(z) + 0.008, 0.027, polished, seg=200, ring=14, parent=root)
        band.location.z = z

    for side in (1, -1):
        r = pail_radius(1.56)
        ear = L.revolve("ear", [(0.001, 0), (0.13, 0), (0.135, 0.02), (0.11, 0.045), (0.06, 0.05), (0.055, 0.085), (0.03, 0.1), (0.001, 0.102)], polished, segments=40, parent=root)
        ear.location = (0, side * (r - 0.004), 1.55)
        ear.rotation_euler = (-side * math.pi / 2, 0, 0)

    handle = L.empty("handle")
    handle.parent = root
    handle.location = (0, 0, 1.55)
    reach = pail_radius(1.56) + 0.075
    arc = L.torus_arc("handle_wire", reach, 0.033, brass, a0=0, a1=math.pi, seg=90, ring=14, parent=handle)
    arc.rotation_euler = (math.pi / 2, 0, math.pi / 2)
    grip = L.revolve("grip", [(0.001, -0.3), (0.062, -0.3), (0.09, -0.24), (0.098, 0), (0.09, 0.24), (0.062, 0.3), (0.001, 0.3)], wood, segments=40, parent=handle)
    grip.location = (0, 0, reach)
    grip.rotation_euler = (math.pi / 2, 0, 0)
    return root, handle


# --------------------------------------------------------------------------------------------- glass jar

JAR_R = 0.78
JAR_H = 1.85  # top of the straight wall
JAR_TOP = 2.16  # lip


def jar(parent=None):
    _SHAPES.clear()  # meshes are rebuilt after every scene reset
    g = L.glass()
    outer = [(0.001, 0.0), (0.66, 0.0), (0.745, 0.02), (JAR_R, 0.1), (JAR_R, 0.9), (JAR_R, JAR_H - 0.12), (0.765, JAR_H), (0.7, JAR_H + 0.09), (0.655, JAR_H + 0.14), (0.66, JAR_TOP - 0.05), (0.672, JAR_TOP), (0.655, JAR_TOP + 0.012), (0.625, JAR_TOP)]
    inner = [(0.625, JAR_TOP), (0.615, JAR_H + 0.14), (0.66, JAR_H + 0.07), (0.725, JAR_H - 0.03), (0.74, JAR_H - 0.14), (0.74, 0.9), (0.74, 0.16), (0.7, 0.09), (0.6, 0.065), (0.001, 0.065)]
    return L.revolve("jar", L.smooth_profile(outer, 4) + L.smooth_profile(inner, 4)[1:], g, segments=144, parent=parent)


def lid(style="brass", parent=None):
    """The jar lid, with its underside at z = 0."""
    if style == "brass":
        m = L.metal("lid_brass", "#c9a05a", roughness=0.3, wear=0.12)
    elif style == "black":
        m = L.metal("lid_black", "#2b2723", roughness=0.36, wear=0.1)
    else:
        m = L.organic("lid_wood", stops=[(0.35, "#5c3315"), (0.52, "#8e5a2c"), (0.72, "#b98a52")], scale=4, roughness=0.42, bump=0.2, vary=0.0, stretch=(1, 0.12, 1), coat=0.2)
    profile = [(0.001, 0.0), (0.67, 0.0), (0.712, 0.012), (0.72, 0.045), (0.72, 0.28), (0.706, 0.318), (0.66, 0.34), (0.6, 0.345), (0.001, 0.35)]

    def knurl(v, a, r, z):
        if 0.07 < z < 0.25 and r > 0.7:
            k = 1 + 0.006 * (1 if math.sin(a * 150) > 0 else -1)
            return Vector((v.x * k, v.y * k, v.z))
        return v

    return L.revolve("lid", profile, m, segments=600, parent=parent, deform=knurl)


def label(texture_path, z0=0.5, z1=1.4, sweep=142.0, full=250.0, parent=None, radius=None):
    """A paper label wrapped round the front of the jar (the front faces -Y)."""
    m = L.image_mat("label", texture_path, roughness=0.62)
    segs, rows = 120, 2
    a_mid = -math.pi / 2
    half = math.radians(sweep) / 2
    verts, faces, uvs = [], [], []
    r = (radius or JAR_R) + 0.006
    for i in range(segs + 1):
        a = a_mid - half + 2 * half * i / segs
        for j in range(rows):
            verts.append((math.cos(a) * r, math.sin(a) * r, z0 + (z1 - z0) * j / (rows - 1)))
    for i in range(segs):
        a, b = i * rows, (i + 1) * rows
        faces.append((a, b, b + 1, a + 1))
        crop = sweep / full  # show the middle of the artwork so the spice stays visible at the sides
        u0, u1 = 0.5 + (i / segs - 0.5) * crop, 0.5 + ((i + 1) / segs - 0.5) * crop
        uvs.append([(u0, 0), (u1, 0), (u1, 1), (u0, 1)])
    o = L.mesh_obj("label_band", verts, faces, m, parent=parent)
    layer = o.data.uv_layers.new(name="UVMap")
    for poly, quad in zip(o.data.polygons, uvs):
        for k, li in enumerate(poly.loop_indices):
            layer.data[li].uv = quad[k]
    return o


_SHAPES = {}


def _inside(mesh, x, y, z, q, scale, limit=0.728):
    """Pulls a piece towards the middle until none of it pokes through the glass."""
    pts = _SHAPES.get(mesh.name)
    if pts is None:
        pts = _SHAPES[mesh.name] = [v.co.copy() for v in mesh.vertices][::3]
    turned = [(q @ p) * scale for p in pts]
    for _ in range(3):
        worst = max(math.hypot(x + p.x, y + p.y) for p in turned)
        r = math.hypot(x, y)
        if worst <= limit or r < 1e-4:
            break
        k = max(0.0, r - (worst - limit)) / r
        x, y = x * k, y * k
    return x, y, z


SIZE = {"pepper": 0.15, "cardamom": 0.17, "cumin": 0.09, "fennel": 0.11, "coriander": 0.15, "clove": 0.14, "cinnamon": 0.0, "anise": 0.38, "chili": 0.0, "bay": 0.0}
CORE = {"pepper": "#241811", "cardamom": "#5c6a2b", "cumin": "#6d4f24", "fennel": "#6c6a2e", "coriander": "#80592c", "clove": "#2c1209", "anise": "#3a1a0c", "cinnamon": "#3a1a0c", "chili": "#3a0a04", "bay": "#3a431b"}
ELONG = {"cumin", "fennel", "cardamom", "clove"}  # long pieces that tumble about in a jar


def jar_contents(kind, fill=1.72, seed=5, parent=None):
    """Whole spice packed against the glass (only the layers you can see are real pieces)."""
    rnd = random.Random(seed)
    size = SIZE[kind]
    out = []
    core_col = CORE[kind]
    if kind == "cinnamon":
        for i in range(34):
            r = math.sqrt(rnd.random()) * 0.6
            a = rnd.random() * TAU
            length = rnd.uniform(1.35, 1.7)
            tilt = Euler((rnd.uniform(-0.07, 0.07), rnd.uniform(-0.07, 0.07), rnd.uniform(0, TAU))).to_quaternion()
            out.append(L.instance(L.quill_mesh(i % 5 + 1, 1.55, 0.095), (math.cos(a) * r, math.sin(a) * r, 0.08 + length / 2), tilt, (1, 1, length / 1.55), parent=parent))
        return out
    if kind in ("chili", "bay"):
        for i in range(46 if kind == "chili" else 60):
            r = math.sqrt(rnd.random()) * (0.52 if kind == "chili" else 0.5)
            a = rnd.random() * TAU
            lean = Euler((math.pi / 2 if kind == "bay" else 0.0, 0, 0)).to_quaternion()  # leaves stand on end
            tilt = Euler((rnd.uniform(-0.2, 0.2), rnd.uniform(-0.2, 0.2), rnd.uniform(0, TAU))).to_quaternion()
            z = rnd.uniform(0.72, fill - 0.68)
            mesh, turn, size_k = L.spice(kind, i), tilt @ lean, rnd.uniform(0.86, 1.0)
            out.append(L.instance(mesh, _inside(mesh, math.cos(a) * r, math.sin(a) * r, z, turn, size_k), turn, size_k, parent=parent))
        return out
    core = L.organic(f"core_{kind}", stops=[(0.4, core_col), (0.65, core_col)], roughness=0.9, bump=0, vary=0)
    L.revolve("core", [(0.001, 0.08), (0.58, 0.08), (0.6, fill - 0.2), (0.001, fill - 0.1)], core, segments=48, parent=parent)
    dense = size > 0.25 and kind != "anise"
    step = size * (0.78 if kind != "anise" else 0.55) * (0.74 if dense else 1.0)
    z = 0.07 + size * 0.45
    i = 0
    while z < fill:
        top = z > fill - step * 2.2
        for ring_r in ((0.74 - size * 0.5, 0.74 - size * 1.35, 0.74 - size * 2.15) if dense else (0.74 - size * 0.5, 0.74 - size * 1.35)) if not top else [0.74 - size * 0.5 - k * step for k in range(int((0.74 - size * 0.5) / step) + 1)]:
            if ring_r <= 0.02:
                continue
            n = max(1, int(TAU * ring_r / step))
            for k in range(n):
                a = TAU * k / n + rnd.uniform(-0.5, 0.5) * step / ring_r + z * 7
                rr = ring_r + rnd.uniform(-0.3, 0.1) * size
                q = L.random_quat(rnd)
                if kind in ELONG:
                    q = Euler((rnd.uniform(-1.6, 1.6), rnd.uniform(-1.6, 1.6), rnd.uniform(0, TAU))).to_quaternion()
                if kind == "anise":
                    q = (Euler((0, 0, a + math.pi / 2)).to_matrix() @ Euler((math.pi / 2 + rnd.uniform(-0.5, 0.5), rnd.uniform(-1, 1), 0)).to_matrix()).to_quaternion()
                    rr = min(rr, 0.62)
                zz = z + rnd.uniform(-0.55, 0.55) * step
                mesh, size_k = L.spice(kind, i), rnd.uniform(0.9, 1.06)
                out.append(L.instance(mesh, _inside(mesh, math.cos(a) * rr, math.sin(a) * rr, zz, q, size_k), q, size_k, parent=parent))
                i += 1
        z += step * (0.82 if kind != "anise" else 0.7)
    return out


def jar_powder(base, light, dark, fill=1.7, parent=None, seed=2, material=None, settle_k=1.0):
    """Ground spice settled in the jar, with a soft uneven top. `material` swaps in ghee or honey; `settle_k` 0 gives a level top."""
    m = material or L.powder_mat(f"jar_powder_{base}", base, light, dark)
    off = Vector((seed * 3.1, seed, 0))

    def settle(v, a, r, z):
        if z > fill - 0.25:
            v = Vector((v.x, v.y, v.z + settle_k * (0.09 * noise.noise(Vector((v.x * 2.2, v.y * 2.2, 0)) + off) + 0.02 * noise.noise(Vector((v.x * 9, v.y * 9, 0)) + off))))
        return v

    profile = [(0.001, 0.07), (0.6, 0.07), (0.715, 0.1), (0.736, 0.18)]
    profile += [(0.737, 0.18 + (fill - 0.2) * i / 40) for i in range(1, 41)]
    profile += [(0.737 - 0.737 * i / 30, fill - 0.02 + 0.06 * math.sin(math.pi / 2 * i / 30)) for i in range(1, 31)]
    return L.revolve("powder_fill", profile, m, segments=200, parent=parent, deform=settle)


# --------------------------------------------------------------------------------------------- bowls, spoon, cup


def bowl(radius=1.0, depth=0.46, material=None, parent=None, location=(0, 0, 0)):
    """A small turned bowl standing on z = 0."""
    m = material or L.metal("bowl_brass", "#cfa056", roughness=0.28, wear=0.18)
    r, d = radius, depth
    outer = [(0.001, 0.0), (r * 0.6, 0.0), (r * 0.68, 0.02), (r * 0.86, d * 0.36), (r * 0.985, d * 0.86), (r * 1.03, d * 0.97), (r * 1.025, d * 1.03), (r * 0.99, d * 1.045), (r * 0.955, d), (r * 0.9, d * 0.72), (r * 0.76, d * 0.34), (r * 0.52, d * 0.16), (0.001, d * 0.14)]
    o = L.revolve("bowl", L.smooth_profile(outer, 5), m, segments=128, parent=parent)
    o.location = location
    return o


def spoon(parent=None):
    """A long brass spoon; the bowl is centred on the origin and the handle runs towards +X."""
    brass = L.metal("spoon_brass", "#d6aa5e", roughness=0.2, wear=0.14)
    root = L.empty("spoon")
    if parent:
        root.parent = parent
    nr, nt = 40, 96
    verts, faces = [], []

    def shell(drop, shrink):
        base = len(verts)
        for j in range(nr + 1):
            rho = max(0.004, j / nr) * shrink
            for i in range(nt):
                a = TAU * i / nt
                x = math.cos(a) * rho * 0.62
                y = math.sin(a) * rho * 0.44 * (1 - 0.1 * math.cos(a))
                z = -0.2 * (1 - rho**2.1) - drop
                verts.append((x, y, z))
        return base

    top = shell(0.0, 1.0)
    under = shell(0.035, 1.012)
    for j in range(nr):
        for i in range(nt):
            n = (i + 1) % nt
            a, b = top + j * nt + i, top + j * nt + n
            faces.append((a, a + nt, b + nt, b))
            c, d = under + j * nt + i, under + j * nt + n
            faces.append((c, d, d + nt, c + nt))
    for i in range(nt):
        n = (i + 1) % nt
        faces.append((top + nr * nt + i, under + nr * nt + i, under + nr * nt + n, top + nr * nt + n))
    L.mesh_obj("spoon_bowl", verts, faces, brass, parent=root)

    segs, ring = 90, 24
    verts, faces = [], []
    for j in range(segs + 1):
        t = j / segs
        x = 0.56 + t * 2.3
        z = -0.015 + 0.34 * math.sin(t * math.pi * 0.55) * t**0.4
        wide = 0.06 + 0.075 * max(0.0, (t - 0.55) / 0.45) ** 1.4 - 0.02 * math.sin(t * math.pi)
        thick = 0.035
        if t > 0.97:
            wide *= max(0.15, (1 - t) / 0.03) ** 0.5
        for i in range(ring):
            a = TAU * i / ring
            verts.append((x, math.cos(a) * wide, z + math.sin(a) * thick))
    for j in range(segs):
        for i in range(ring):
            n = (i + 1) % ring
            faces.append((j * ring + i, (j + 1) * ring + i, (j + 1) * ring + n, j * ring + n))
    faces.append([i for i in range(ring)])
    faces.append([segs * ring + i for i in reversed(range(ring))])
    L.mesh_obj("spoon_handle", verts, faces, brass, parent=root)
    return root


def kulhad(parent=None, location=(0, 0, 0)):
    """An unglazed clay cup with the rings left by the potter's wheel."""
    clay = L.organic("clay", stops=[(0.34, "#7a3318"), (0.52, "#a34f27"), (0.7, "#c07040")], scale=2.6, roughness=0.86, bump=0.75, bump_scale=38, vary=0.0, specular=0.25)
    tea = L.organic("chai", stops=[(0.4, "#9a5f30"), (0.62, "#c08a52")], scale=2.2, roughness=0.12, bump=0.05, bump_scale=8, vary=0.0, specular=0.5)

    def rings(v, a, r, z):
        k = 1 + 0.007 * math.sin(z * 52) + 0.006 * noise.noise(Vector((v.x * 4, v.y * 4, v.z * 4)))
        return Vector((v.x * k, v.y * k, v.z))

    outer = [(0.001, 0.0), (0.46, 0.0), (0.52, 0.04), (0.57, 0.3), (0.66, 0.85), (0.755, 1.28), (0.79, 1.4), (0.8, 1.45), (0.77, 1.49), (0.725, 1.45), (0.69, 1.3), (0.6, 0.8), (0.5, 0.22), (0.001, 0.2)]
    o = L.revolve("kulhad", L.smooth_profile(outer, 9), clay, segments=180, parent=parent, deform=rings)
    o.location = location
    liquid = L.revolve("tea", [(0.001, 1.2), (0.35, 1.2), (0.62, 1.203), (0.676, 1.225)], tea, segments=96, parent=parent)
    liquid.location = location
    return o


# --------------------------------------------------------------------------------------------- masala box

DABBA_R = 2.1


def dabba():
    """A round steel masala box with seven cups. Returns (root, lid root, cup centres)."""
    steel = L.metal("steel", "#cdc9c2", roughness=0.24, wear=0.08, tarnish=0.16)
    brushed = L.metal("steel_brushed", "#bdb9b1", roughness=0.36, wear=0.08, tarnish=0.2)
    root = L.empty("dabba")
    R = DABBA_R
    shell = [(0.001, 0.0), (R - 0.08, 0.0), (R - 0.015, 0.03), (R, 0.1), (R, 0.74), (R + 0.025, 0.775), (R + 0.015, 0.805), (R - 0.03, 0.8), (R - 0.05, 0.77), (R - 0.055, 0.1), (R - 0.12, 0.07), (0.001, 0.065)]
    L.revolve("dabba_body", shell, steel, segments=220, parent=root)
    cup_r = 0.63
    centres = [(0.0, 0.0)] + [(math.cos(TAU * i / 6 + math.pi / 6) * 1.34, math.sin(TAU * i / 6 + math.pi / 6) * 1.34) for i in range(6)]
    for x, y in centres:
        cup = [(0.001, 0.12), (cup_r - 0.1, 0.12), (cup_r - 0.04, 0.15), (cup_r - 0.02, 0.22), (cup_r, 0.69), (cup_r + 0.022, 0.715), (cup_r + 0.008, 0.735), (cup_r - 0.022, 0.725), (cup_r - 0.04, 0.68), (cup_r - 0.055, 0.24), (cup_r - 0.11, 0.19), (0.001, 0.185)]
        o = L.revolve("cup", cup, brushed, segments=96, parent=root)
        o.location = (x, y, 0)

    lid_root = L.empty("dabba_lid")
    lid_profile = [(R + 0.045, -0.2), (R + 0.062, -0.17), (R + 0.05, 0.05), (R + 0.02, 0.1), (R - 0.08, 0.125), (R - 0.3, 0.13), (R - 0.34, 0.15), (0.6, 0.158), (0.26, 0.16), (0.2, 0.2), (0.14, 0.215), (0.12, 0.3), (0.2, 0.36), (0.19, 0.42), (0.1, 0.455), (0.001, 0.46)]
    L.revolve("lid_top", lid_profile, steel, segments=220, parent=lid_root)
    L.revolve("lid_under", [(R + 0.045, -0.2), (R + 0.015, -0.19), (R - 0.02, 0.04), (R - 0.1, 0.085), (0.001, 0.12)], brushed, segments=160, parent=lid_root)
    return root, lid_root, centres


# --------------------------------------------------------------------------------------------- pouch and bottle


def _glow(m, colour, strength):
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Emission Color"].default_value = L.lin(colour)
    b.inputs["Emission Strength"].default_value = strength
    return m


def cream_mat(name, base, light, dark):
    """Ghee or coconut oil set solid: soft, a little grainy, and lit from within."""
    if name in L._MATS:
        return L._MATS[name]
    m = L.organic(name, stops=[(0.34, dark), (0.52, base), (0.7, light)], scale=6, roughness=0.3, bump=0.22, bump_scale=70, vary=0.0, specular=0.5, sss=0.5, coat=0.4)
    return _glow(m, base, 0.12)


def liquid_mat(name, base, light, dark, glow=0.16):
    """Honey or cooking oil in a jar or bottle: clear amber, deep where it is thick and bright where it is thin, with a
    hard gloss on top. Its colour follows the angle you look at it, which is what light through a liquid does."""
    if name in L._MATS:
        return L._MATS[name]
    m, nt, bsdf = L._nodes(name)
    lw = nt.nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.38
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    els = ramp.color_ramp.elements
    els.new(0.5)
    for el, (pos, col) in zip(els, [(0.0, light), (0.55, base), (1.0, dark)]):
        el.position = pos
        el.color = L.lin(col)
    nt.links.new(lw.outputs["Facing"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = glow
    bsdf.inputs["Roughness"].default_value = 0.03
    bsdf.inputs["Coat Weight"].default_value = 1.0
    bsdf.inputs["Coat Roughness"].default_value = 0.02
    bsdf.inputs["Specular IOR Level"].default_value = 0.8
    L._MATS[name] = m
    return m


def _kraft():
    return L.organic("kraft", stops=[(0.3, "#bb9764"), (0.55, "#cdab7a"), (0.76, "#dcc190")], scale=40, roughness=0.82, bump=0.22, bump_scale=140, vary=0.0, specular=0.2)


POUCH = dict(w=1.8, d=0.82, h=2.95)


def pouch_depth(u, v):
    """Half thickness of the bag at (across u in -1..1, up v in 0..1): full at the foot, flat where it is sealed."""
    belly = max(0.0, 1 - abs(u) ** 2.3) ** 0.6
    g = (1.0 + 0.2 * math.sin(math.pi * min(1.0, v / 0.62))) * (1 - smooth(0.58, 0.93, v))
    return POUCH["d"] / 2 * belly * g + 0.012


def smooth(a, b, x):
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def _sheet(name, material, side, nu, nv, v0, v1, u_range=(-1.0, 1.0), lift=0.0, uv=None, parent=None, seed=3):
    """One face of the bag: a grid over (u, v), pushed out by the bag's thickness and a little paper crinkle."""
    off = Vector((seed, seed * 2.1, 0))
    verts, faces = [], []
    for j in range(nv + 1):
        v = v0 + (v1 - v0) * j / nv
        for i in range(nu + 1):
            u = u_range[0] + (u_range[1] - u_range[0]) * i / nu
            half_w = POUCH["w"] / 2 * (1 - 0.14 * smooth(0.3, 0.93, v))
            crinkle = (0.012 + 0.03 * smooth(0.45, 0.9, v)) * noise.noise(Vector((u * 2.6, v * 6, 0)) + off) + 0.004 * noise.noise(Vector((u * 9, v * 20, 0)) + off)
            y = side * (pouch_depth(u, v) + crinkle * (1 - smooth(0.7, 0.95, v)) + lift)
            verts.append((u * half_w, y, v * POUCH["h"]))
    for j in range(nv):
        for i in range(nu):
            a = j * (nu + 1) + i
            f = (a, a + 1, a + nu + 2, a + nu + 1)
            faces.append(f if side < 0 else tuple(reversed(f)))
    o = L.mesh_obj(name, verts, faces, material, parent=parent)
    if uv:
        layer = o.data.uv_layers.new(name="UVMap")
        for poly in o.data.polygons:
            for li in poly.loop_indices:
                co = o.data.vertices[o.data.loops[li].vertex_index].co
                layer.data[li].uv = uv(co)
    return o


def pouch(label_path, band="#7a5a2a", parent=None):
    """A stand-up kraft paper bag with its top folded over and taped, a paper band printed on the front."""
    kraft = _kraft()
    h, w = POUCH["h"], POUCH["w"]
    for side, nm in ((-1, "front"), (1, "back")):
        _sheet(f"bag_{nm}", kraft, side, 60, 70, 0.0, 0.93, parent=parent)
    # flat base
    base = L.revolve("bag_base", [(0.001, 0.0), (1.0, 0.0)], kraft, segments=64, parent=parent)
    base.scale = (w / 2 * 0.985, POUCH["d"] / 2 * 1.03, 1.0)
    # the band
    m = L.image_mat("bag_label", label_path, roughness=0.62)
    u0, u1, v0, v1 = -0.84, 0.84, 0.3, 0.3 + (w * 0.84 / 2.14) / h
    _sheet("bag_label", m, -1, 40, 8, v0, v1, u_range=(u0, u1), lift=0.006, uv=lambda co: (0.5 + co.x / (0.84 * w / 2) * 0.284, (co.z / h - v0) / (v1 - v0)), parent=parent)
    # the fold: a thick rolled strip across the top, with a coloured tape on it
    fold_w = w * 0.86
    fold = L.mesh_obj("bag_fold", *_box(fold_w, 0.2, 0.34, bevel=0.08), kraft, parent=parent)
    fold.location = (0, 0, h * 0.93 + 0.08)
    fold.rotation_euler = (0.04, 0, 0)
    tape = L.mesh_obj("bag_tape", *_box(fold_w * 1.01, 0.236, 0.075, bevel=0.012), L.organic(f"tape_{band}", stops=[(0.4, band), (0.6, band)], roughness=0.55, bump=0, vary=0), parent=parent)
    tape.location = (0, 0, h * 0.93 + 0.08)
    tape.rotation_euler = (0.04, 0, 0)
    return base


def _box(sx, sy, sz, bevel=0.03, nb=5):
    """A rounded block as (verts, faces)."""
    verts, faces = [], []
    n = 4 * nb
    ring = []
    for k in range(n):
        a = TAU * k / n
        # superellipse in the xy plane
        c, s = math.cos(a), math.sin(a)
        e = 0.35
        x = math.copysign(abs(c) ** e, c) * sx / 2
        y = math.copysign(abs(s) ** e, s) * sy / 2
        ring.append((x, y))
    levels = [(-sz / 2, 0.82), (-sz / 2 + bevel, 1.0), (sz / 2 - bevel, 1.0), (sz / 2, 0.82)]
    for z, k in levels:
        for x, y in ring:
            verts.append((x * k, y * k, z))
    for j in range(len(levels) - 1):
        for i in range(n):
            a, b = j * n + i, j * n + (i + 1) % n
            faces.append((a, b, b + n, a + n))
    verts.append((0, 0, -sz / 2))
    verts.append((0, 0, sz / 2))
    lo, hi = len(verts) - 2, len(verts) - 1
    for i in range(n):
        faces.append((lo, (i + 1) % n, i))
        faces.append((hi, 3 * n + i, 3 * n + (i + 1) % n))
    return verts, faces


BOTTLE_R = 0.64
BOTTLE_H = 2.45


def bottle(liquid, cap="black", fill=1.78, parent=None):
    """A round glass bottle with a shoulder and a short neck. `liquid` is a material for what is inside."""
    g = L.glass()
    outer = [(0.001, 0.0), (BOTTLE_R - 0.12, 0.0), (BOTTLE_R - 0.02, 0.03), (BOTTLE_R, 0.14), (BOTTLE_R, 1.55), (BOTTLE_R - 0.06, 1.85), (0.34, 2.1), (0.255, 2.2), (0.245, 2.42), (0.265, 2.46), (0.255, 2.485)]
    inner = [(0.225, 2.485), (0.225, 2.2), (0.31, 2.05), (BOTTLE_R - 0.1, 1.8), (BOTTLE_R - 0.06, 1.55), (BOTTLE_R - 0.06, 0.2), (BOTTLE_R - 0.14, 0.09), (0.001, 0.08)]
    L.revolve("bottle_glass", L.smooth_profile(outer, 4) + L.smooth_profile(inner, 4)[1:], g, segments=128, parent=parent)
    # what is inside: up to the shoulder, with a flat top
    L.revolve("bottle_liquid", [(0.001, 0.09), (BOTTLE_R - 0.15, 0.1), (BOTTLE_R - 0.065, 0.22), (BOTTLE_R - 0.062, 1.5), (BOTTLE_R - 0.1, 1.76), (0.001, fill if fill > 1.76 else 1.76)], liquid, segments=96, parent=parent)
    m = L.metal("cap_black", "#2b2723", roughness=0.34, wear=0.08) if cap == "black" else L.metal("cap_brass", "#c9a05a", roughness=0.3, wear=0.12)
    cap_profile = [(0.001, 0.0), (0.285, 0.0), (0.3, 0.02), (0.3, 0.38), (0.285, 0.4), (0.001, 0.402)]

    def ridges(v, a, r, z):
        if 0.05 < z < 0.34 and r > 0.28:
            k = 1 + 0.01 * (1 if math.sin(a * 60) > 0 else -1)
            return Vector((v.x * k, v.y * k, v.z))
        return v

    c = L.revolve("bottle_cap", cap_profile, m, segments=240, parent=parent, deform=ridges)
    c.location = (0, 0, 2.43)
    return c
