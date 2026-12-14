#!/usr/bin/env python
"""Render the site's pictures.

    python render/run.py test pour 0 30 63     a few frames of one animation, to check it
    python render/run.py anim pour jar         whole animations (skips frames already rendered)
    python render/run.py stills                every still photograph
    python render/run.py all
Then `python render/finish.py` turns the renders into the files in public/.
"""
import os
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
OUT = HERE / "out"

import lib as L  # noqa: E402

ANIMATIONS = ["pour", "spoon", "chai", "jar", "scoop", "tip", "stream"]


def scene(name):
    module = __import__(f"scene_{name}")
    return next(v for v in vars(module).values() if isinstance(v, type) and getattr(v, "name", None) == name)()


def animation(name, frames=None, folder=None):
    s = scene(name)
    film = bool(os.environ.get("FILM"))
    folder = folder or OUT / (f"{name}_film" if film else name)
    folder.mkdir(parents=True, exist_ok=True)
    wanted = frames if frames is not None else [i for i in range(s.count) if not (folder / f"{i:03d}.png").exists()]
    if not wanted:
        return
    s.build()
    if os.environ.get("DRAFT"):  # half size, for checking composition quickly
        L.bpy.context.scene.render.resolution_percentage = 50
    if film:  # 720 px, few samples, and a careful denoise: about 8 s a picture instead of 25 s
        sc = L.bpy.context.scene
        sc.render.resolution_percentage = 80
        sc.cycles.samples = 6
        sc.cycles.denoising_quality = "BALANCED"
        sc.cycles.denoising_prefilter = "ACCURATE"
    for i in wanted:
        start = time.time()
        s.pose(i)
        L.render(folder / f"{i:03d}.png")
        print(f"[{name}] frame {i} in {time.time() - start:.1f}s", flush=True)


def main():
    args = sys.argv[1:] or ["all"]
    if args[0] == "test":
        animation(args[1], [int(a) for a in args[2:]], OUT / "test" / args[1])
    elif args[0] == "anim":
        for name in args[1:] or ANIMATIONS:
            animation(name)
    elif args[0] == "stills":
        import stills

        stills.render_all(args[1:])
    else:
        import stills

        stills.render_all([])
        for name in ANIMATIONS:
            animation(name)


if __name__ == "__main__":
    main()
