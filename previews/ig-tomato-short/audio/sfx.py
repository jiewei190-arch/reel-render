"""sfx.py: the ORIGINAL procedural sound design for the tomato Short. It uses numpy synthesis only: no samples, no music from the reel, no voice.
Contents:
- room tone;
- whooshes, a dull bonk, a tomato roll, rope creaks and a snap;
- metal "shing" glints;
- stone scrapes synced to the knife strokes, brighter on each stone (400 -> 1000 -> 6000);
- a wood-block pulse that turns into accelerating taiko into the swing, then silence on the freeze;
- 24 juicy splits timed to the ripple (the same timing formula as kitchen.js), board knocks and drips;
- one bell on the bow.
Writes build/sfx.wav, then build/mix.wav, mastered to -14 LUFS with true peak <= -1 dBTP.
python3 audio/sfx.py"""
import json, os, re, subprocess
import numpy as np
SR = 48000; DUR = 46.0; N = int(DUR * SR); HERE = os.path.dirname(os.path.abspath(__file__)); B = os.path.join(HERE, "build"); os.makedirs(B, exist_ok=True)
rng = np.random.default_rng(11); out = np.zeros((2, N))
def imul(a, b): return ((a & 0xffffffff) * (b & 0xffffffff)) & 0xffffffff
def whash(i, s=0):  # world.js hash(i, s)
    h = imul((i ^ 0x9e3779b9), 0x85ebca6b) ^ imul((s + 0x632be5ab), 0xc2b2ae35); h &= 0xffffffff; h ^= h >> 13; h = imul(h, 0x27d4eb2f); h ^= h >> 16; return h / 4294967296
def lp(x, a):  # one-pole low-pass (vectorised through cumulative filter approximation via loop on chunks)
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s += a * (x[i] - s); y[i] = s
    return y
def bp(x, f, q=1.5):  # biquad band-pass
    w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q); b0, b1, b2, a0, a1, a2 = al, 0, -al, 1 + al, -2 * np.cos(w), 1 - al
    y = np.zeros_like(x); x1 = x2 = y1 = y2 = 0.0
    for i in range(len(x)): v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2, x1, y2, y1 = x1, x[i], y1, v; y[i] = v
    return y
def add(t, sig, g=1.0, pan=0.0):
    a = int(t * SR); m = min(len(sig), N - a)
    if a < 0 or m <= 0: return
    out[0, a:a + m] += sig[:m] * g * np.sqrt(0.5 * (1 - pan)); out[1, a:a + m] += sig[:m] * g * np.sqrt(0.5 * (1 + pan))
def env(n, att, dec): t = np.arange(n) / SR; return np.minimum(1, t / max(att, 1e-4)) * np.exp(-t / dec)
def whoosh(t, dur=0.35, g=0.5, f0=600, f1=3000, pan=0):
    n = int(dur * SR); x = rng.normal(0, 1, n); k = np.linspace(0, 1, n); y = np.zeros(n); s = 0.0
    a = 0.02 + 0.35 * (f0 + (f1 - f0) * k) / 8000
    for i in range(n): s += a[i] * (x[i] - s); y[i] = s
    add(t, y * np.sin(np.pi * k) ** 2 * 3, g, pan)
def thunk(t, f=110, g=0.8, dec=0.12):
    n = int(0.5 * SR); tt = np.arange(n) / SR; y = np.sin(2 * np.pi * (f + f * 1.5 * np.exp(-tt * 40)) * tt) * np.exp(-tt / dec); y[:200] += rng.normal(0, 0.6, 200) * np.linspace(1, 0, 200); add(t, y, g)
def shing(t, g=0.25, f=2600):
    n = int(1.4 * SR); tt = np.arange(n) / SR; y = sum(np.sin(2 * np.pi * f * r * tt + r) / (1 + i) for i, r in enumerate([1, 1.51, 2.27, 3.11])) * np.exp(-tt / 0.35) * np.minimum(1, tt / 0.004)
    y += bp(rng.normal(0, 1, n), 6000, 2) * np.exp(-tt / 0.08) * 0.5; add(t, y, g, 0.2)
def taiko(t, g=0.7, f=62):
    n = int(1.2 * SR); tt = np.arange(n) / SR; y = np.sin(2 * np.pi * (f + 40 * np.exp(-tt * 18)) * tt) * np.exp(-tt / 0.35) + lp(rng.normal(0, 1, n), 0.05) * np.exp(-tt / 0.05) * 1.2; add(t, y, g)
def block(t, g=0.25, f=900):
    n = int(0.25 * SR); tt = np.arange(n) / SR; y = (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 2.7 * tt)) * np.exp(-tt / 0.035); add(t, y, g, -0.2)
def squelch(t, g=0.5, pan=0.0):
    n = int(0.35 * SR); tt = np.arange(n) / SR; x = rng.normal(0, 1, n)
    y = bp(x, 1400 + rng.uniform(-300, 300), 1.2) * np.exp(-tt / 0.06) * 1.6 + np.sin(2 * np.pi * (220 * np.exp(-tt * 9) + 70) * tt) * np.exp(-tt / 0.07) * 0.8
    for k in range(5): a = int((0.01 + rng.uniform(0, 0.12)) * SR); m = 300; y[a:a + m] += bp(rng.normal(0, 1, m), 3200, 3) * np.linspace(1, 0, m) * 1.2   # wet clicks
    add(t, y, g, pan)
def bell(t, g=0.45, f=523):
    n = int(3.8 * SR); tt = np.arange(n) / SR; y = sum(np.sin(2 * np.pi * f * r * tt) * a * np.exp(-tt / d) for r, a, d in [(1, 1, 2.6), (2.0, 0.5, 1.6), (2.76, 0.45, 1.1), (5.4, 0.25, 0.5), (8.93, 0.12, 0.25)]) * np.minimum(1, tt / 0.003); add(t, y, g)
# ---------------------------------------------------------------- room tone (constant -> loop-clean)
rt = lp(rng.normal(0, 1, N), 0.01) * 0.6; out += rt * 0.06
# hook
whoosh(0.6, 0.4, 0.6, 400, 2500); thunk(0.98, 95, 0.9, 0.09); block(0.99, 0.2, 520)
n = int(1.1 * SR); tt = np.arange(n) / SR; add(1.62, lp(rng.normal(0, 1, n), 0.03) * (0.5 + 0.5 * np.sin(2 * np.pi * 6 * tt)) * np.exp(-tt / 0.6) * 3, 0.35, 0.4)  # tomato rolling
block(3.05, 0.12, 1300)
# ritual: rope creaks, flourish whooshes, snap, glint
for k in range(7): n = int(0.12 * SR); add(4.1 + k * 0.19, bp(rng.normal(0, 1, n), 700 + 150 * k, 4) * env(n, 0.01, 0.04) * 2, 0.25, -0.3)
for k, tt0 in enumerate([5.45, 5.85, 6.25, 6.55]): whoosh(tt0, 0.3, 0.35 + 0.1 * k, 500, 3500, pan=(-1) ** k * 0.4)
n = int(0.08 * SR); add(6.82, rng.normal(0, 1, n) * env(n, 0.001, 0.012) * 1.5, 0.6); thunk(6.82, 180, 0.3, 0.05); shing(7.6, 0.18)
# sharpening scrapes: velocity of the stroke (|cos|) drives level; brighter + smoother per stone
PH = lambda T: T * np.pi * 2 * 1.35
for (a, b, f, q, grit, g) in [(9.0, 14.6, 1500, 0.8, 0.5, 0.5), (14.6, 20.2, 3000, 1.0, 0.25, 0.42), (20.2, 24.0, 6200, 1.4, 0.05, 0.32)]:
    n = int((b - a) * SR); T = a + np.arange(n) / SR; x = rng.normal(0, 1, n); g_ = bp(x, f, q) * 1.8
    clicks = (rng.random(n) < grit * 0.004) * rng.normal(0, 3, n); v = np.abs(np.cos(PH(T))) ** 1.5
    fade = np.minimum(1, (T - a) / 0.05) * np.minimum(1, (b - T) / 0.05); add(a, (g_ + bp(clicks, f * 0.7, 1)) * v * fade, g, -0.15)
shing(24.8, 0.3, 2900); shing(25.7, 0.25, 3300)
# pulse: wood block with the strokes (9–26), taiko accelerating 26 -> 34.4, silence on the freeze
t = 9.0
while t < 26: block(t, 0.1 + 0.05 * (t - 9) / 17, 820); t += 1 / 1.35
t, gap = 26.0, 0.95
while t < 34.4: taiko(t, 0.35 + 0.45 * (t - 26) / 8.4); t += gap; gap = max(0.2, gap * 0.9)
# paper test
whoosh(27.82, 0.22, 0.6, 1500, 6000); n = int(0.18 * SR); add(27.9, bp(rng.normal(0, 1, n), 4200, 0.7) * env(n, 0.002, 0.05) * 2.2, 0.5, 0.2)
for k in range(9): n = int(0.25 * SR); add(28.2 + k * 0.5 + rng.uniform(0, 0.2), bp(rng.normal(0, 1, n), 2500, 0.8) * np.sin(np.linspace(0, np.pi, n)) * 0.8, 0.12, rng.uniform(-0.5, 0.5))
whoosh(29.92, 0.15, 0.5, 800, 4000); thunk(30.04, 140, 0.7, 0.07); n = int(0.2 * SR); add(30.04, bp(rng.normal(0, 1, n), 1800, 0.8) * env(n, 0.002, 0.04) * 1.5, 0.4)
# payoff: sweep + ring, freeze silence, ripple of splits (same timing as kitchen.js) + board knocks, resolve
whoosh(34.4, 0.38, 0.9, 300, 5000, 0.3); shing(34.75, 0.35, 3100); taiko(35.9, 1.0, 55)
for r in range(4):
    for c in range(6):
        i = r * 6 + c; start = 35.9 + (c * 0.13 + r * 0.035 + whash(i, 3) * 0.03) / 0.42; pan = (c - 2.5) / 3.5
        squelch(start, 0.42, pan); thunk(start + 0.33 / 0.42 * 0.5, 210 + 20 * r, 0.12, 0.05)
for k in range(14): n = int(0.05 * SR); tt = np.arange(n) / SR; add(37.8 + k * 0.29 + rng.uniform(0, 0.1), np.sin(2 * np.pi * (900 + 600 * np.exp(-tt * 60)) * tt) * np.exp(-tt / 0.012), 0.08, rng.uniform(-0.6, 0.6))  # drips
taiko(39.0, 0.45, 70); block(39.0, 0.15, 650)
# bow + final glint
bell(42.3, 0.5); shing(44.95, 0.22, 3000)
# loop seam: 60 ms fade in at the head, 0.25 s fade out at the tail (room tone matches on both sides)
fi = int(0.06 * SR); fo = int(0.25 * SR); out[:, :fi] *= np.linspace(0, 1, fi); out[:, -fo:] *= np.linspace(1, 0, fo)
raw = os.path.join(B, "sfx.wav"); open(raw + ".f32", "wb").write(out.T.astype(np.float32).tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", raw + ".f32", "-c:a", "pcm_s24le", raw], check=True); os.remove(raw + ".f32")
m = subprocess.run(["ffmpeg", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr; js = json.loads(m[m.rindex("{"):m.rindex("}") + 1])
ln = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true,alimiter=limit=0.74:level=false:attack=1:release=40"
mix = os.path.join(B, "mix.wav"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", ln, "-ar", "48000", "-c:a", "pcm_s24le", mix], check=True)
e = subprocess.run(["ffmpeg", "-nostats", "-i", mix, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
print("I", re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1], "TP", re.findall(r"Peak:\s+(-?[\d.]+) dBFS", e)[-1])
