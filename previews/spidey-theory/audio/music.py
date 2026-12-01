# Original synthesized bed + SFX for the Ned theory pilot (no samples). 4/4 at 104 bpm, light synth-pop in B minor -> D major for the payoff.
import json, pathlib, numpy as np, soundfile as sf
from scipy.signal import lfilter
HERE = pathlib.Path(__file__).resolve().parent; B = HERE.parent / "build"; SR = 44100
TL = json.load(open(B / "tl.json")); TOTAL = TL["total"]; N = int(TOTAL * SR) + SR
SH = {s["id"]: s for s in TL["shots"]}
for s in TL["shots"]: SH.setdefault(s["line"], s)
rng = np.random.default_rng(5); hz = lambda m: 440 * 2 ** ((m - 69) / 12); lp = lambda x, a: lfilter([a], [1, a - 1], x)
def tone(f, d, harm=(1, .5, .25), att=.01, rel=.2, vib=0):
    t = np.arange(int(d * SR)) / SR; ph = 2 * np.pi * f * t + (vib * np.sin(2 * np.pi * 5 * t) if vib else 0)
    return sum(a * np.sin(ph * (k + 1)) for k, a in enumerate(harm)) * np.minimum(1, t / att) * np.clip((d - t) / rel, 0, 1)
def pluck(f, d=0.5): t = np.arange(int(d * SR)) / SR; return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) + .15 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 7)
def add(buf, x, at, g=1.0):
    a = int(at * SR); b = min(len(buf), a + len(x))
    if b > a and a >= 0: buf[a:b] += x[:b - a] * g
BEAT = 60 / 104; BAR = BEAT * 4
MINOR = [(59, [59, 62, 66]), (55, [55, 59, 62]), (62, [62, 66, 69]), (57, [57, 61, 64])]     # Bm G D A
MAJOR = [(62, [62, 66, 69]), (57, [57, 61, 64]), (59, [59, 62, 66]), (55, [55, 59, 62])]     # D A Bm G
t_recap, t_clue, t_counter, t_pay = SH["s08"]["start"], SH["s11"]["start"], SH["s18"]["start"], SH["s21"]["start"]
def section(t):
    if t < t_recap: return 'hook'
    if t < t_clue: return 'recap'
    if t < t_counter: return 'clues'
    if t < t_pay: return 'counter'
    return 'payoff'
L = {'hook': .55, 'recap': .6, 'clues': .9, 'counter': .5, 'payoff': .85}
mus = np.zeros(N)
for b in range(int(TOTAL / BAR) + 1):
    t0 = b * BAR; sec = section(t0); lv = L[sec]; root, tri = (MAJOR if sec == 'payoff' else MINOR)[b % 4]
    add(mus, tone(hz(root - 24), BAR * .95, (1, .3, .1), rel=.3), t0, .2 * lv)
    for m in tri: add(mus, tone(hz(m - 12), BAR, (1, .25), att=.3, rel=.4, vib=.003), t0, .025 * lv)
    if sec in ('clues', 'payoff', 'hook'):
        for i in range(8): add(mus, pluck(hz(tri[i % 3] + (12 if i % 4 == 3 else 0))), t0 + i * BEAT / 2, (.07 if i % 2 == 0 else .05) * lv)
    if sec in ('clues', 'payoff'):
        n = int(.3 * SR); tt = np.arange(n) / SR; kick = np.sin(2 * np.pi * 60 * tt * (1 - tt * 1.5)) * np.exp(-tt * 16)
        for i in range(4): add(mus, kick, t0 + i * BEAT, .3 * lv)
        for i in range(8): h = lp(rng.uniform(-1, 1, int(.05 * SR)), .9) * np.exp(-np.arange(int(.05 * SR)) / SR * 80); add(mus, h - lp(h, .2), t0 + i * BEAT / 2 + BEAT / 4, .06 * lv)
    if sec == 'recap':
        for i in range(4): add(mus, tone(hz(tri[i % 3] + 12), BEAT * .9, (1, .05), att=.2, rel=.3, vib=.006), t0 + i * BEAT, .03)
mus = lp(mus, .4)
fade = np.ones(N); fi = int(.8 * SR); fade[:fi] = np.linspace(0, 1, fi); fo = int(2.5 * SR); e = int(TOTAL * SR); fade[e - fo:e] = np.linspace(1, 0, fo); fade[e:] = 0
sf.write(B / "music.wav", (mus * fade).astype(np.float32), SR)
# ---- SFX ----
sfx = np.zeros(N); noise = lambda d: rng.uniform(-1, 1, int(d * SR))
def whoosh(d=.8):
    x = noise(d); a = np.linspace(.02, .6, len(x)) ** 2; y = np.zeros_like(x); acc = 0
    for i in range(len(x)): acc += a[i] * (x[i] - acc); y[i] = acc
    return y * np.sin(np.linspace(0, np.pi, len(y)))
def tok(f=520): tt = np.arange(int(.12 * SR)) / SR; return np.sin(2 * np.pi * f * tt * (1 + 2 * np.exp(-tt * 60))) * np.exp(-tt * 40)
def shimmer(d=1.5): tt = np.arange(int(d * SR)) / SR; return sum(np.sin(2 * np.pi * f * tt + i) * (0.5 + 0.5 * np.sin(tt * (3 + i))) for i, f in enumerate([1320, 1760, 2093, 2640])) * np.exp(-tt * 1.2) * .2
def crackle(d=1.2): x = noise(d) * (rng.uniform(0, 1, int(d * SR)) > .995); return lfilter([1], [1, -.9], x) * .5
for sid in ("s05", "s16b"): add(sfx, whoosh(.9), SH[sid]["start"] + .1, .45)
for sid in ("s08a", "s08b", "s09a"): add(sfx, shimmer(SH[sid]["end"] - SH[sid]["start"]), SH[sid]["start"], .25)
s = SH["s09b"]; add(sfx, lp(noise(.6), .3) * np.exp(-np.arange(int(.6 * SR)) / SR * 6), s["start"] + .3, .5); add(sfx, crackle(1.2), s["start"] + .3, .6)
for sid in ("s12a", "s12b", "s13", "s24a", "s24b"): s = SH[sid]; add(sfx, crackle(s["end"] - s["start"]) + lp(noise(s["end"] - s["start"]), .2) * .15, s["start"], .35 if sid in ("s12a", "s12b") else .15)
for sid, fr in (("s01b", .3), ("s03", .2), ("s06", .25), ("s14", .5), ("s22", .3)): add(sfx, tok(), SH[sid]["start"] + fr, .25)
s = SH["s15"]; [add(sfx, np.sin(2 * np.pi * 1400 * np.arange(int(.08 * SR)) / SR) * np.exp(-np.arange(int(.08 * SR)) / SR * 30), s["start"] + .4 + i * .55, .12) for i in range(4)]
s = SH["s19b"]; add(sfx, lp(noise(.15), .5) * np.exp(-np.arange(int(.15 * SR)) / SR * 30), s["start"] + 1.2, .4)   # handshake clap
for s in TL["shots"]:   # room tone: city hum on rooftop/canyon, school murmur in hallway
    k = s["id"]; d = s["end"] - s["start"]; base = lp(lp(noise(d), .03), .06) * 4
    if any(k.startswith(x) for x in ("s04", "s05", "s10a", "s16b", "s18", "s23")): add(sfx, base, s["start"], .1)
sf.write(B / "sfx.wav", (sfx * fade).astype(np.float32), SR)
print("music + sfx", TOTAL)
