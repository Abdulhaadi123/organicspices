"""Product photographs on a clear background with their own soft shadow, so the shop can stand them on any card colour:
each jar, each spice in a brass bowl with a close-up, the gift sets and the category covers (flat lays on stone)."""
import math
import os
import random
import time
from pathlib import Path

import bpy
from mathutils import Euler, Vector

import fill
import labels
import lib as L
import props
import scene_box
import pantry
from catalog import CONTAINER, JARS, SETS

pantry.register()

HERE = Path(__file__).resolve().parent
OUT = HERE / "out" / "stills"


def settings(w, h, samples=32, bounces=8, exposure=0.55):
    L.reset()
    L.setup_render(w, h, samples=samples, transparent=True, exposure=exposure)
    c = bpy.context.scene.cycles
    c.film_transparent_glass = True
    c.adaptive_threshold, c.max_bounces, c.transmission_bounces = 0.05, bounces, bounces
    if os.environ.get("DRAFT"):
        bpy.context.scene.render.resolution_percentage = 50
        global OUT
        OUT = HERE / "out" / "test" / "stills"
        OUT.mkdir(parents=True, exist_ok=True)


def make_jar(slug, location=(0.0, 0.0, 0.0), turn=0.0):
    """The product as it is sold: a glass jar, a kraft bag or a glass bottle, standing on z = 0."""
    name, _, band, form, content = JARS[slug]
    root = L.empty(f"jar_{slug}", location)
    root.rotation_euler = (0, 0, turn)
    container = CONTAINER.get(slug, "jar")
    if container == "pouch":
        props.pouch(labels.label(slug), band=band, parent=root)
    elif container == "bottle":
        props.bottle(props.liquid_mat(f"oil_{slug}", *content), parent=root)
        props.label(labels.label(slug), z0=0.42, z1=1.32, radius=props.BOTTLE_R, parent=root)
    else:
        props.jar(parent=root)
        if form == "whole":
            props.jar_contents(content, parent=root, seed=len(slug))
        elif form == "powder":
            props.jar_powder(*content, parent=root, seed=len(slug))
        elif form == "cream":
            props.jar_powder(*content, parent=root, seed=len(slug), material=props.cream_mat(f"cream_{slug}", *content), settle_k=0.45)
        else:
            props.jar_powder(*content, parent=root, seed=len(slug), material=props.liquid_mat(f"honey_{slug}", *content, glow=0.12), settle_k=0.0)
        props.label(labels.label(slug), parent=root)
        lid = props.lid("brass", parent=root)
        lid.location = (0, 0, 1.97)
    return root


def scatter_for(slug, count, spot, seed=4):
    _, _, _, form, content = JARS[slug]
    if form == "whole":
        fewer = {"cinnamon": 2, "chili": 2, "bay": 2, "anise": 3}.get(content, count)
        fill.loose(content, fewer, spot, seed=seed)
    elif form == "powder":
        m = L.powder_mat(f"loose_{slug}", *content)
        centre = spot(random.Random(seed))
        L.mound(0.42, 0.27, m, seed=seed, rings=60, around=120, location=(centre[0], centre[1], 0), lumps=1.3)
        L.grains(220, m, lambda r: (centre[0] + r.gauss(0, 0.34), centre[1] + r.gauss(0, 0.2), 0.008), seed=seed, size=0.013)


CAMERAS = {"jar": ((0, -9.2, 3.3), (0, 0, 1.12)), "pouch": ((0, -10.6, 3.9), (0, 0, 1.38)), "bottle": ((0, -9.6, 3.4), (0, 0, 1.2))}


def pack(slug):
    settings(720, 900)
    L.shadow_floor()
    make_jar(slug)
    form = JARS[slug][3]
    container = CONTAINER.get(slug, "jar")
    if form == "whole":
        big = JARS[slug][4] in ("cinnamon", "chili", "bay")
        if container == "jar" and JARS[slug][4] not in ("jaggery",):
            spot = (lambda r: (r.uniform(0.75, 1.05) * r.choice((-1, 1)), r.uniform(-1.0, -0.5))) if not big else (lambda r: (r.choice((-0.95, 0.95)), r.uniform(-1.0, -0.7)))
        else:
            spot = lambda r: (r.uniform(0.8, 1.15) * r.choice((-1, 1)), r.uniform(-1.1, -0.6))
        size = props.SIZE.get(JARS[slug][4], 0.2)
        scatter_for(slug, 7 if size >= 0.2 else min(150, int(7 * (0.2 / size) ** 1.5)), spot)
    elif form == "powder":
        scatter_for(slug, 0, lambda r: (1.05, -0.9))
    L.studio_light(target=(0, 0, 1.2))
    pos, tgt = CAMERAS[container]
    L.camera(pos, tgt, lens=85, fstop=2.0)
    L.render(OUT / f"pack-{slug}.png")


def bowl_scene(slug):
    _, _, _, form, content = JARS[slug]
    L.shadow_floor()
    r, d = 1.42, 0.66
    props.bowl(r, d)
    if form == "whole":
        col = props.CORE.get(content, "#1c120c")
        core = L.organic("bowl_core", stops=[(0.4, col), (0.62, col)], roughness=0.9, bump=0, vary=0)
        L.revolve("core", [(0.001, 0.1), (0.7 * r, 0.14), (0.86 * r, 0.55 * d), (0.001, 0.62 * d)], core, segments=64)
        big = content in ("cinnamon", "chili", "bay")
        fill.whole(content, 0.9 * r if not big else 0.7 * r, 0.52 * d if not big else 0.66 * d, 0.5 if not big else 0.46, seed=len(slug))
    elif form in ("cream", "liquid"):
        m = props.cream_mat(f"bowl_{slug}", *content) if form == "cream" else props.liquid_mat(f"bowl_{slug}", *content)
        top = 0.9 * d
        L.revolve("base", [(0.001, 0.12), (0.7 * r, 0.16), (0.9 * r, 0.7 * d), (0.935 * r, top), (0.001, top - 0.01)], m, segments=96)
        if form == "cream":
            L.mound(0.9 * r, 0.1, m, seed=len(slug), rings=60, around=160, location=(0, 0, top - 0.02), lumps=0.5)
        spoon = props.spoon()
        spoon.scale = (0.9,) * 3
        spoon.location = (0.24, -0.2, 0.92 if form == "cream" else 0.9)
        spoon.rotation_euler = (0.0, -0.2, 0.55)
    else:
        m = L.powder_mat(f"bowl_{slug}", *content)
        L.revolve("base", [(0.001, 0.12), (0.7 * r, 0.16), (0.9 * r, 0.7 * d)], m, segments=96)
        L.mound(0.905 * r, 0.52, m, seed=len(slug), rings=130, around=260, location=(0, 0, 0.69 * d), lumps=1.1)
        height = lambda x, y: 0.69 * d + 0.52 * max(0.0, 1 - (math.hypot(x, y) / (0.905 * r)) ** 1.35) ** 1.12
        L.grains(260, m, lambda rnd: (lambda x, y: (x, y, height(x, y) + 0.012))(rnd.gauss(0, 0.5), rnd.gauss(-0.15, 0.45)), seed=len(slug) + 1, size=0.012)
        spoon = props.spoon()
        spoon.scale = (0.9,) * 3
        spoon.location = (0.24, -0.2, 0.92)
        spoon.rotation_euler = (0.0, -0.2, 0.55)
    ring = lambda rnd: ((lambda a, k: (math.cos(a) * k, math.sin(a) * k))(rnd.uniform(-2.9, 0.35), rnd.uniform(1.8, 2.4)))
    if form == "whole":
        size = props.SIZE.get(content, 0.2)
        scatter_for(slug, 9 if size >= 0.2 else min(140, int(9 * (0.2 / size) ** 1.5)), ring)
    elif form == "powder":
        m = L.powder_mat(f"bowl_{slug}", *content)
        L.grains(380, m, lambda rnd: (rnd.gauss(1.55, 0.35), rnd.gauss(-1.15, 0.3), 0.008), size=0.014)
    L.studio_light(target=(0, 0, 0.6))


def bowl(slug):
    settings(720, 900, samples=28, bounces=4, exposure=0.4)
    bowl_scene(slug)
    cam = L.camera((0, -9.6, 8.6), (0, -0.1, 0.45), lens=70, fstop=1.4)
    L.render(OUT / f"bowl-{slug}.png")
    big = JARS[slug][4] in ("cinnamon", "chili", "bay", "anise")
    k = 1.55 if big else 1.0
    if JARS[slug][4] in pantry.KINDS:  # nuts are big and lentils small: stand the camera off to suit
        k = min(1.55, max(0.7, 0.55 + 2.6 * props.SIZE[JARS[slug][4]]))
    target = Vector((0.1, -0.15, 0.9))
    cam.location = target + Vector((0.6, -2.7, 2.3)) * k
    L.look_at(cam, target)
    cam.data.dof.focus_distance = (target - cam.location).length - 0.15
    cam.data.dof.aperture_fstop = 0.2
    L.render(OUT / f"macro-{slug}.png")


def jar_set(slug):
    members = SETS[slug]
    settings(720, 900)
    L.shadow_floor()
    spots = {
        3: [(0.0, 1.25), (-1.08, -0.35), (1.08, -0.35)],
        4: [(-1.45, 1.4), (0.5, 1.5), (-0.5, -0.35), (1.45, -0.35)],
        5: [(-1.9, 1.4), (0.0, 1.55), (1.9, 1.4), (-0.95, -0.35), (0.95, -0.35)],
    }[len(members)]
    for m, (x, y) in zip(members, spots):
        make_jar(m, (x, y, 0), turn=-x * 0.08)
    L.studio_light(target=(0, 0, 1.2), scale=1.2)
    dist = {3: 12.8, 4: 14.4, 5: 17.0}[len(members)]
    target = Vector((0, 0.35, 1.15))
    L.camera(target + Vector((0, -dist, dist * 0.5)), target, lens=85, fstop=2.2)
    L.render(OUT / f"set-{slug}.png")


def masala_box(_):
    settings(720, 900, bounces=4)
    L.shadow_floor()
    lid = scene_box.build_box()
    lid.location = (0.9, 3.6, 1.75)
    lid.rotation_euler = (math.radians(72), 0, math.radians(-8))
    L.studio_light(target=(0, 0, 0.6), scale=1.35)
    target = Vector((0, 0.9, 0.9))
    cam = L.camera(target + Vector((0, -12.6, 11.3)), target, lens=70, fstop=2.0)
    L.render(OUT / "set-masala-box.png")
    settings_w = bpy.context.scene.render
    settings_w.resolution_x, settings_w.resolution_y = 720, 900
    for part in (lid, *lid.children_recursive):  # the open lid would be cut off when seen from straight above
        part.hide_render = True
    target = Vector((0, 0, 0.5))
    cam.location = target + Vector((0, -2.6, 16.0))
    L.look_at(cam, target)
    cam.data.dof.use_dof = False
    L.render(OUT / "set-masala-box-top.png")


def category(name):
    """A flat lay seen from straight above, on the same stone and in the same daylight as the home page."""
    settings(800, 1000, samples=28, bounces=4 if name != "gifts" else 8, exposure=0.28)
    bpy.context.scene.render.film_transparent = False
    L.table()
    rnd = random.Random(len(name) * 7 + 1)

    def dish(slug, x, y, r, seed):
        _, _, _, form, content = JARS[slug]
        d = r * 0.46
        props.bowl(r, d, location=(x, y, 0))
        if form == "whole":
            col = props.CORE.get(content, "#1c120c")
            core = L.organic("cat_core", stops=[(0.4, col), (0.62, col)], roughness=0.9, bump=0, vary=0)
            L.revolve("core", [(0.001, 0.08), (0.7 * r, 0.11), (0.86 * r, 0.55 * d), (0.001, 0.62 * d)], core, segments=48).location = (x, y, 0)
            fill.whole(content, 0.9 * r, 0.52 * d, 0.4, seed=seed, centre=(x, y))
        elif form in ("cream", "liquid"):
            m = props.cream_mat(f"cat_{slug}", *content) if form == "cream" else props.liquid_mat(f"cat_{slug}", *content)
            top = 0.9 * d
            L.revolve("base", [(0.001, 0.1), (0.7 * r, 0.12), (0.9 * r, 0.7 * d), (0.935 * r, top), (0.001, top - 0.01)], m, segments=72).location = (x, y, 0)
            if form == "cream":
                L.mound(0.9 * r, 0.09, m, seed=seed, rings=60, around=140, location=(x, y, top - 0.02), lumps=0.5)
        else:
            m = L.powder_mat(f"cat_{slug}", *content)
            L.revolve("base", [(0.001, 0.1), (0.7 * r, 0.12), (0.9 * r, 0.7 * d)], m, segments=72).location = (x, y, 0)
            L.mound(0.905 * r, 0.46 * r, m, seed=seed, rings=90, around=180, location=(x, y, 0.69 * d), lumps=1.4)

    def loose(slug, count, x, y, spread, seed=1):
        """Pieces of a pantry food lying on the stone."""
        fill.loose(JARS[slug][4], count, lambda q: (x + q.gauss(0, spread), y + q.gauss(0, spread)), seed=seed)

    def strew(kind, count, x, y, spread):
        heights = {"pepper": 0.085, "cardamom": 0.09, "clove": 0.06, "anise": 0.055, "cinnamon": 0.12, "chili": 0.09, "bay": 0.04, "cumin": 0.03, "coriander": 0.07}
        for k in range(count):
            mesh = L.quill_mesh(k % 5 + 1, 1.35, 0.11) if kind == "cinnamon" else L.spice(kind, k)
            flat = 0.0 if kind in ("anise", "bay") else math.pi / 2
            L.instance(mesh, (x + rnd.gauss(0, spread), y + rnd.gauss(0, spread), heights[kind]), Euler((flat, 0, rnd.uniform(0, math.tau))).to_quaternion())

    if name == "whole":
        dish("green-cardamom", -1.05, 1.45, 1.35, 3)
        dish("black-pepper", 1.4, -0.05, 1.2, 4)
        dish("cloves", -0.8, -1.7, 1.12, 5)
        for k, (x, y, a) in enumerate([(1.75, 2.35, 0.5), (2.05, 2.1, 0.75)]):
            L.instance(L.quill_mesh(k + 1, 1.7, 0.13), (x, y, 0.13), Euler((math.pi / 2, 0, a)).to_quaternion())
        for k, (x, y) in enumerate([(1.35, -2.45), (2.3, -1.75), (-2.35, -0.1)]):
            L.instance(L.spice("anise", k), (x, y, 0.07), Euler((0, 0, k * 1.3)).to_quaternion(), 1.15)
        strew("cardamom", 5, 0.55, 2.0, 0.35)
        strew("pepper", 14, 0.4, -1.1, 0.45)
    elif name == "ground":
        dish("turmeric-powder", -0.85, 1.35, 1.5, 3)
        dish("red-chilli-powder", 1.35, -0.45, 1.3, 4)
        dish("coriander-powder", -1.05, -1.65, 1.15, 5)
        spoon = props.spoon()
        spoon.location = (1.3, 2.05, 0.2)
        spoon.rotation_euler = (0.0, -0.06, 0.5)
        m = L.powder_mat("cat_spoon", *JARS["turmeric-powder"][4])
        L.mound(0.42, 0.22, m, seed=6, rings=40, around=80, location=(1.3, 2.05, 0.2), lumps=0.8)
        L.grains(500, m, lambda r: (r.gauss(0.75, 0.3), r.gauss(1.7, 0.3), 0.008), size=0.012)
        strew("chili", 3, 1.35, -2.3, 0.3)
        strew("coriander", 16, 0.35, -2.1, 0.35)
    elif name == "blends":
        dish("garam-masala", 0.1, 0.1, 1.75, 8)
        strew("cinnamon", 2, -1.75, 2.15, 0.2)
        strew("anise", 4, 1.7, 1.95, 0.35)
        strew("cardamom", 11, -2.05, -0.55, 0.35)
        strew("clove", 18, 2.1, -0.7, 0.35)
        strew("pepper", 26, -0.7, -2.2, 0.38)
        strew("cumin", 60, 1.25, -2.15, 0.4)
        strew("bay", 2, 0.05, 2.55, 0.25)
    elif name == "dryfruits":
        dish("almonds", -0.75, 1.5, 1.55, 3)
        dish("pistachios", 1.45, -0.1, 1.2, 4)
        dish("dates", -1.0, -1.75, 1.15, 5)
        loose("walnuts", 4, 1.75, 2.15, 0.3, 6)
        loose("cashews", 7, 1.2, -2.35, 0.35, 7)
        loose("raisins", 18, -2.3, 0.1, 0.35, 8)
        loose("almonds", 4, 0.3, 0.2, 0.4, 9)
    elif name == "pulses":
        dish("masoor-daal", -0.85, 1.45, 1.5, 3)
        dish("kabuli-chana", 1.4, -0.1, 1.25, 4)
        dish("red-kidney-beans", -1.0, -1.75, 1.12, 5)
        loose("moong-daal", 40, 1.7, 2.1, 0.4, 6)
        loose("kala-chana", 12, 1.3, -2.35, 0.4, 7)
        loose("masoor-daal", 30, -2.3, -0.2, 0.35, 8)
    elif name == "ghee":
        dish("desi-ghee", -0.7, 1.4, 1.6, 3)
        dish("mustard-oil", 1.45, -0.2, 1.2, 4)
        dish("coconut-oil", -1.0, -1.75, 1.1, 5)
        spoon = props.spoon()
        spoon.location = (1.4, 2.3, 0.2)
        spoon.rotation_euler = (0.0, -0.06, 0.5)
        strew("cumin", 40, 1.2, -2.3, 0.35)
        strew("chili", 2, 2.2, 1.1, 0.2)
    elif name == "rice":
        dish("basmati-rice", -0.8, 1.45, 1.55, 3)
        dish("atta", 1.4, -0.1, 1.25, 4)
        dish("besan", -1.0, -1.75, 1.15, 5)
        loose("basmati-rice", 60, 1.7, 2.1, 0.45, 6)
        
    elif name == "tea":
        dish("black-tea", -0.8, 1.45, 1.55, 3)
        dish("jaggery", 1.4, -0.1, 1.2, 4)
        dish("honey", -1.0, -1.75, 1.15, 5)
        loose("green-tea", 30, 1.6, 2.2, 0.4, 6)
        loose("black-tea", 40, 1.3, -2.35, 0.4, 7)
        loose("jaggery", 3, -2.3, 0.1, 0.3, 8)
        strew("cardamom", 5, 0.4, 0.2, 0.4)
    else:  # gifts: three jars laid down side by side
        for k, (slug, x, tilt) in enumerate([("green-cardamom", -1.7, 0.07), ("turmeric-powder", 0.05, -0.03), ("cinnamon-quills", 1.8, 0.05)]):
            jar = make_jar(slug, (x, -1.05, 0.8))
            jar.rotation_euler = (math.radians(-90), tilt, 0)
        strew("anise", 3, -1.5, 2.2, 0.3)
        strew("cardamom", 6, 1.4, -2.3, 0.35)
        strew("clove", 9, -1.5, -2.25, 0.3)
        strew("cinnamon", 1, 1.4, 2.3, 0.1)
    L.window_light()
    cam = L.camera((0, 0, 20.0), (0, 0, 0.3), lens=100, fstop=None)
    L.render(OUT / f"cat-{name}.png")


def jobs():
    out = [("pack", s, f"pack-{s}") for s in JARS]
    out += [("set", s, f"set-{s}") for s in SETS]
    out.append(("box", "masala-box", "set-masala-box-top"))
    out += [("cat", c, f"cat-{c}") for c in ("whole", "ground", "blends", "gifts", "dryfruits", "pulses", "ghee", "rice", "tea")]
    out += [("bowl", s, f"macro-{s}") for s in JARS]
    return out


def render_all(only=()):
    """`only` limits the run to some kinds (pack, set, box, cat, bowl) or single slugs."""
    OUT.mkdir(parents=True, exist_ok=True)
    builders = {"pack": pack, "set": jar_set, "box": masala_box, "cat": category, "bowl": bowl}
    for kind, slug, last_file in jobs():
        if only and kind not in only and slug not in only and f"{kind}:{slug}" not in only:
            continue
        if (OUT / f"{last_file}.png").exists():
            continue
        start = time.time()
        builders[kind](slug)
        print(f"[still] {kind} {slug} in {time.time() - start:.1f}s", flush=True)
