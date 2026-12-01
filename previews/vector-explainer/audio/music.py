# Original synthesized music bed + SFX, all generated from code (no samples) -> build/music.wav, build/sfx.wav
# Bed: 6/8 sea-shanty feel in D minor, 100 bpm (dotted quarter). Plucked strings (Karplus-Strong), bass, soft pad, frame drum, whistle motif.
# Sections follow the scene timeline (build/tl.json): sparse in the storm, full under the title, lighter under narration.
import json, pathlib, numpy as np, soundfile as sf
HERE = pathlib.Path(__file__).resolve().parent; B = HERE.parent / "build"; SR = 44100
TL = json.load(open(B / "tl.json")); TOTAL = TL["total"]; N = int(TOTAL * SR) + SR
rng = np.random.default_rng(7)
SC = {s["v"]: (s["start"], s["end"]) for s in TL["scenes"]}
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def pluck(f, d, bright=0.5):
    n = int(d * SR); L = max(2, int(SR / f)); buf = rng.uniform(-1, 1, L); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % L]; buf[i % L] = 0.5 * (buf[i % L] + buf[(i + 1) % L]) * (0.996 + 0.003 * bright)
    return out * np.exp(-np.arange(n) / SR * 1.2)
def tone(f, d, harm=(1, .5, .25), att=.02, rel=.3, vib=0):
    t = np.arange(int(d * SR)) / SR; ph = 2 * np.pi * f * t + (vib * np.sin(2 * np.pi * 5.2 * t) if vib else 0)
    y = sum(a * np.sin(ph * (k + 1)) for k, a in enumerate(harm)); env = np.minimum(1, t / att) * np.minimum(1, (d - t) / rel).clip(0, 1); return y * env
from scipy.signal import lfilter
def lp(x, a):  # one-pole lowpass
    return lfilter([a], [1, a - 1], x)
def add(buf, x, at, g=1.0):
    a = int(at * SR); b = min(len(buf), a + len(x));
    if b > a: buf[a:b] += x[:b - a] * g
# pre-render plucks per pitch (cache)
cache = {}
def P(m, d=1.2):
    k = (m, d)
    if k not in cache: cache[k] = pluck(hz(m), d)
    return cache[k]
mus = np.zeros(N); BEAT = 60 / 100 / 3  # eighth note in 6/8 (dotted quarter = 100 bpm)
BAR = BEAT * 6
CH = [(62, [62, 65, 69]), (58, [58, 62, 65]), (60, [60, 64, 67]), (57, [57, 61, 64])]  # Dm Bb C A
def level(t):
    if t < SC["title"][0] - 0.3: return 0.35          # storm: sparse
    if t < SC["title"][1] - 0.4: return 1.0           # title: full
    if SC["quote"][0] - 0.2 < t < SC["quote"][1]: return 0.15
    if t > SC["end"][0]: return 0.9
    return 0.7
nb = int(TOTAL / BAR) + 1
for b in range(nb):
    t0 = b * BAR; root, tri = CH[b % 4]; L = level(t0)
    # bass on beats 1 and 4
    add(mus, tone(hz(root - 24), BAR * 0.48, (1, .35, .1), rel=.15), t0, .22 * L); add(mus, tone(hz(root - 24 + (7 if b % 2 else 0)), BAR * 0.45, (1, .35, .1), rel=.15), t0 + BEAT * 3, .18 * L)
    # pad
    for m in tri: add(mus, tone(hz(m - 12), BAR, (1, .2), att=.4, rel=.5, vib=.002), t0, .028 * L)
    # plucked arpeggio (6 eighths)
    if L > 0.3:
        pat = [tri[0], tri[1], tri[2], tri[1] + 12, tri[2], tri[1]]
        for i, m in enumerate(pat): add(mus, P(m), t0 + i * BEAT, (.09 if i % 3 == 0 else .06) * L)
    # frame drum: low thump on 1, softer on 4
    th = np.sin(2 * np.pi * 70 * np.arange(int(.35 * SR)) / SR * (1 - np.arange(int(.35 * SR)) / SR)) * np.exp(-np.arange(int(.35 * SR)) / SR * 14)
    if L > 0.3: add(mus, th, t0, .25 * L); add(mus, th, t0 + BEAT * 3, .14 * L)
# whistle motif over the title and the ending
MOT = [(69, 1), (72, 1), (74, 2), (72, 1), (69, 1), (67, 2), (69, 4)]
for start in (SC["title"][0] + 0.2, SC["end"][0] + BAR * 2):
    t = start
    for m, n in MOT: add(mus, tone(hz(m + 12), n * BEAT * 0.95, (1, .08, .03), att=.04, rel=.08, vib=.004), t, .05); t += n * BEAT
mus = lp(mus, 0.35)
# fade in/out
fade = np.ones(N); fi = int(1.5 * SR); fade[:fi] = np.linspace(0, 1, fi); fo = int(3 * SR); e = int(TOTAL * SR); fade[e - fo:e] = np.linspace(1, 0, fo); fade[e:] = 0
mus *= fade
sf.write(B / "music.wav", mus.astype(np.float32), SR)

# ---------------- SFX ----------------
sfx = np.zeros(N)
def noise(d): return rng.uniform(-1, 1, int(d * SR))
# rain + wind bed in the storm
s0, s1 = SC["storm"]; r = lp(noise(s1 - s0 + 1), 0.25) * 0.22; r *= np.minimum(1, np.linspace(0, 6, len(r))) * np.minimum(1, np.linspace(6, 0, len(r))); add(sfx, r, s0)
w = lp(lp(noise(s1 - s0 + 1), 0.01), 0.02) * 6 * (1 + 0.5 * np.sin(np.linspace(0, 9, int((s1 - s0 + 1) * SR)))); add(sfx, w * np.minimum(1, np.linspace(6, 0, len(w))), s0, 0.5)
# thunder at each lightning strike (matches scenes/storm.js strikes)
for st in (0.9, 3.6, 6.4, 8.3):
    d = 2.6; th = lp(lp(noise(d), 0.03), 0.05) * 14; env = np.exp(-np.arange(len(th)) / SR * 1.6) * (1 + 0.6 * np.sin(np.arange(len(th)) / SR * 9)); crack = lp(noise(.2), .6) * np.exp(-np.arange(int(.2 * SR)) / SR * 30)
    add(sfx, th * env, s0 + st + 0.15, 0.55); add(sfx, crack, s0 + st, 0.25)
# whoosh on each scene change
for s in TL["scenes"][1:]:
    d = .6; x = noise(d); a = np.linspace(0.02, 0.5, len(x)) ** 2; y = np.zeros_like(x); acc = 0
    for i in range(len(x)): acc += a[i] * (x[i] - acc); y[i] = acc
    add(sfx, y * np.sin(np.linspace(0, np.pi, len(y))), s["start"] - 0.35, 0.18)
# coin clinks in the loot scene, stamp thuds in port/myth, harbour waves in port/end
def clink(): t = np.arange(int(.25 * SR)) / SR; return (np.sin(2 * np.pi * 3200 * t) + .6 * np.sin(2 * np.pi * 4710 * t) + .3 * np.sin(2 * np.pi * 6100 * t)) * np.exp(-t * 22)
l0 = SC["loot"][0]; lines = [s for s in TL["scenes"] if s["v"] == "loot"][0]["lines"]
for i in range(18): add(sfx, clink(), lines[1]["start"] + 1.2 + i * 0.09 + rng.uniform(0, .04), 0.05)
for i in range(16): add(sfx, clink(), lines[1]["start"] + 3.0 + i * 0.07 + rng.uniform(0, .04), 0.05)
def thud(): t = np.arange(int(.4 * SR)) / SR; return np.sin(2 * np.pi * 90 * t * (1 - t)) * np.exp(-t * 16) + lp(rng.uniform(-1, 1, len(t)), .3) * np.exp(-t * 40) * .5
def at(scene, li, fr):
    sc = [s for s in TL["scenes"] if s["v"] == scene][0]; l = sc["lines"][li]; return l["start"] + fr * (l["end"] - l["start"])
add(sfx, thud(), at("port", 1, 0.58), 0.35); add(sfx, thud(), at("myth", 0, 0.4), 0.35); add(sfx, thud(), at("myth", 0, 0.88), 0.35)
for sc in ("port", "end", "charleston"):
    a, b = SC[sc]; x = lp(lp(noise(b - a), 0.05), 0.1) * 5 * (0.6 + 0.4 * np.sin(np.linspace(0, (b - a) * 1.2, int((b - a) * SR)))); x *= np.minimum(1, np.minimum(np.linspace(0, 3, len(x)), np.linspace(3, 0, len(x)))); add(sfx, x, a, 0.12)
# fuse sizzle under Blackbeard
a, b = SC["beard"][0], SC["quote"][1]; x = lp(noise(b - a), .7) * (0.5 + 0.5 * rng.uniform(0, 1, int((b - a) * SR)) ** 8); x *= np.minimum(1, np.minimum(np.linspace(0, 4, len(x)), np.linspace(4, 0, len(x)))); add(sfx, x, a, 0.035)
sfx *= fade
sf.write(B / "sfx.wav", sfx.astype(np.float32), SR)
print("music + sfx written", TOTAL)
