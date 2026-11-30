"""Render the Short: Ken Burns on every still, word-synced captions, title card, grain.
Usage: render.py edit.json out_video_noaudio.mp4 [--width 1080]"""
import json, sys, subprocess, re, difflib
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter

S = "/tmp/claude-0/-home-user-reel-render/1c351688-5f1b-5ab6-a8d0-88baea79b591/scratchpad"
edit = json.load(open(sys.argv[1])); OUT = sys.argv[2]
W = int(sys.argv[sys.argv.index("--width") + 1]) if "--width" in sys.argv else 1080
H = W * 16 // 9; FPS = 24; k = W / 1080
ANTON = f"{S}/fonts/Anton-Regular.ttf"
CAPF = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

# ---------- captions: script words aligned to whisper word timings ----------
lines = json.load(open(f"{S}/proj/vo_lines.json")); words = json.load(open(f"{S}/proj/words.json"))
ALIAS = {"lt": "lieutenant", "col": "colonel", "whited": "waited"}
def norm(w):
    w = re.sub(r"[^a-z0-9]", "", w.lower()); return ALIAS.get(w, w)
script = []  # (display, line_idx)
for li, l in enumerate(lines):
    txt = l["text"].replace("nineteen eighty-three", "1983").replace("counter-strike", "counter-strike")
    for w in txt.split(): script.append((w, li))
wn = [norm(w["w"]) for w in words]; sn = [norm(w) for w, _ in script]
times = [None] * len(script)
for a, b, n in difflib.SequenceMatcher(None, sn, wn, autojunk=False).get_matching_blocks():
    for i in range(n): times[a + i] = (words[b + i]["s"], words[b + i]["e"])
# interpolate gaps inside each line using line bounds
for i, t in enumerate(times):
    if t is None:
        li = script[i][1]; j = i
        while j < len(times) and times[j] is None and script[j][1] == li: j += 1
        s0 = times[i - 1][1] if i > 0 and times[i - 1] and script[i - 1][1] == li else lines[li]["start"]
        e0 = times[j][0] if j < len(times) and times[j] and script[j][1] == li else lines[li]["end"]
        n = j - i
        for q in range(n): times[i + q] = (s0 + (e0 - s0) * q / n, s0 + (e0 - s0) * (q + 1) / n)
groups = []  # (text, start, end)
cur = []
for i, (w, li) in enumerate(script):
    cur.append(i)
    brk = len(cur) == 3 or w[-1] in ".,?!" or (i + 1 < len(script) and script[i + 1][1] != li) or i + 1 == len(script) \
          or (len(cur) == 2 and len(" ".join(script[c][0] for c in cur)) > 13)
    if brk:
        groups.append([" ".join(script[c][0] for c in cur), times[cur[0]][0], times[cur[-1]][1]]); cur = []
for gi in range(len(groups) - 1):  # hold until next group if gap is small
    if groups[gi + 1][1] - groups[gi][2] < 0.35: groups[gi][2] = groups[gi + 1][1]
    else: groups[gi][2] += 0.15
groups[-1][2] += 0.4
json.dump(groups, open(f"{S}/proj/captions.json", "w"), indent=0)

def caption_img(text):
    text = text.strip()
    f = ImageFont.truetype(CAPF, int(86 * k)); sw = int(10 * k)
    d = ImageDraw.Draw(Image.new("L", (1, 1))); bb = d.textbbox((0, 0), text, font=f, stroke_width=sw)
    while bb[2] - bb[0] > W * 0.86:
        f = ImageFont.truetype(CAPF, int(f.size * 0.92)); bb = d.textbbox((0, 0), text, font=f, stroke_width=sw)
    im = Image.new("RGBA", (bb[2] - bb[0] + 20, bb[3] - bb[1] + 30), (0, 0, 0, 0))
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((10 - bb[0] + int(4 * k), 10 - bb[1] + int(6 * k)), text, font=f, fill=(0, 0, 0, 150), stroke_width=sw, stroke_fill=(0, 0, 0, 150))
    sh = sh.filter(ImageFilter.GaussianBlur(5 * k))
    ImageDraw.Draw(im).text((10 - bb[0], 10 - bb[1]), text, font=f, fill=(255, 214, 10, 255), stroke_width=sw, stroke_fill=(20, 14, 10, 255))
    return Image.alpha_composite(sh, im)

def title_img(small, big):
    im = Image.new("RGBA", (W, int(H * 0.30)), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    fs = ImageFont.truetype(ANTON, int(120 * k)); fb = ImageFont.truetype(ANTON, int(400 * k))
    while d.textlength(big, font=fb) > W * 0.92: fb = ImageFont.truetype(ANTON, int(fb.size * 0.95))
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); ds = ImageDraw.Draw(sh)
    y1 = int(20 * k); y2 = y1 + int(135 * k)
    for dd, fill in ((ds, (0, 0, 0, 190)), (d, None)):
        off = int(6 * k) if fill else 0
        for txt, font, y, col in ((small, fs, y1, (255, 236, 200, 255)), (big, fb, y2, (255, 246, 228, 255))):
            x = (W - d.textlength(txt, font=font)) / 2
            dd.text((x + off, y + off), txt, font=font, fill=fill or col)
    sh = sh.filter(ImageFilter.GaussianBlur(8 * k))
    return Image.alpha_composite(sh, im)

def to_np(rgba):
    a = np.asarray(rgba).astype(np.float32); return a[..., :3], a[..., 3:4] / 255.0

caps = []
for text, s, e in groups:
    rgb, al = to_np(caption_img(text)); caps.append((s, e, rgb, al))
title = to_np(title_img(edit["title_small"], edit["title_big"]))

# ---------- shots ----------
rng = np.random.default_rng(7)
grain = [rng.normal(0, 5, (H // 2, W // 2, 1)).astype(np.float32) for _ in range(6)]
yy, xx = np.mgrid[0:H, 0:W]
vig = (1 - 0.32 * (((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) ** 1.3).clip(0.55, 1)[..., None].astype(np.float32)

def ease(t): return t * t * (3 - 2 * t)
proc = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                         "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", OUT], stdin=subprocess.PIPE)
fi = 0
for si, shot in enumerate(edit["shots"][:int(__import__("os").environ.get("NSHOT","999"))]):
    src = cv2.cvtColor(cv2.imread(shot["img"]), cv2.COLOR_BGR2RGB)
    sc = max(W / src.shape[1], H / src.shape[0]) * 1.16
    src = cv2.resize(src, (round(src.shape[1] * sc), round(src.shape[0] * sc)), interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
    sh_, sw_ = src.shape[:2]
    n = round(shot["end"] * FPS) - round(shot["start"] * FPS)
    z0, z1 = shot.get("zoom", (1.0, 1.1)); px0, px1 = shot.get("panx", (0, 0)); py0, py1 = shot.get("pany", (0, 0))
    for f in range(n):
        t = ease(f / max(n - 1, 1)); z = z0 + (z1 - z0) * t
        cw, ch = W * 1.16 / z, H * 1.16 / z  # crop size in src pixels (src covers 1.16x frame)
        cx = sw_ / 2 + (px0 + (px1 - px0) * t) * (sw_ - cw) / 2
        cy = sh_ / 2 + (py0 + (py1 - py0) * t) * (sh_ - ch) / 2
        M = np.float32([[W / cw, 0, -(cx - cw / 2) * W / cw], [0, H / ch, -(cy - ch / 2) * H / ch]])
        fr = cv2.warpAffine(src, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
        fr = fr * vig
        g = cv2.resize(grain[fi % 6], (W, H), interpolation=cv2.INTER_NEAREST)[..., None]; fr = fr + g
        tsec = fi / FPS
        if si == 0 and tsec < edit.get("title_until", 3.0):
            a = min(1.0, (edit["title_until"] - tsec) / 0.3)
            rgb, al = title; h_ = rgb.shape[0]; y = int(H * 0.05)
            fr[y:y + h_] = fr[y:y + h_] * (1 - al * a) + rgb * al * a
        for s, e, rgb, al in caps:
            if s <= tsec < e:
                h_, w_ = rgb.shape[:2]; y = int(H * 0.70) - h_ // 2; x = (W - w_) // 2
                fr[y:y + h_, x:x + w_] = fr[y:y + h_, x:x + w_] * (1 - al) + rgb * al
        proc.stdin.write(np.clip(fr, 0, 255).astype(np.uint8).tobytes()); fi += 1
    print(shot["img"].split("/")[-1], n, flush=True)
proc.stdin.close(); proc.wait()
print("frames", fi, fi / FPS)
