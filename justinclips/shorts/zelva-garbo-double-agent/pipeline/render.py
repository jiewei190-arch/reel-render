"""Linux/CPU renderer adapted from free_video_studio/tools/render.py.
Ken Burns push/pan on every still, word-synced 1-3 word captions, title card, grain, music bed, -14 LUFS.
Usage: render.py edit.json out.mp4 [--width 540] [--preview-frames]"""
import json, subprocess, sys, math
from pathlib import Path
import numpy as np, soundfile as sf, pyloudnorm as pyln
from PIL import Image, ImageDraw, ImageFont, ImageFilter

S = Path(__file__).parent
edit = json.loads(Path(sys.argv[1]).read_text())
out = Path(sys.argv[2])
W = int(sys.argv[sys.argv.index("--width") + 1]) if "--width" in sys.argv else 1080
H = round(W * 16 / 9 / 2) * 2
k = W / 1080
FPS = 30
meta = {m["id"]: m for m in json.loads((S / "audio/meta.json").read_text())["shots"]}
order = [sid for sid, _ in json.loads((S / "script.json").read_text())]
tmp = S / "build"; tmp.mkdir(exist_ok=True)

# ---------- timeline ----------
segs, words, t = [], [], 0.0
for sid in order:
    m = meta[sid]; d = m["dur"]; shot = edit["shots"][sid]
    for w, a, b in m["words"]:
        words.append((w, t + a, t + b))
    split = shot.get("split")  # second image takes over at word index `split`
    if split:
        cut = m["words"][split][1] - 0.08
        segs.append(dict(img=shot["img"], start=t, dur=cut, motion=shot.get("motion", "in"), sid=sid))
        segs.append(dict(img=shot["img2"], start=t + cut, dur=d - cut, motion=shot.get("motion2", "out"), sid=sid))
    else:
        segs.append(dict(img=shot["img"], start=t, dur=d, motion=shot.get("motion", "in"), sid=sid))
    t += d
TOTAL = t
nframes = int(math.ceil(TOTAL * FPS))

# ---------- captions: groups of 1-3 words ----------
groups, cur = [], []
for i, (w, a, b) in enumerate(words):
    cur.append((w, a, b))
    end_punct = w[-1] in ".,:;!?"
    if len(cur) == 3 or end_punct or sum(len(x[0]) for x in cur) >= 12 or i == len(words) - 1:
        groups.append(cur); cur = []
cap = []
for gi, g in enumerate(groups):
    start = g[0][1] - 0.04
    nxt = groups[gi + 1][0][1] - 0.04 if gi + 1 < len(groups) else TOTAL
    end = min(nxt, g[-1][2] + 0.45)
    cap.append((" ".join(x[0] for x in g), start, end))

def font(path, size, wght=None):
    f = ImageFont.truetype(str(path), size)
    if wght:
        try: f.set_variation_by_axes([wght])
        except Exception: pass
    return f

CAPF = font(S / "fonts/Montserrat.ttf", int(86 * k), 900)
def caption_img(text):
    im = Image.new("RGBA", (W, int(260 * k)))
    d = ImageDraw.Draw(im)
    f = CAPF
    while d.textlength(text, font=f) > W * .78:
        f = font(S / "fonts/Montserrat.ttf", int(f.size * .92), 900)
    sw = max(3, int(11 * k))
    # soft drop shadow
    sh = Image.new("RGBA", im.size); ImageDraw.Draw(sh).text((W / 2 + 5 * k, 130 * k + 7 * k), text, font=f, anchor="mm",
                                                             fill=(0, 0, 0, 170), stroke_width=sw, stroke_fill=(0, 0, 0, 170))
    im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(6 * k)))
    ImageDraw.Draw(im).text((W / 2, 130 * k), text, font=f, anchor="mm", fill=(255, 214, 10),
                            stroke_width=sw, stroke_fill=(17, 12, 8))
    return im
CAP_Y = int(H * .66)  # centre ~66% height: clear of Shorts title/channel bar and right-hand buttons

def title_img(lines):
    im = Image.new("RGBA", (W, H)); y = int(150 * k)
    for text, size, col in lines:
        f = font(S / "fonts/Anton-Regular.ttf", int(size * k))
        while ImageDraw.Draw(im).textlength(text, font=f) > W * .9:
            f = font(S / "fonts/Anton-Regular.ttf", int(f.size * .94))
        sw = max(3, int(9 * k))
        sh = Image.new("RGBA", im.size)
        ImageDraw.Draw(sh).text((W / 2, y + 8 * k), text, font=f, anchor="mt", fill=(0, 0, 0, 200), stroke_width=sw, stroke_fill=(0, 0, 0, 200))
        im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(10 * k)))
        ImageDraw.Draw(im).text((W / 2, y), text, font=f, anchor="mt", fill=tuple(col), stroke_width=sw, stroke_fill=(20, 14, 10))
        y += int(f.size * 1.02)
    return im
TITLE = title_img(edit["title_lines"]) if edit.get("title_lines") else None

# ---------- grain + vignette ----------
rng = np.random.default_rng(1)
grains = [(rng.standard_normal((H // 2, W // 2)) * 7).astype(np.float32) for _ in range(6)]
grains = [np.kron(g, np.ones((2, 2), np.float32))[:H, :W, None] for g in grains]
yy, xx = np.mgrid[0:H, 0:W]
r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
vig = np.clip(1 - .28 * np.clip(r - .55, 0, None) ** 1.6, 0, 1).astype(np.float32)[..., None]

def grade(a):  # warm cinematic grade: contrast, saturation, warm highlights / teal shadows
    l = a.mean(axis=2, keepdims=True)
    a = l + (a - l) * 1.18
    a = (a - 118) * 1.10 + 122
    w = np.clip(l / 255, 0, 1)
    a = a + np.concatenate([14 * w - 4, 4 * w - 1, -10 * w + 6], axis=2)
    return a

def ease(x): return x * x * (3 - 2 * x)
Z = 1.12
cache = {}
def source(path):
    if path not in cache:
        im = Image.open(S / path).convert("RGB")
        s = max(W * Z / im.width, H * Z / im.height)
        cache.clear()
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        cache[path] = Image.fromarray(np.clip(grade(np.asarray(im, np.float32)), 0, 255).astype(np.uint8))
    return cache[path]

def frame_at(seg, u):
    im = source(seg["img"]); iw, ih = im.size
    e = ease(u); mo = seg["motion"]
    z = {"in": 1 + (Z - 1) * e * .9, "out": Z - (Z - 1) * e * .9}.get(mo, Z * .96)
    cw, ch = iw / z, ih / z
    # keep aspect W:H
    if cw / ch > W / H: cw = ch * W / H
    else: ch = cw * H / W
    cx, cy = iw / 2, ih / 2
    fx, fy = seg.get("focus", (0.5, 0.42))
    cy = ih * fy if mo in ("in", "out") else cy
    cx = iw * fx if mo in ("in", "out") else cx
    if mo == "right": cx = cw / 2 + (iw - cw) * (.15 + .7 * e)
    if mo == "left": cx = cw / 2 + (iw - cw) * (.85 - .7 * e)
    if mo == "up": cy = ch / 2 + (ih - ch) * (.8 - .6 * e)
    if mo == "down": cy = ch / 2 + (ih - ch) * (.2 + .6 * e)
    cx = min(max(cx, cw / 2), iw - cw / 2); cy = min(max(cy, ch / 2), ih - ch / 2)
    return im.transform((W, H), Image.EXTENT, (cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2), Image.BICUBIC)

# ---------- audio ----------
narr = np.concatenate([sf.read(S / f"audio/{sid}.wav")[0] for sid in order]).astype(np.float32)
sf.write(tmp / "narr24.wav", narr, 24000)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp / "narr24.wav"), "-ar", "48000", "-ac", "2", str(tmp / "narr.wav")], check=True)
hits = ",".join(f"{s['start']:.2f}" for s in segs if s["sid"] in edit.get("hits", []) and s["start"] == min(x["start"] for x in segs if x["sid"] == s["sid"]))
subprocess.run([sys.executable, str(S / "music.py"), f"{TOTAL + 0.5:.2f}", str(tmp / "music.wav"), hits], check=True)
v, sr = sf.read(tmp / "narr.wav"); mu, _ = sf.read(tmp / "music.wav")
mu = mu[: len(v)] if len(mu) >= len(v) else np.pad(mu, ((0, len(v) - len(mu)), (0, 0)))
meter = pyln.Meter(sr)
lv, lm = meter.integrated_loudness(v), meter.integrated_loudness(mu)
mu = mu * 10 ** ((lv - 20 - lm) / 20)  # music bed 20 LU under the voice
mix = v + mu
sf.write(tmp / "mix.wav", mix.astype(np.float32), sr)
an = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(tmp / "mix.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                    capture_output=True, text=True).stderr
j = json.loads(an[an.rindex("{"):an.rindex("}") + 1])
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp / "mix.wav"), "-af",
                f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true",
                "-ar", "48000", str(tmp / "mix_norm.wav")], check=True)

# ---------- video ----------
ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                       "-i", str(tmp / "mix_norm.wav"), "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "21", "-maxrate", "6M", "-bufsize", "12M",
                       "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", str(out)], stdin=subprocess.PIPE)
capcache = {}
for fi in range(nframes):
    tt = fi / FPS
    seg = next(s for s in reversed(segs) if s["start"] <= tt + 1e-6)
    u = min(1, (tt - seg["start"]) / seg["dur"])
    fr = frame_at(seg, u).convert("RGBA")
    if TITLE is not None and seg is segs[0]:
        a = min(1, tt / .25)
        fr = Image.alpha_composite(fr, TITLE if a >= 1 else Image.blend(Image.new("RGBA", TITLE.size), TITLE, a))
    c = next((c for c in cap if c[1] <= tt < c[2]), None)
    if c:
        if c[0] not in capcache: capcache[c[0]] = caption_img(c[0])
        ci = capcache[c[0]]
        pop = min(1, (tt - c[1]) / .08)
        if pop < 1:
            s = .88 + .12 * pop
            ci = ci.resize((int(ci.width * s), int(ci.height * s)), Image.BILINEAR)
        fr.alpha_composite(ci, ((W - ci.width) // 2, CAP_Y - ci.height // 2))
    arr = np.asarray(fr.convert("RGB"), dtype=np.float32)
    arr = arr * vig + grains[fi % len(grains)]
    ff.stdin.write(np.clip(arr, 0, 255).astype(np.uint8).tobytes())
    if fi % 300 == 0: print(f"frame {fi}/{nframes}", flush=True)
ff.stdin.close(); ff.wait()
json.dump({"segments": segs, "captions": cap, "total": TOTAL, "loudnorm_in": j}, open(out.with_suffix(".timeline.json"), "w"), indent=1)
print("done", TOTAL)
