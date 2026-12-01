# Original synthesized bed + SFX for the v1 pilot (no samples) -> build/music.wav, build/sfx.wav. Timed from build/tl.json shots.
# Bed: 6/8 D-minor shanty feel at 100 bpm: plucked strings (Karplus-Strong), bass, pad, frame drum; whistle motif on the title beat and the Charleston chapter.
import json, pathlib, numpy as np, soundfile as sf
from scipy.signal import lfilter
HERE = pathlib.Path(__file__).resolve().parent; B = HERE.parent / "build"; SR = 44100
TL = json.load(open(B / "tl.json")); TOTAL = TL["total"]; N = int(TOTAL * SR) + SR; SH = {s["id"]: s for s in TL["shots"]}
for s in TL["shots"]: SH.setdefault(s["line"], s)          # line id -> first camera shot of that line
rng = np.random.default_rng(11)
hz = lambda m: 440 * 2 ** ((m - 69) / 12); lp = lambda x, a: lfilter([a], [1, a - 1], x)
def pluck(f, d=1.2):
    n = int(d * SR); L = max(2, int(SR / f)); buf = rng.uniform(-1, 1, L); out = np.zeros(n)
    for i in range(n): out[i] = buf[i % L]; buf[i % L] = 0.4985 * (buf[i % L] + buf[(i + 1) % L])
    return out * np.exp(-np.arange(n) / SR * 1.3)
def tone(f, d, harm=(1, .5, .25), att=.02, rel=.3, vib=0):
    t = np.arange(int(d * SR)) / SR; ph = 2 * np.pi * f * t + (vib * np.sin(2 * np.pi * 5.2 * t) if vib else 0)
    return sum(a * np.sin(ph * (k + 1)) for k, a in enumerate(harm)) * np.minimum(1, t / att) * np.clip((d - t) / rel, 0, 1)
def add(buf, x, at, g=1.0):
    a = int(at * SR); b = min(len(buf), a + len(x))
    if b > a and a >= 0: buf[a:b] += x[:b - a] * g
cache = {}
def P(m):
    if m not in cache: cache[m] = pluck(hz(m))
    return cache[m]
mus = np.zeros(N); BEAT = 60 / 100 / 3; BAR = BEAT * 6
CH = [(62, [62, 65, 69]), (58, [58, 62, 65]), (60, [60, 64, 67]), (57, [57, 61, 64])]
def level(t):
    if t < SH["s10"]["start"]: return 0.55 if t > 1.5 else 0.35          # hook: tense, sparse
    if t < SH["s24"]["start"]: return 0.85                               # backstory: full, adventurous
    if t < SH["s31"]["start"]: return 0.8
    return 0.45                                                          # ending: thins out
for b in range(int(TOTAL / BAR) + 1):
    t0 = b * BAR; root, tri = CH[b % 4]; L = level(t0)
    add(mus, tone(hz(root - 24), BAR * .48, (1, .35, .1), rel=.15), t0, .22 * L); add(mus, tone(hz(root - 24 + (7 if b % 2 else 0)), BAR * .45, (1, .35, .1), rel=.15), t0 + BEAT * 3, .18 * L)
    for m in tri: add(mus, tone(hz(m - 12), BAR, (1, .2), att=.4, rel=.5, vib=.002), t0, .03 * L)
    pat = [tri[0], tri[1], tri[2], tri[1] + 12, tri[2], tri[1]]
    for i, m in enumerate(pat):
        if L > 0.5 or i % 3 == 0: add(mus, P(m), t0 + i * BEAT, (.09 if i % 3 == 0 else .06) * L)
    n = int(.35 * SR); tt = np.arange(n) / SR; th = np.sin(2 * np.pi * 70 * tt * (1 - tt)) * np.exp(-tt * 14)
    if L > 0.5: add(mus, th, t0, .25 * L); add(mus, th, t0 + BEAT * 3, .14 * L)
MOT = [(69, 1), (72, 1), (74, 2), (72, 1), (69, 1), (67, 2), (69, 4)]
for start in (SH["s11"]["start"] + 0.2, SH["s24"]["start"] + 0.3):
    t = start
    for m, n in MOT: add(mus, tone(hz(m + 12), n * BEAT * .95, (1, .08, .03), att=.04, rel=.08, vib=.004), t, .05); t += n * BEAT
mus = lp(mus, 0.35)
fade = np.ones(N); fi = int(1.0 * SR); fade[:fi] = np.linspace(0, 1, fi); fo = int(2.5 * SR); e = int(TOTAL * SR); fade[e - fo:e] = np.linspace(1, 0, fo); fade[e:] = 0
sf.write(B / "music.wav", (mus * fade).astype(np.float32), SR)

# ---------------- SFX ----------------
sfx = np.zeros(N); noise = lambda d: rng.uniform(-1, 1, int(d * SR))
SET0 = {"s01": "night", "s02": "night", "s03": "night", "s04": "night", "s06": "night", "s08": "night", "s21": "night", "s23": "night", "s30": "night", "s31": "night", "s32": "night",
       "s05": "sea", "s09": "sea", "s17": "sea", "s18": "sea", "s19": "sea", "s22": "sea", "s25": "harbor", "s26": "harbor", "s27": "harbor", "s28": "harbor", "s29": "harbor",
       "s11": "port", "s13": "port", "s14": "port", "s15": "port", "s16": "port"}
SET = {s["id"]: SET0.get(s["line"]) for s in TL["shots"]}; SET["s11a"] = "sea"
amb = {k: lp(lp(noise(TOTAL + 1), .04), .08) * 5 * (0.6 + 0.4 * np.sin(np.linspace(0, TOTAL * 1.1, int((TOTAL + 1) * SR)) + i)) for i, k in enumerate(["night", "sea", "harbor", "port"])}
gain = {"night": .10, "sea": .14, "harbor": .10, "port": .06}
for s in TL["shots"]:
    k = SET.get(s["id"]);
    if not k: continue
    a, b = int(s["start"] * SR), int(s["end"] * SR); seg = amb[k][a:b].copy(); r = min(len(seg) // 2, int(.05 * SR)); seg[:r] *= np.linspace(0, 1, r); seg[-r:] *= np.linspace(1, 0, r); sfx[a:b] += seg * gain[k]
# fuse sizzle on Blackbeard shots
for sid in ("s01", "s02", "s03", "s04", "s06", "s08", "s23", "s30", "s31", "s32a", "s32b"):
    s = SH[sid]; d = s["end"] - s["start"]; x = lp(noise(d), .7) * (0.4 + 0.6 * rng.uniform(0, 1, int(d * SR)) ** 10); add(sfx, x, s["start"], .025 if sid not in ("s04",) else .05)
s = SH["s21"]; x = lp(noise(1.5), .8) * np.exp(-np.arange(int(1.5 * SR)) / SR * 1.5); add(sfx, x, s["start"] + 1.5, .12)   # fuses ignite
# map-dive whooshes
def whoosh(d=.9, up=True):
    x = noise(d); a = np.linspace(.02, .6, len(x)) ** 2 if up else np.linspace(.6, .02, len(x)) ** 2; y = np.zeros_like(x); acc = 0
    for i in range(len(x)): acc += a[i] * (x[i] - acc); y[i] = acc
    return y * np.sin(np.linspace(0, np.pi, len(y)))
for sid, fr in (("s10", .62), ("s24", .35)): s = SH[sid]; add(sfx, whoosh(1.0), s["start"] + fr * (s["end"] - s["start"]) - .3, .35)
# label pops (soft wooden "tok") and the medicine-chest pop
def tok(f=520): tt = np.arange(int(.12 * SR)) / SR; return np.sin(2 * np.pi * f * tt * (1 + 2 * np.exp(-tt * 60))) * np.exp(-tt * 40)
for sid, fr in (("s03", .9), ("s11b", .7), ("s16a", .6), ("s18", .5), ("s23", .6), ("s28", .3), ("s30", .45)): add(sfx, tok(), SH[sid]["start"] + fr, .25)
add(sfx, tok(300), SH["s28"]["start"], .4)
def sparkle(): tt = np.arange(int(.6 * SR)) / SR; return sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * (6 + i * 3)) for i, f in enumerate([2093, 2637, 3136, 4186])) * .25
add(sfx, sparkle(), SH["s28"]["start"] + .1, .25)
# hands-up gasps -> short cloth rustles on the merchant shots
for sid in ("s05", "s22"): add(sfx, lp(noise(.25), .5) * np.hanning(int(.25 * SR)), SH[sid]["start"] + .3, .2)
sf.write(B / "sfx.wav", (sfx * fade).astype(np.float32), SR)
print("music + sfx", TOTAL)
