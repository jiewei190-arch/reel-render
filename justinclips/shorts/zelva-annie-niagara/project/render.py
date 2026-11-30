"""Ken Burns + 2-layer-free parallax-less render with word-synced yellow captions, grain, vignette.
render.py picks.json out.mp4 [width]   (picks: {shot_id: image_path})"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

S = Path(__file__).parent; W = S / "work"
picks = json.load(open(sys.argv[1])); OUT = sys.argv[2]
OW = int(sys.argv[3]) if len(sys.argv) > 3 else 1080
OH = OW * 16 // 9; FPS = 30; K = OW / 1080
tm = json.load(open(W / "timing.json"))
FONT = str(S / "fonts/Anton-Regular.ttf")
cap_font = ImageFont.truetype(FONT, int(96 * K))
title_font = ImageFont.truetype(FONT, int(190 * K))
sub_font = ImageFont.truetype(FONT, int(70 * K))
YEL = (255, 214, 10)

# caption chunks: 1-3 words, split at punctuation
chunks = []
cur = []
for w in tm["words"]:
    if cur and (cur[0]["shot"] != w["shot"] or len(cur) == 3 or sum(len(x["w"]) for x in cur) + len(w["w"]) > 13):
        chunks.append(cur); cur = []
    cur.append(w)
    if w["w"][-1] in ".,:?!":
        chunks.append(cur); cur = []
if cur: chunks.append(cur)
caps = []
for i, c in enumerate(chunks):
    st = c[0]["start"] - .05
    en = chunks[i + 1][0]["start"] - .05 if i + 1 < len(chunks) else c[-1]["end"] + .4
    en = min(en, c[-1]["end"] + .45)
    txt = " ".join(x["w"] for x in c).upper().strip(",.:")
    txt = txt.replace("1901.", "1901")
    caps.append((st, en, txt))

def cap_layer(txt):
    im = Image.new("RGBA", (OW, int(260 * K)))
    d = ImageDraw.Draw(im)
    d.text((OW / 2, im.height / 2), txt, font=cap_font, fill=YEL, anchor="mm",
           stroke_width=int(9 * K), stroke_fill=(15, 10, 5))
    sh = im.split()[3].filter(ImageFilter.GaussianBlur(10 * K))
    shadow = Image.new("RGBA", im.size, (0, 0, 0, 0)); shadow.putalpha(sh.point(lambda a: a * .6))
    return Image.alpha_composite(shadow, im)
cap_imgs = {t: cap_layer(t) for _, _, t in caps}
CAP_Y = int(OH * .655)  # centre ~1258 px of 1920: clear of the Shorts bottom UI

def fit(txt, frac, maxsize):
    s = maxsize
    while ImageFont.truetype(FONT, s).getbbox(txt)[2] > OW * frac and s > 10: s -= 4
    return ImageFont.truetype(FONT, s)

def title_layer():
    im = Image.new("RGBA", (OW, OH))
    d = ImageDraw.Draw(im)
    rows = [("OVER", fit("THE EDGE", .84, int(400 * K)), (255, 255, 255)), ("THE EDGE", fit("THE EDGE", .84, int(400 * K)), YEL)]
    y = OH * .50
    for txt, f, col in rows:
        bb = d.textbbox((0, 0), txt, font=f)
        d.text((OW / 2, y - bb[1]), txt, font=f, fill=col, anchor="mt", stroke_width=int(10 * K), stroke_fill=(10, 8, 5))
        y += (bb[3] - bb[1]) + 22 * K
    sh = im.split()[3].filter(ImageFilter.GaussianBlur(18 * K))
    shadow = Image.new("RGBA", im.size, (0, 0, 0, 0)); shadow.putalpha(sh.point(lambda a: a * .75))
    return Image.alpha_composite(shadow, im)
TITLE = title_layer()

yy, xx = np.mgrid[0:OH, 0:OW]
r = np.sqrt(((xx - OW / 2) / (OW / 2)) ** 2 + ((yy - OH / 2) / (OH / 2)) ** 2)
VIG = (1 - .38 * np.clip(r - .55, 0, 1) ** 1.6)[..., None].astype(np.float32)
rng = np.random.default_rng(3)
GRAIN = [rng.normal(0, 7, (OH, OW, 1)).astype(np.float32) for _ in range(6)]

MOVES = ["in", "pan_l", "in", "pan_r", "out", "in", "pan_up", "in", "pan_l", "out"]
def ease(x): return x * x * (3 - 2 * x)

shots = tm["shots"]; shots[0]["start"] = 0.0
total = shots[-1]["end"]
ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{OW}x{OH}",
    "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", str(W / "silent.mp4")],
    stdin=subprocess.PIPE)
frame_idx = 0
for si, sh in enumerate(shots):
    n_end = round(sh["end"] * FPS); n = n_end - frame_idx
    src = Image.open(picks[sh["id"]]).convert("RGB")
    # cover-fit to 1.18x output, Lanczos upscale + light unsharp
    sc = max(OW * 1.18 / src.width, OH * 1.18 / src.height)
    big = src.resize((round(src.width * sc), round(src.height * sc)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 60, 2))
    BW, BH = big.size
    mv = "in" if si == 0 else MOVES[si % len(MOVES)]
    for k in range(n):
        p = ease(k / max(n - 1, 1))
        if si == 0: z, fx, fy = 1.0 + .10 * p, .5, .2
        elif mv == "in": z, fx, fy = 1.0 + .13 * p, .5, .45
        elif mv == "out": z, fx, fy = 1.13 - .13 * p, .5, .5
        elif mv == "pan_l": z, fx, fy = 1.06, .78 - .56 * p, .5
        elif mv == "pan_r": z, fx, fy = 1.06, .22 + .56 * p, .5
        else: z, fx, fy = 1.06, .5, .75 - .5 * p
        cw, chh = BW / 1.18 / z * 1.0, BH / 1.18 / z
        cw, chh = min(cw, BW), min(chh, BH)
        x0 = (BW - cw) * fx; y0 = (BH - chh) * fy
        fr = big.transform((OW, OH), Image.EXTENT, (x0, y0, x0 + cw, y0 + chh), Image.BICUBIC)
        t = (frame_idx + k) / FPS
        if si == 0:
            a = 1.0 if t < 3.4 else max(0, 1 - (t - 3.4) / .3)
            if a > 0:
                lay = TITLE.copy(); lay.putalpha(lay.split()[3].point(lambda v: int(v * a)))
                fr = Image.alpha_composite(fr.convert("RGBA"), lay).convert("RGB")
        for st, en, txt in caps:
            if st <= t < en:
                ci = cap_imgs[txt]
                pop = min(1, (t - st) / .08)
                if pop < 1:
                    ci = ci.resize((max(1, int(ci.width * (.85 + .15 * pop))), max(1, int(ci.height * (.85 + .15 * pop)))))
                fr = fr.convert("RGBA"); fr.alpha_composite(ci, ((OW - ci.width) // 2, (int(OH * .76) if (si == 0 and t < 3.7) else CAP_Y) - ci.height // 2)); fr = fr.convert("RGB")
                break
        arr = np.asarray(fr, np.float32) * VIG + GRAIN[(frame_idx + k) % 6]
        ff.stdin.write(np.clip(arr, 0, 255).astype(np.uint8).tobytes())
    frame_idx = n_end
    print(sh["id"], mv, n, flush=True)
ff.stdin.close(); ff.wait()
json.dump({"captions": caps, "frames": frame_idx}, open(W / "render_log.json", "w"), indent=1)
