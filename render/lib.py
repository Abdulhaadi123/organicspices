"""Spice, prop, material, light and camera builders for the Blender renders.

Every model is made in code, so the whole picture library can be re-rendered from source:
    pip install bpy numpy pillow      (Python 3.11)
    python render/run.py
One scene unit is about 3 cm.
"""
import math
import random

import bpy  # must come first: it provides bmesh and mathutils
import bmesh
from mathutils import Euler, Matrix, Quaternion, Vector, noise

TAU = math.tau

# --------------------------------------------------------------------------------------------- scene


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _MESHES.clear()
    _MATS.clear()
    return bpy.context.scene


def setup_render(width, height, samples=64, transparent=False, exposure=0.45, look="AgX - Medium High Contrast"):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    c = sc.cycles
    c.device = "CPU"
    c.samples = samples
    c.use_adaptive_sampling = True
    c.adaptive_threshold = 0.025
    c.adaptive_min_samples = 8
    c.use_denoising = True
    c.denoiser = "OPENIMAGEDENOISE"
    c.denoising_input_passes = "RGB_ALBEDO_NORMAL"
    c.max_bounces = 6
    c.diffuse_bounces = 2
    c.glossy_bounces = 4
    c.transmission_bounces = 6
    c.transparent_max_bounces = 12
    c.caustics_reflective = False
    c.caustics_refractive = False
    sc.render.resolution_x = width
    sc.render.resolution_y = height
    sc.render.resolution_percentage = 100
    sc.render.film_transparent = transparent
    sc.render.use_persistent_data = True
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA" if transparent else "RGB"
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = look
    sc.view_settings.exposure = exposure


def render(path):
    bpy.context.scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)


def link(obj, parent=None):
    bpy.context.scene.collection.objects.link(obj)
    if parent:
        obj.parent = parent
    return obj


def empty(name="group", location=(0, 0, 0)):
    o = bpy.data.objects.new(name, None)
    o.location = location
    return link(o)


def mesh_obj(name, verts, faces, material=None, smooth=True, parent=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.update()
    if smooth:
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    if material:
        me.materials.append(material)
    return link(bpy.data.objects.new(name, me), parent)


def instance(mesh, location=(0, 0, 0), rotation=None, scale=1.0, parent=None):
    o = bpy.data.objects.new(mesh.name, mesh)
    o.location = location
    if rotation is not None:
        o.rotation_mode = "QUATERNION"
        o.rotation_quaternion = rotation
    o.scale = (scale, scale, scale) if isinstance(scale, (int, float)) else scale
    return link(o, parent)


def random_quat(rnd):
    u1, u2, u3 = rnd.random(), rnd.random(), rnd.random()
    return Quaternion((math.sqrt(1 - u1) * math.sin(TAU * u2), math.sqrt(1 - u1) * math.cos(TAU * u2), math.sqrt(u1) * math.sin(TAU * u3), math.sqrt(u1) * math.cos(TAU * u3)))


def look_at(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()


# --------------------------------------------------------------------------------------------- materials


def lin(hex_color):
    """sRGB hex to the linear values Blender works in."""
    h = hex_color.lstrip("#")
    out = []
    for i in (0, 2, 4):
        c = int(h[i : i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (out[0], out[1], out[2], 1.0)


_MATS = {}


def _nodes(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    return m, nt, bsdf


def _noise(nt, coord, scale, detail=4.0, rough=0.6, stretch=None):
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = scale
    n.inputs["Detail"].default_value = detail
    n.inputs["Roughness"].default_value = rough
    if stretch:
        mapping = nt.nodes.new("ShaderNodeMapping")
        mapping.inputs["Scale"].default_value = stretch
        nt.links.new(coord, mapping.inputs["Vector"])
        nt.links.new(mapping.outputs["Vector"], n.inputs["Vector"])
    else:
        nt.links.new(coord, n.inputs["Vector"])
    return n


def organic(name, stops, scale=6.0, roughness=0.6, bump=0.25, bump_scale=30.0, vary=0.35, stretch=None, specular=0.4, sss=0.0, coat=0.0, ridge=0.0):
    """A natural surface: mottled colour, a little grain, and each piece slightly lighter or darker than its neighbour."""
    if name in _MATS:
        return _MATS[name]
    m, nt, bsdf = _nodes(name)
    tc = nt.nodes.new("ShaderNodeTexCoord").outputs["Object"]
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    els = ramp.color_ramp.elements
    while len(els) < len(stops):
        els.new(0.5)
    for el, (pos, col) in zip(els, stops):
        el.position = pos
        el.color = lin(col)
    patch = _noise(nt, tc, scale, 5.0, 0.62, stretch)
    nt.links.new(patch.outputs["Fac"], ramp.inputs["Fac"])
    info = nt.nodes.new("ShaderNodeObjectInfo")
    spread = nt.nodes.new("ShaderNodeMapRange")
    spread.inputs["To Min"].default_value = 1.0 - vary
    spread.inputs["To Max"].default_value = 1.0 + vary
    nt.links.new(info.outputs["Random"], spread.inputs["Value"])
    mul = nt.nodes.new("ShaderNodeVectorMath")
    mul.operation = "SCALE"
    nt.links.new(ramp.outputs["Color"], mul.inputs[0])
    nt.links.new(spread.outputs["Result"], mul.inputs["Scale"])
    colour = mul.outputs["Vector"]
    if ridge:
        geo = nt.nodes.new("ShaderNodeNewGeometry")
        edge = nt.nodes.new("ShaderNodeMapRange")
        edge.inputs["From Min"].default_value = 0.46
        edge.inputs["From Max"].default_value = 0.58
        edge.inputs["To Min"].default_value = 1.0 - ridge
        edge.inputs["To Max"].default_value = 1.0 + ridge * 1.6
        nt.links.new(geo.outputs["Pointiness"], edge.inputs["Value"])
        tone = nt.nodes.new("ShaderNodeVectorMath")
        tone.operation = "SCALE"
        nt.links.new(colour, tone.inputs[0])
        nt.links.new(edge.outputs["Result"], tone.inputs["Scale"])
        colour = tone.outputs["Vector"]
    nt.links.new(colour, bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Specular IOR Level"].default_value = specular
    if coat:
        bsdf.inputs["Coat Weight"].default_value = coat
        bsdf.inputs["Coat Roughness"].default_value = 0.2
    if sss:
        bsdf.inputs["Subsurface Weight"].default_value = sss
        bsdf.inputs["Subsurface Scale"].default_value = 0.05
    if bump:
        grain = _noise(nt, tc, bump_scale, 3.0, 0.7, stretch)
        b = nt.nodes.new("ShaderNodeBump")
        b.inputs["Strength"].default_value = bump
        b.inputs["Distance"].default_value = 0.03
        nt.links.new(grain.outputs["Fac"], b.inputs["Height"])
        nt.links.new(b.outputs["Normal"], bsdf.inputs["Normal"])
    _MATS[name] = m
    return m


def metal(name, color, roughness=0.25, wear=0.14, scratches=True, tarnish=1.0):
    """Brass or steel with uneven polish and fine scratches, so it never looks like plastic."""
    if name in _MATS:
        return _MATS[name]
    m, nt, bsdf = _nodes(name)
    tc = nt.nodes.new("ShaderNodeTexCoord").outputs["Object"]
    bsdf.inputs["Metallic"].default_value = 1.0
    patch = _noise(nt, tc, 1.6, 6.0, 0.65)
    rr = nt.nodes.new("ShaderNodeMapRange")
    rr.inputs["From Min"].default_value = 0.3
    rr.inputs["From Max"].default_value = 0.72
    rr.inputs["To Min"].default_value = max(0.02, roughness - wear / 2)
    rr.inputs["To Max"].default_value = roughness + wear
    nt.links.new(patch.outputs["Fac"], rr.inputs["Value"])
    nt.links.new(rr.outputs["Result"], bsdf.inputs["Roughness"])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    base = lin(color)
    els = ramp.color_ramp.elements
    els[0].position, els[0].color = 0.36, (base[0] * (1 - 0.38 * tarnish), base[1] * (1 - 0.45 * tarnish), base[2] * (1 - 0.55 * tarnish), 1)
    els[1].position, els[1].color = 0.6, base
    stain = _noise(nt, tc, 2.4, 7.0, 0.7)
    nt.links.new(stain.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    if scratches:
        lines = _noise(nt, tc, 14.0, 2.0, 0.5, stretch=(1.0, 1.0, 22.0))
        b = nt.nodes.new("ShaderNodeBump")
        b.inputs["Strength"].default_value = 0.06
        b.inputs["Distance"].default_value = 0.02
        nt.links.new(lines.outputs["Fac"], b.inputs["Height"])
        nt.links.new(b.outputs["Normal"], bsdf.inputs["Normal"])
    _MATS[name] = m
    return m


def glass(name="glass", tint=(0.97, 0.985, 0.98, 1.0), roughness=0.015):
    if name in _MATS:
        return _MATS[name]
    m, nt, bsdf = _nodes(name)
    bsdf.inputs["Base Color"].default_value = tint
    bsdf.inputs["Transmission Weight"].default_value = 1.0
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["IOR"].default_value = 1.46
    # let light through for shadows, so what is inside the glass stays bright
    out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    mix = nt.nodes.new("ShaderNodeMixShader")
    path = nt.nodes.new("ShaderNodeLightPath")
    clear = nt.nodes.new("ShaderNodeBsdfTransparent")
    clear.inputs["Color"].default_value = (0.9, 0.92, 0.92, 1)
    nt.links.new(path.outputs["Is Shadow Ray"], mix.inputs["Fac"])
    nt.links.new(bsdf.outputs["BSDF"], mix.inputs[1])
    nt.links.new(clear.outputs["BSDF"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    _MATS[name] = m
    return m


def image_mat(name, path, roughness=0.55):
    m, nt, bsdf = _nodes(name)
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(str(path))
    tex.extension = "CLIP"
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = roughness
    tc = nt.nodes.new("ShaderNodeTexCoord").outputs["Object"]
    paper = _noise(nt, tc, 55.0, 3.0, 0.7)
    b = nt.nodes.new("ShaderNodeBump")
    b.inputs["Strength"].default_value = 0.12
    b.inputs["Distance"].default_value = 0.02
    nt.links.new(paper.outputs["Fac"], b.inputs["Height"])
    nt.links.new(b.outputs["Normal"], bsdf.inputs["Normal"])
    return m


SPICE_MATERIALS = {
    "pepper": dict(stops=[(0.3, "#1a120d"), (0.52, "#382418"), (0.72, "#6c4c33")], scale=11, roughness=0.55, bump=0.6, bump_scale=34, vary=0.45, ridge=0.55),
    "cardamom": dict(stops=[(0.32, "#667232"), (0.5, "#8a9647"), (0.72, "#bcae68")], scale=5.5, roughness=0.74, bump=0.42, bump_scale=34, vary=0.3, stretch=(1, 1, 0.22), ridge=0.22),
    "cumin": dict(stops=[(0.3, "#53381a"), (0.5, "#936e34"), (0.72, "#c29d5a")], scale=14, roughness=0.58, bump=0.35, bump_scale=45, vary=0.3, stretch=(1, 1, 0.15), ridge=0.3),
    "fennel": dict(stops=[(0.3, "#605f28"), (0.52, "#97964c"), (0.74, "#c4b671")], scale=14, roughness=0.62, bump=0.35, bump_scale=45, vary=0.25, stretch=(1, 1, 0.15), ridge=0.3),
    "coriander": dict(stops=[(0.3, "#7a5329"), (0.52, "#ad844b"), (0.74, "#d3b177")], scale=9, roughness=0.66, bump=0.45, bump_scale=40, vary=0.28, ridge=0.35),
    "clove": dict(stops=[(0.3, "#240e07"), (0.52, "#512112"), (0.74, "#874022")], scale=12, roughness=0.48, bump=0.65, bump_scale=38, vary=0.35, ridge=0.45),
    "cinnamon": dict(stops=[(0.32, "#3a1709"), (0.5, "#74361a"), (0.66, "#9c5a2c"), (0.8, "#b88050")], scale=7, roughness=0.74, bump=0.95, bump_scale=19, vary=0.18, stretch=(1, 1, 0.09), ridge=0.25),
    "anise": dict(stops=[(0.3, "#2c1309"), (0.52, "#632f16"), (0.74, "#99572d")], scale=9, roughness=0.55, bump=0.7, bump_scale=30, vary=0.25, ridge=0.35),
    "anise_seed": dict(stops=[(0.35, "#6e3b12"), (0.65, "#b8762e")], scale=3, roughness=0.12, bump=0.0, vary=0.2, specular=0.6),
    "chili": dict(stops=[(0.3, "#2a0301"), (0.52, "#690a04"), (0.76, "#a32408")], scale=3.2, roughness=0.4, bump=0.6, bump_scale=11, vary=0.3, stretch=(1, 1, 0.3), coat=0.12, ridge=0.45),
    "chili_stem": dict(stops=[(0.35, "#5c4a1e"), (0.65, "#9c8344")], scale=8, roughness=0.72, bump=0.5, vary=0.2),
    "bay": dict(stops=[(0.3, "#3a431b"), (0.55, "#676f31"), (0.76, "#8f8749")], scale=3, roughness=0.52, bump=0.3, bump_scale=18, vary=0.2),
}


def spice_mat(kind):
    return organic(kind, **SPICE_MATERIALS[kind])


# --------------------------------------------------------------------------------------------- spice meshes

_MESHES = {}


def _finish(name, bm, material_names, smooth=True):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for mat_name in material_names:
        me.materials.append(spice_mat(mat_name))
    if smooth:
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    me.update()
    return me


def _tube(bm, length, segments, around, shape, material=0):
    """A closed tube along Z. `shape(t, a)` returns (radius, x offset, y offset) for t in 0..1 and angle a."""
    rings = []
    for j in range(segments + 1):
        t = j / segments
        ring = []
        for i in range(around):
            a = TAU * i / around
            r, ox, oy = shape(t, a)
            ring.append(bm.verts.new((math.cos(a) * r + ox, math.sin(a) * r + oy, (t - 0.5) * length)))
        rings.append(ring)
    for j in range(segments):
        for i in range(around):
            f = bm.faces.new((rings[j][i], rings[j][(i + 1) % around], rings[j + 1][(i + 1) % around], rings[j + 1][i]))
            f.material_index = material
    for ring, flip in ((rings[0], True), (rings[-1], False)):
        f = bm.faces.new(list(reversed(ring)) if flip else ring)
        f.material_index = material
    return rings


def _pepper(seed):
    rnd = random.Random(seed)
    off = Vector((rnd.uniform(-40, 40), rnd.uniform(-40, 40), rnd.uniform(-40, 40)))
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=5, radius=1.0)
    for v in bm.verts:
        p = v.co.normalized()
        warp = Vector((noise.noise(p * 2.1 + off), noise.noise(p * 2.1 + off * 1.7), noise.noise(p * 2.1 - off))) * 0.35
        d = noise.voronoi((p + warp) * 2.5 + off)[0]
        edge = max(0.0, 1.0 - (d[1] - d[0]) / 0.32)  # raised wrinkles between sunken cells
        r = 0.9 + 0.15 * edge**1.6 + 0.04 * noise.noise(p * 2.0 + off) + 0.022 * noise.noise(p * 9.0 + off)
        v.co = p * r * 0.095
    return _finish(f"pepper{seed}", bm, ["pepper"])


def _cardamom(seed):
    rnd = random.Random(seed)
    off = rnd.uniform(0, 50)
    bend = rnd.uniform(-0.012, 0.012)
    fat = rnd.uniform(0.9, 1.1)

    def shape(t, a):
        body = max(0.0, math.sin(math.pi * (0.025 + t * 0.95))) ** 0.72
        lobes = 1 + 0.085 * math.cos(3 * a)
        ribs = 1 + 0.016 * math.cos(a * 17 + noise.noise(Vector((math.cos(a), math.sin(a), t + off))) * 1.1)
        shrivel = 1 + 0.085 * noise.noise(Vector((math.cos(a) * 2.5, math.sin(a) * 2.5, t * 6 + off))) + 0.028 * noise.noise(Vector((math.cos(a) * 8, math.sin(a) * 8, t * 15 + off)))
        beak = 0.35 + 0.65 * min(1.0, (1 - t) * 9)
        return 0.098 * fat * body * lobes * ribs * shrivel * beak + 0.004, bend * math.sin(t * math.pi) * 4, 0

    bm = bmesh.new()
    _tube(bm, 0.43, 48, 105, shape)
    tip = bmesh.ops.create_cone(bm, cap_ends=True, segments=8, radius1=0.014, radius2=0.008, depth=0.036)["verts"]
    for v in tip:
        v.co.z -= 0.226
    return _finish(f"cardamom{seed}", bm, ["cardamom"])


def _seed(kind, seed, length, radius, ridges, depth, curve):
    rnd = random.Random(seed)
    off = rnd.uniform(0, 50)
    curve *= rnd.uniform(0.5, 1.4)
    length *= rnd.uniform(0.9, 1.12)

    def shape(t, a):
        body = max(0.0, math.sin(math.pi * (0.03 + t * 0.94))) ** 0.8
        rib = 1 + depth * math.cos(a * ridges) + 0.05 * noise.noise(Vector((math.cos(a) * 3, math.sin(a) * 3, t * 7 + off)))
        return radius * body * rib + 0.002, curve * (math.sin(t * math.pi) - 0.6), 0

    bm = bmesh.new()
    _tube(bm, length, 22, ridges * 6, shape)
    return _finish(f"{kind}{seed}", bm, [kind])


def _coriander(seed):
    rnd = random.Random(seed)
    off = Vector((rnd.uniform(-9, 9), rnd.uniform(-9, 9), rnd.uniform(-9, 9)))
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=5, radius=1.0)
    for v in bm.verts:
        p = v.co.normalized()
        a = math.atan2(p.y, p.x)
        rib = 0.045 * math.cos(a * 10 + 0.6 * noise.noise(p * 3 + off)) * (1 - p.z * p.z)
        tip = 0.14 * max(0.0, abs(p.z) - 0.93) / 0.07
        v.co = p * (1 + rib + tip + 0.03 * noise.noise(p * 4 + off)) * 0.088
        v.co.z *= 1.06
    return _finish(f"coriander{seed}", bm, ["coriander"])


def _clove(seed):
    rnd = random.Random(seed)
    off = rnd.uniform(0, 50)
    lean = rnd.uniform(-0.018, 0.018)

    def stem(t, a):
        r = 0.026 + 0.03 * t**1.7
        square = 1 + 0.09 * math.cos(4 * a)
        wr = 1 + 0.09 * noise.noise(Vector((math.cos(a) * 4, math.sin(a) * 4, t * 9 + off)))
        return r * square * wr * (0.45 + 0.55 * min(1.0, t * 12)), lean * math.sin(t * math.pi), 0

    bm = bmesh.new()
    _tube(bm, 0.30, 26, 28, stem)
    # the round bud
    ball = bmesh.ops.create_icosphere(bm, subdivisions=3, radius=0.058)["verts"]
    for v in ball:
        p = v.co.normalized()
        v.co = p * 0.056 * (1 + 0.1 * noise.noise(p * 3 + Vector((off, 0, 0)))) + Vector((0, 0, 0.19))
    # four hooked sepals round it
    for k in range(4):
        a0 = TAU * k / 4 + rnd.uniform(-0.2, 0.2)
        rings = []
        for j in range(9):
            t = j / 8
            reach = 0.036 + 0.062 * math.sin(t * math.pi * 0.72)
            centre = Vector((math.cos(a0) * reach, math.sin(a0) * reach, 0.14 + 0.11 * t))
            r = 0.027 * (1 - t) ** 0.7 + 0.002
            ring = [bm.verts.new(centre + Vector((math.cos(b) * r, math.sin(b) * r, 0))) for b in (TAU * i / 8 for i in range(8))]
            rings.append(ring)
        for j in range(8):
            for i in range(8):
                bm.faces.new((rings[j][i], rings[j][(i + 1) % 8], rings[j + 1][(i + 1) % 8], rings[j + 1][i]))
        bm.faces.new(rings[-1])
    return _finish(f"clove{seed}", bm, ["clove"])


def _cinnamon(seed, length=1.5, radius=0.13):
    """A quill: a strip of bark rolled in from both edges."""
    rnd = random.Random(seed)
    off = rnd.uniform(0, 50)
    thick = radius * 0.14
    steps = 150
    turns = rnd.uniform(1.7, 2.2)

    def spiral(t):
        a = t * turns * TAU
        r = radius * (1.0 - 0.36 * t)
        return r, a

    outline = []
    for i in range(steps + 1):
        r, a = spiral(i / steps)
        outline.append((r * math.cos(a), r * math.sin(a)))
    for i in range(steps, -1, -1):
        r, a = spiral(i / steps)
        outline.append(((r - thick) * math.cos(a), (r - thick) * math.sin(a)))

    bm = bmesh.new()
    n = len(outline)
    cuts = 46
    rings = []
    for j in range(cuts + 1):
        t = j / cuts
        z = (t - 0.5) * length
        ring = []
        for i, (x, y) in enumerate(outline):
            k = 1 + 0.09 * noise.noise(Vector((x * 14 + off, y * 14, z * 2.5))) + 0.06 * noise.noise(Vector((x * 55, y * 55 + off, z * 3))) + 0.025 * noise.noise(Vector((x * 90 + off, y * 90, z * 22)))
            ragged = 0.035 * noise.noise(Vector((x * 25, y * 25, off))) if j in (0, cuts) else 0.0
            ring.append(bm.verts.new((x * k, y * k, z + ragged)))
        rings.append(ring)
    for j in range(cuts):
        for i in range(n):
            bm.faces.new((rings[j][i], rings[j][(i + 1) % n], rings[j + 1][(i + 1) % n], rings[j + 1][i]))
    for ring, flip in ((rings[0], False), (rings[-1], True)):
        for i in range(steps):
            quad = (ring[i], ring[i + 1], ring[n - 2 - i], ring[n - 1 - i])
            bm.faces.new(quad if not flip else tuple(reversed(quad)))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = _finish(f"cinnamon{seed}_{length:.2f}", bm, ["cinnamon"], smooth=False)
    me.set_sharp_from_angle(angle=math.radians(38))
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    return me


def _anise(seed, radius=0.36):
    rnd = random.Random(seed)
    bm = bmesh.new()
    for k in range(8):
        length = radius * rnd.uniform(0.84, 1.06)
        angle = TAU * k / 8 + rnd.uniform(-0.08, 0.08)
        rot = Matrix.Rotation(angle, 3, "Z")
        off = rnd.uniform(0, 50)
        around, along = 32, 28
        rings = []
        for j in range(along + 1):
            s = j / along  # 0 at the centre of the star, 1 at the tip
            width = radius * 0.2 * (1 - 0.82 * s**2.4) * (0.45 + 0.55 * min(1.0, s * 2.4))
            height = radius * 0.17 * (1 - 0.7 * s**2)
            ring = []
            for i in range(around):
                b = TAU * i / around
                y = math.cos(b) * width
                z = math.sin(b) * height
                if z > 0:  # the pod splits along the top
                    gape = max(0.0, 1 - abs(y) / (width * 0.62)) * math.sin(math.pi * min(1.0, s * 1.12))
                    z -= height * 1.05 * gape
                rough = 1 + 0.11 * noise.noise(Vector((s * 9 + off, y * 40, z * 40)))
                x = s * length + 0.01
                z_lift = radius * 0.12 * s**3
                ring.append(bm.verts.new(rot @ Vector((x, y * rough, z * rough + z_lift))))
            rings.append(ring)
        for j in range(along):
            for i in range(around):
                bm.faces.new((rings[j][i], rings[j + 1][i], rings[j + 1][(i + 1) % around], rings[j][(i + 1) % around]))
        bm.faces.new(rings[-1])
        # the glossy seed sitting in the split
        verts = bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1.0)["verts"]
        centre = Vector((length * 0.45, 0, radius * 0.035))
        for v in verts:
            p = v.co.copy()
            v.co = rot @ (centre + Vector((p.x * radius * 0.12, p.y * radius * 0.07, p.z * radius * 0.055)))
        for f in {f for v in verts for f in v.link_faces}:
            f.material_index = 1
    return _finish(f"anise{seed}", bm, ["anise", "anise_seed"])


def _chili(seed):
    rnd = random.Random(seed)
    off = rnd.uniform(0, 50)
    bend = rnd.uniform(0.07, 0.2) * rnd.choice((-1, 1))
    length = rnd.uniform(1.25, 1.65)

    def body(t, a):
        r = 0.135 * (1 - t) ** 0.55 * (0.5 + 0.5 * min(1.0, t * 7)) + 0.006
        crease = 1 + 0.34 * noise.noise(Vector((math.cos(a) * 1.7 + off, math.sin(a) * 1.7, t * 5.5))) + 0.17 * noise.noise(Vector((math.cos(a) * 4.5, math.sin(a) * 4.5 + off, t * 15))) - 0.1 * abs(noise.noise(Vector((math.cos(a) * 9 + off, math.sin(a) * 9, t * 7))))
        flat = 1 - 0.34 * abs(math.sin(a))
        return r * crease * flat, bend * math.sin(t * math.pi * 1.2), 0.03 * math.sin(t * 7 + off)

    bm = bmesh.new()
    _tube(bm, length, 80, 48, body)

    def stalk(t, a):
        return 0.018 + 0.05 * max(0.0, 1 - t * 3.2) ** 2, 0.1 * t * t, 0

    rings = _tube(bm, 0.34, 18, 14, stalk, material=1)
    for ring in rings:
        for v in ring:
            v.co.z = -length / 2 - (v.co.z + 0.17) + 0.02
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _finish(f"chili{seed}", bm, ["chili", "chili_stem"])


def _bay(seed):
    rnd = random.Random(seed)
    length = rnd.uniform(1.2, 1.5)
    off = rnd.uniform(0, 30)
    bm = bmesh.new()
    nu, nv = 60, 24
    grid = []
    for j in range(nu + 1):
        t = j / nu
        half = 0.28 * math.sin(math.pi * min(1.0, t**0.85)) ** 0.9 * (1 - 0.25 * t) + 0.004
        row = []
        for i in range(nv + 1):
            u = i / nv * 2 - 1
            rib = 0.012 * math.exp(-((u * 9) ** 2))
            vein = 0.004 * math.cos((t * 14 - abs(u) * 4) * TAU / 2) * (1 - abs(u))
            curl = 0.07 * u * u * (1 + noise.noise(Vector((t * 3 + off, u, 0)))) + 0.05 * math.sin(t * 3 + off) * t
            row.append(bm.verts.new((u * half, (t - 0.5) * length, rib + vein + curl)))
        grid.append(row)
    for j in range(nu):
        for i in range(nv):
            bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
    return _finish(f"bay{seed}", bm, ["bay"])


_BUILDERS = {
    "pepper": _pepper,
    "cardamom": _cardamom,
    "cumin": lambda s: _seed("cumin", s, 0.34, 0.036, 7, 0.17, 0.022),
    "fennel": lambda s: _seed("fennel", s, 0.31, 0.052, 6, 0.2, 0.02),
    "coriander": _coriander,
    "clove": _clove,
    "cinnamon": _cinnamon,
    "anise": _anise,
    "chili": _chili,
    "bay": _bay,
}
VARIANTS = {"pepper": 7, "cardamom": 6, "cumin": 8, "fennel": 8, "coriander": 6, "clove": 6, "cinnamon": 5, "anise": 4, "chili": 5, "bay": 4}


def spice(kind, i):
    """The i-th variant of a spice. Meshes are built once and instanced."""
    n = i % VARIANTS[kind]
    key = (kind, n)
    if key not in _MESHES:
        _MESHES[key] = _BUILDERS[kind](n + 1)
    return _MESHES[key]


def quill_mesh(seed, length, radius):
    key = ("quill", seed, length, radius)
    if key not in _MESHES:
        _MESHES[key] = _cinnamon(seed, length, radius)
    return _MESHES[key]


# --------------------------------------------------------------------------------------------- powder


def powder_mat(name, base, light, dark):
    # real powder is nearly one colour: soft patches of tone, with the grain coming from light on its surface
    def toward(a, b, k):
        return "#" + "".join(f"{round(int(a[i:i + 2], 16) * (1 - k) + int(b[i:i + 2], 16) * k):02x}" for i in (1, 3, 5))

    return organic(name, stops=[(0.34, toward(dark, base, 0.55)), (0.5, base), (0.68, toward(light, base, 0.55))], scale=7, roughness=0.94, bump=1.0, bump_scale=72, vary=0.0, specular=0.16)


def mound(radius, height, material, seed=1, rings=150, around=300, parent=None, location=(0, 0, 0), lumps=1.0, sink=0.0):
    """A heap of ground spice: a soft cone with clumps and grain. With `sink` its skirt runs just under the table, so the
    edge is where the powder meets the stone and not a second surface lying on it."""
    rnd = random.Random(seed)
    off = Vector((rnd.uniform(-9, 9), rnd.uniform(-9, 9), 0))
    verts, faces = [], []
    for j in range(rings + 1):
        rho = j / rings
        for i in range(around):
            a = TAU * i / around
            wob = 1 + 0.07 * noise.noise(Vector((math.cos(a) * 2.2, math.sin(a) * 2.2, 0)) + off) * rho
            x, y = math.cos(a) * rho * radius * wob, math.sin(a) * rho * radius * wob
            h = height * max(0.0, 1 - rho**1.35) ** 1.12
            p = Vector((x, y, 0))
            h += lumps * (1 - rho * 0.6) * (0.07 * noise.noise(p * 2.4 + off) + 0.035 * noise.noise(p * 6.5 + off) + 0.014 * noise.noise(p * 17 + off))
            h += 0.006 * noise.noise(p * 43 + off)
            if sink:
                verts.append((x, y, h - sink if j < rings else -2 * sink))
            else:
                verts.append((x, y, max(0.002, h) if j < rings else 0.0))
    for j in range(rings):
        for i in range(around):
            a, b = j * around + i, j * around + (i + 1) % around
            faces.append((a, a + around, b + around, b))
    o = mesh_obj("mound", verts, faces, material, parent=parent)
    o.location = location
    return o


def grains(count, material, place, seed=3, size=0.012, parent=None):
    """Loose specks of powder. `place(rnd)` returns where each one sits."""
    rnd = random.Random(seed)
    meshes = []
    for k in range(4):
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1.0)
        for v in bm.verts:
            v.co *= 1 + rnd.uniform(-0.35, 0.35)
        me = bpy.data.meshes.new(f"grain{k}")
        bm.to_mesh(me)
        bm.free()
        me.materials.append(material)
        meshes.append(me)
    out = []
    for i in range(count):
        out.append(instance(meshes[i % 4], place(rnd), random_quat(rnd), size * rnd.uniform(0.4, 1.8), parent=parent))
    return out


# --------------------------------------------------------------------------------------------- props


def revolve(name, profile, material, segments=128, parent=None, deform=None, closed=False):
    """Spin an (r, z) profile round the Z axis."""
    verts, faces = [], []
    rows = len(profile)
    for i in range(segments):
        a = TAU * i / segments
        for r, z in profile:
            v = Vector((math.cos(a) * r, math.sin(a) * r, z))
            if deform:
                v = deform(v, a, r, z)
            verts.append(v)
    for i in range(segments):
        n = (i + 1) % segments
        for j in range(rows - 1):
            faces.append((i * rows + j, n * rows + j, n * rows + j + 1, i * rows + j + 1))
    return mesh_obj(name, verts, faces, material, parent=parent)


def smooth_profile(points, steps=6):
    """Catmull-Rom through the profile points, so lathe shapes have soft curves."""
    pts = [points[0], *points, points[-1]]
    out = []
    for i in range(1, len(pts) - 2):
        p0, p1, p2, p3 = (Vector((q[0], q[1])) for q in pts[i - 1 : i + 3])
        for s in range(steps):
            t = s / steps
            v = 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t**3)
            out.append((max(0.0005, v.x), v.y))
    out.append(points[-1])
    return out


def torus_arc(name, major, minor, material, a0=0.0, a1=TAU, seg=96, ring=20, parent=None):
    verts, faces = [], []
    full = abs(a1 - a0 - TAU) < 1e-5
    n = seg if full else seg + 1
    for i in range(n):
        a = a0 + (a1 - a0) * i / seg
        for j in range(ring):
            b = TAU * j / ring
            r = major + math.cos(b) * minor
            verts.append((math.cos(a) * r, math.sin(a) * r, math.sin(b) * minor))
    for i in range(seg):
        k = (i + 1) % n
        for j in range(ring):
            faces.append((i * ring + j, k * ring + j, k * ring + (j + 1) % ring, i * ring + (j + 1) % ring))
    return mesh_obj(name, verts, faces, material, parent=parent)


def table(z=0.0, size=400):
    """The pale limestone every scene stands on."""
    m = organic("limestone", stops=[(0.3, "#d3c4ab"), (0.5, "#dfd3bd"), (0.74, "#e9e0cf")], scale=0.75, roughness=0.82, bump=0.32, bump_scale=13, vary=0.0, specular=0.22)
    return mesh_obj("table", [(-size, -size, z), (size, -size, z), (size, size, z), (-size, size, z)], [(0, 1, 2, 3)], m, smooth=False)


def window_light():
    """Soft sun from a window at the upper left, with a pale room around it."""
    world("#efe9df", 0.5)
    sun = bpy.data.lights.new("sun", "SUN")
    sun.energy = 3.3
    sun.angle = math.radians(11)
    sun.color = (1.0, 0.93, 0.82)
    o = bpy.data.objects.new("sun", sun)
    o.rotation_euler = (math.radians(-33), math.radians(-34), 0)
    link(o)


def shadow_floor(z=0.0, size=60):
    o = mesh_obj("catcher", [(-size, -size, z), (size, -size, z), (size, size, z), (-size, size, z)], [(0, 1, 2, 3)], None, smooth=False)
    o.is_shadow_catcher = True
    return o


# --------------------------------------------------------------------------------------------- light and camera


def world(color="#0d0805", strength=1.0):
    w = bpy.data.worlds.new("w")
    bpy.context.scene.world = w
    w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs["Color"].default_value = lin(color)
    bg.inputs["Strength"].default_value = strength


def area(location, power, size, color=(1, 1, 1), target=(0, 0, 0), size_y=None, spread=180.0):
    light = bpy.data.lights.new("area", "AREA")
    light.energy = power
    light.color = color
    light.size = size
    if size_y:
        light.shape = "RECTANGLE"
        light.size_y = size_y
    light.spread = math.radians(spread)
    o = bpy.data.objects.new("area", light)
    o.location = location
    link(o)
    look_at(o, target)
    return o


def studio_light(target=(0, 0, 0.8), scale=1.0):
    """Bright, soft light for product photographs."""
    world("#e9e4dc", 0.62)
    s = scale
    area((-4.5 * s, -4.0 * s, 5.5 * s), 330 * s * s, 3.5 * s, (1.0, 0.95, 0.88), target)
    area((5.0 * s, -1.0 * s, 2.5 * s), 110 * s * s, 1.2 * s, (1.0, 0.98, 0.95), target, size_y=5.0 * s)
    area((3.0 * s, 4.5 * s, 4.5 * s), 220 * s * s, 1.6 * s, (1.0, 0.9, 0.78), target)


def camera(location, target, lens=70.0, fstop=None, focus=None, shift=(0.0, 0.0)):
    cam = bpy.data.cameras.new("cam")
    cam.lens = lens
    cam.sensor_width = 36
    cam.shift_x, cam.shift_y = shift
    o = bpy.data.objects.new("cam", cam)
    o.location = location
    link(o)
    look_at(o, target)
    bpy.context.scene.camera = o
    if fstop:
        cam.dof.use_dof = True
        cam.dof.focus_distance = focus or (Vector(target) - Vector(location)).length
        cam.dof.aperture_fstop = fstop
    return o
