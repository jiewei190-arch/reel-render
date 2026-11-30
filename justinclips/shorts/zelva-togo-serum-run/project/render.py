"""Ken Burns + light parallax + film grain + word-synced captions + title card -> raw frames piped to ffmpeg.
render.py S picks.json out.mp4 [--width 540]"""
import json, sys, subprocess, math, re
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

S = sys.argv[1]; picks = json.load(open(sys.argv[2])); out = sys.argv[3]
W = int(sys.argv[sys.argv.index("--width") + 1]) if "--width" in sys.argv else 1080
H = W * 16 // 9; FPS = 30; k = W / 1080
tl = json.load(open(f"{S}/timeline.json")); words = json.load(open(f"{S}/words.json"))
FONT = f"{S}/fonts/Anton-Regular.ttf"
FIX = {"cepala": "Seppala", "seppala": "Seppala", "kaasen": "Kaasen", "kasin": "Kaasen", "kason": "Kaasen"}

# ---------- captions: 1-3 words, break at punctuation ----------
def norm(w):
    core = re.sub(r"[^\w'-]", "", w).lower()
    return FIX.get(core, None)
groups = []; cur = []
for i, w in enumerate(words):
    txt = w["w"]; f = norm(txt)
    if txt.lower() == "in" and i and norm(words[i-1]["w"]) == "Kaasen": f = "and"
    if f: txt = re.sub(r"[\w'-]+", f, txt, count=1)
    cur.append(dict(w, w=txt))
    endp = txt[-1] in ".,?!"
    if endp or len(cur) == 3 or len(" ".join(x["w"] for x in cur)) > 13:
        carry = []
        STOP = {"the", "of", "to", "a", "an", "and", "in", "from", "his", "for", "that", "at", "on", "is"}
        while not endp and len(cur) > 1 and re.sub(r"[^\w]", "", cur[-1]["w"]).lower() in STOP:
            carry.insert(0, cur.pop())
        groups.append(cur); cur = carry
if cur: groups.append(cur)
caps = []
for gi, g in enumerate(groups):
    s = g[0]["s"]; e = g[-1]["e"] + 0.25
    if gi + 1 < len(groups): e = min(e + 0.3, groups[gi + 1][0]["s"])
    txt = " ".join(x["w"] for x in g).upper().replace("KAASEN IN BALTO", "KAASEN AND BALTO")
    txt = re.sub(r"[.,!]+$", "", txt).replace(".", "").replace(",", "")
    caps.append((s, e, txt))
if any(c[2].startswith("KAASEN IN") for c in caps): pass

def text_rgba(txt, size, fill, stroke, sw, shadow=True):
    f = ImageFont.truetype(FONT, size)
    b = f.getbbox(txt, stroke_width=sw)
    w, h = b[2] - b[0] + 20, b[3] - b[1] + 24
    im = Image.new("RGBA", (w, h))
    d = ImageDraw.Draw(im)
    if shadow:
        d.text((10 - b[0] + 5, 12 - b[1] + 7), txt, font=f, fill=(0, 0, 0, 150), stroke_width=sw, stroke_fill=(0, 0, 0, 150))
    d.text((10 - b[0], 12 - b[1]), txt, font=f, fill=fill, stroke_width=sw, stroke_fill=stroke)
    return np.array(im)
cap_img = {}
for s, e, txt in caps:
    if txt not in cap_img:
        a = text_rgba(txt, int(118 * k), (255, 214, 10, 255), (15, 12, 10, 255), max(2, int(9 * k)))
        if a.shape[1] > W * 0.9:
            a = cv2.resize(a, (int(W * 0.9), int(a.shape[0] * W * 0.9 / a.shape[1])), interpolation=cv2.INTER_AREA)
        cap_img[txt] = a
title_a = text_rgba("THE DOG HISTORY", int(78 * k), (255, 246, 230, 255), (20, 14, 12, 255), max(2, int(6 * k)))
title_b = text_rgba("FORGOT", int(250 * k), (255, 214, 10, 255), (20, 14, 12, 255), max(3, int(12 * k)))

def blend(frame, rgba, cx, cy, scale=1.0, alpha=1.0):
    if scale != 1.0:
        rgba = cv2.resize(rgba, (max(1, int(rgba.shape[1] * scale)), max(1, int(rgba.shape[0] * scale))), interpolation=cv2.INTER_LINEAR)
    h, w = rgba.shape[:2]; x0, y0 = int(cx - w / 2), int(cy - h / 2)
    xa, ya, xb, yb = max(0, x0), max(0, y0), min(W, x0 + w), min(H, y0 + h)
    if xa >= xb or ya >= yb: return
    sub = rgba[ya - y0:yb - y0, xa - x0:xb - x0].astype(np.float32)
    a = sub[..., 3:4] / 255 * alpha
    frame[ya:yb, xa:xb] = (frame[ya:yb, xa:xb] * (1 - a) + sub[..., :3] * a).astype(np.uint8)

# ---------- shots ----------
# Each shot entry in picks: {"id","img", optional "img2" (cut mid-shot), "move": zoom_in|zoom_out|pan_up|pan_down|pan_left|pan_right}
pk = {p["id"]: p for p in picks}
def load(path):
    im = cv2.cvtColor(cv2.imread(path), cv2.COLOR_BGR2RGB)
    sw, sh = int(W * 1.18), int(H * 1.18)
    return cv2.resize(im, (sw, sh), interpolation=cv2.INTER_LANCZOS4)
segments = []
for e in tl:
    p = pk[e["id"]]
    if p.get("img2"):
        half = e["dur"] * p.get("split", 0.5)
        segments.append((e["start"], half, p["img"], p.get("move", "zoom_in")))
        segments.append((e["start"] + half, e["dur"] - half, p["img2"], p.get("move2", "zoom_out")))
    else:
        segments.append((e["start"], e["dur"], p["img"], p.get("move", "zoom_in")))
total = tl[-1]["start"] + tl[-1]["dur"]; NF = int(round(total * FPS))

rng = np.random.default_rng(3)
grain = [rng.normal(0, 5, (H // 2, W // 2, 1)).astype(np.float32) for _ in range(6)]
grain = [cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR)[..., None] for g in grain]
yy, xx = np.mgrid[0:H, 0:W]
vig = (1 - 0.32 * (((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) ** 1.4).clip(0.55, 1)[..., None].astype(np.float32)

def cam(move, u):
    u = 0.5 - 0.5 * math.cos(math.pi * u)  # ease
    z0, z1, dx, dy = {"zoom_in": (1.0, 1.12, 0, 0), "zoom_out": (1.12, 1.0, 0, 0),
                      "pan_up": (1.06, 1.08, 0, -1), "pan_down": (1.06, 1.08, 0, 1),
                      "pan_left": (1.07, 1.09, -1, 0), "pan_right": (1.07, 1.09, 1, 0)}[move]
    return z0 + (z1 - z0) * u, dx * (u - 0.5), dy * (u - 0.5)

cache = {}
ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                       "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
si = 0
for fi in range(NF):
    t = fi / FPS
    while si + 1 < len(segments) and t >= segments[si + 1][0]: si += 1
    st, du, img, move = segments[si]
    if img not in cache:
        cache.clear(); cache[img] = load(img)
    src = cache[img]; sh, sw = src.shape[:2]
    u = min(1, max(0, (t - st) / du))
    z, dx, dy = cam(move, u)
    # base scale: src is 1.18x output; z>=1 zooms further. Visible window = output/(z) in output px.
    s = z  # output px per (src px / 1.18)
    vw, vh = sw / 1.18 / s, sh / 1.18 / s
    cx = sw / 2 + dx * (sw - vw) * 0.9; cy = sh / 2 + dy * (sh - vh) * 0.9
    M = np.array([[W / vw, 0, -(cx - vw / 2) * W / vw], [0, H / vh, -(cy - vh / 2) * H / vh]], np.float32)
    fr = cv2.warpAffine(src, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    f32 = fr.astype(np.float32) * vig + grain[fi % 6]
    # fade in/out + tiny dip at cuts
    if t < 0.25: f32 *= t / 0.25
    if t > total - 0.8: f32 *= max(0, (total - t) / 0.8)
    fr = f32.clip(0, 255).astype(np.uint8)
    if t < tl[0]["dur"]:
        ta = min(1, t / 0.15) if t > 0 else 1.0
        if t > tl[0]["dur"] - 0.3: ta = max(0, (tl[0]["dur"] - t) / 0.3)
        pop = 1.0 + 0.10 * max(0, 1 - t / 0.25)
        blend(fr, title_a, W / 2, H * 0.105, 1.0, ta)
        blend(fr, title_b, W / 2, H * 0.205, pop, ta)
    for s0, e0, txt in caps:
        if s0 <= t < e0:
            pop = 1.0 + 0.12 * max(0, 1 - (t - s0) / 0.12)
            blend(fr, cap_img[txt], W / 2, H * 0.70, pop)
            break
    ff.stdin.write(fr.tobytes())
ff.stdin.close(); ff.wait()
json.dump({"captions": caps, "segments": segments, "total": total}, open(out + ".json", "w"), indent=1)
print("frames", NF, "total", round(total, 2))
