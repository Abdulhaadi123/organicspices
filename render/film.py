"""Turns the film frames in render/out/<name>_film/ into what the home page plays:
public/film/<name>.mp4 (the looping video), <name>.webp (its first picture) and <name>-still.webp (for reduced motion).

    python render/film.py            every film that has all its frames
    python render/film.py pour jar   just those

The loop is closed here. The film rests on its first picture, plays, rests on its last, then dissolves back into the
first, so when the video starts over there is no jump. Rendering the frames: FILM=1 python render/run.py anim <names>
"""
import subprocess
import sys
from pathlib import Path

import cv2
from PIL import Image

HERE = Path(__file__).resolve().parent
OUT = HERE / "out"
FILMS = HERE.parent / "public" / "film"
FPS = 24
REST_FIRST, REST_LAST, DISSOLVE = 10, 14, 12  # pictures held at the start and the end, and pictures in the dissolve back
REST_LAST_FOR = {"spoon": 3, "scoop": 3, "stream": 3}  # the spoon is still pouring on its last picture, so it does not hold there
STILL_AT = {"pour": 0.55, "spoon": 0.7, "chai": 0.97, "jar": 0.95, "scoop": 0.72, "tip": 0.55, "stream": 0.78}  # which picture says the most, as a share of the film
COUNT = 84


def build(name, source=None, count=COUNT):
    files = sorted((Path(source) if source else OUT / f"{name}_film").glob("*.png"))
    if len(files) < (count if not source else 2):
        print(f"{name}: {len(files)} of {count} frames, skipped")
        return False
    frames = [cv2.imread(str(f)) for f in files]
    h, w = frames[0].shape[:2]
    first, last = frames[0], frames[-1]
    sequence = [first] * REST_FIRST + frames + [last] * REST_LAST_FOR.get(name, REST_LAST)
    for j in range(1, DISSOLVE + 1):  # never reaches the first picture: the video itself starts on it
        k = j / (DISSOLVE + 1)
        sequence.append(cv2.addWeighted(last, 1 - k, first, k, 0))
    FILMS.mkdir(parents=True, exist_ok=True)
    target = FILMS / f"{name}.mp4"
    encoder = subprocess.Popen(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{w}x{h}", "-r", str(FPS), "-i", "-", "-an",
         "-c:v", "libx264", "-preset", "slow", "-crf", "21", "-x264-params", "aq-mode=3",
         "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-pix_fmt", "yuv420p",
         "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", str(target)],
        stdin=subprocess.PIPE,
    )  # fmt: skip
    for picture in sequence:
        encoder.stdin.write(picture.tobytes())
    encoder.stdin.close()
    encoder.wait()
    rgb = lambda a: Image.fromarray(cv2.cvtColor(a, cv2.COLOR_BGR2RGB))
    rgb(first).save(FILMS / f"{name}.webp", "WEBP", quality=82, method=6)
    rgb(frames[round(STILL_AT[name] * (len(frames) - 1))]).save(FILMS / f"{name}-still.webp", "WEBP", quality=82, method=6)
    print(f"{name}: {len(sequence)} pictures, {len(sequence) / FPS:.1f} s, {target.stat().st_size / 1024:.0f} KB")
    return True


if __name__ == "__main__":
    args = sys.argv[1:]
    source = None
    if "--source" in args:  # a folder of frames in place of the film frames, to try the layout before a render is done
        k = args.index("--source")
        source = args[k + 1]
        del args[k : k + 2]
    for name in args or STILL_AT:
        build(name, source)
