# Original synthesized bed + SFX for the Ned theory pilot (no samples). 4/4 at 104 bpm, light synth-pop in B minor -> D major for the payoff.
import json, os, pathlib, numpy as np, soundfile as sf
from scipy.signal import lfilter
HERE = pathlib.Path(__file__).resolve().parent; B = pathlib.Path(os.environ["BUILD"]).resolve() if os.environ.get("BUILD") else HERE.parent / "build"; SR = 44100
TL = json.load(open(B / "tl.json")); TOTAL = TL["total"]; N = int(TOTAL * SR) + SR
SH = {s["id"]: s for s in TL["shots"]}
for s in TL["shots"]: SH.setdefault(s.get("line", s["id"]), s)
rng = np.random.default_rng(5); hz = lambda m: 440 * 2 ** ((m - 69) / 12); lp = lambda x, a: lfilter([a], [1, a - 1], x)
def tone(f, d, harm=(1, .5, .25), att=.01, rel=.2, vib=0):
    t = np.arange(int(d * SR)) / SR; ph = 2 * np.pi * f * t + (vib * np.sin(2 * np.pi * 5 * t) if vib else 0)
    return sum(a * np.sin(ph * (k + 1)) for k, a in enumerate(harm)) * np.minimum(1, t / att) * np.clip((d - t) / rel, 0, 1)
def pluck(f, d=0.5): t = np.arange(int(d * SR)) / SR; return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) + .15 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 7)
def add(buf, x, at, g=1.0, fades=False):
    if fades: x = x.copy(); n = min(len(x) // 2, int(.008 * SR)); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
    a = int(at * SR); b = min(len(buf), a + len(x))
    if b > a and a >= 0: buf[a:b] += x[:b - a] * g
BEAT = 60 / 104; BAR = BEAT * 4
MINOR = [(59, [59, 62, 66]), (55, [55, 59, 62]), (62, [62, 66, 69]), (57, [57, 61, 64])]     # Bm G D A
MAJOR = [(62, [62, 66, 69]), (57, [57, 61, 64]), (59, [59, 62, 66]), (55, [55, 59, 62])]     # D A Bm G
PILOT = "s08" in SH   # Episode sections: one steady "clues"-level bed + per-shot SFX cues from tl.json ("sfx": [[name, at_s, gain], ...])
t_recap, t_clue, t_counter, t_pay = (SH["s08"]["start"], SH["s11"]["start"], SH["s18"]["start"], SH["s21"]["start"]) if PILOT else (-2, -1, 1e9, 1e9)
def section(t):
    if t < t_recap: return 'hook'
    if t < t_clue: return 'recap'
    if t < t_counter: return 'clues'
    if t < t_pay: return 'counter'
    return 'payoff'
L = {'hook': .55, 'recap': .6, 'clues': .9, 'counter': .5, 'payoff': .85}
# one continuous bed: every layer plays the whole length; each layer's level follows a smoothed (1.5 s) section envelope, so sections crossfade instead of switching
LAYERS = {'bass': {k: 1 for k in L}, 'pad': {k: 1 for k in L}, 'pluck': {'hook': 1, 'recap': .25, 'clues': 1, 'counter': .2, 'payoff': 1}, 'drums': {'hook': 0, 'recap': 0, 'clues': 1, 'counter': .15, 'payoff': 1}, 'lead': {'hook': 0, 'recap': 1, 'clues': 0, 'counter': .6, 'payoff': 0}}
lay = {k: np.zeros(N) for k in LAYERS}
for b in range(int(TOTAL / BAR) + 2):
    t0 = b * BAR; sec = section(t0); root, tri = (MAJOR if sec == 'payoff' else MINOR)[b % 4]
    add(lay['bass'], tone(hz(root - 24), BAR * .98, (1, .3, .1), att=.02, rel=.3), t0, .2)
    for m in tri: add(lay['pad'], tone(hz(m - 12), BAR * 1.02, (1, .25), att=.3, rel=.45, vib=.003), t0, .025)
    for i in range(8): add(lay['pluck'], pluck(hz(tri[i % 3] + (12 if i % 4 == 3 else 0))), t0 + i * BEAT / 2, .07 if i % 2 == 0 else .05)
    n = int(.3 * SR); tt = np.arange(n) / SR; kick = np.sin(2 * np.pi * 60 * tt * (1 - tt * 1.5)) * np.exp(-tt * 16)
    for i in range(4): add(lay['drums'], kick, t0 + i * BEAT, .3)
    for i in range(8): h = lp(rng.uniform(-1, 1, int(.05 * SR)), .9) * np.exp(-np.arange(int(.05 * SR)) / SR * 80); add(lay['drums'], h - lp(h, .2), t0 + i * BEAT / 2 + BEAT / 4, .06)
    for i in range(4): add(lay['lead'], tone(hz(tri[i % 3] + 12), BEAT * .9, (1, .05), att=.2, rel=.3, vib=.006), t0 + i * BEAT, .05)
tt = np.arange(N) / SR; secs = np.array([section(x) for x in tt[::441]])
def env(table):
    e = np.array([table[x] * L[x] for x in secs]); k = int(1.5 * 100); e = np.convolve(np.pad(e, k, mode='edge'), np.ones(k) / k, 'same')[k:-k]
    return np.interp(tt, tt[::441][:len(e)], e)
mus = sum(lay[k] * env(LAYERS[k]) for k in LAYERS)
mus = lp(mus, .4)
fade = np.ones(N); fi = int(1.0 * SR); fade[:fi] = np.linspace(0, 1, fi) ** 2; fo = int(2.0 * SR); e = int(TOTAL * SR); fade[e - fo:e] = np.linspace(1, 0, fo) ** 2; fade[e:] = 0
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
def fx(x, at, g): add(sfx, x, at, g, fades=True)
def thwip(): tt = np.arange(int(.22 * SR)) / SR; f = 2600 * np.exp(-tt * 9) + 500; return (np.sin(2 * np.pi * np.cumsum(f) / SR) * .6 + lp(noise(.22), .5) * .4) * np.exp(-tt * 14)
def keys(d): x = np.zeros(int(d * SR)); [add(x, tok(900 + 300 * rng.uniform()) * .5, t) for t in np.cumsum(rng.uniform(.07, .16, int(d / .1)))]; return x
FX = {"whoosh": lambda: whoosh(.9), "thwip": thwip, "shimmer": lambda: shimmer(1.4), "crackle": lambda: crackle(1.2), "tok": tok, "keys": lambda: keys(1.2)}
for s0 in TL["shots"]:
    for name, at, gn in s0.get("sfx", []): fx(FX[name](), s0["start"] + at, gn)
for sid in ("s05", "s16b") if PILOT else (): fx(whoosh(.9), SH[sid]["start"] + .1, .2); fx(thwip(), SH[sid]["start"] + .35, .2)
if PILOT:
  fx(thwip(), SH["s04b"]["start"] + .75, .22)
  for sid in ("s08a", "s08b", "s09a"): fx(shimmer(SH[sid]["end"] - SH[sid]["start"]), SH[sid]["start"], .2)
  s9 = SH["s09b"]; fx(lp(noise(.6), .3) * np.exp(-np.arange(int(.6 * SR)) / SR * 6), s9["start"] + .3, .4); fx(crackle(1.2), s9["start"] + .3, .5)
  for sid in ("s12a", "s12b", "s24a", "s24b"): s0 = SH[sid]; fx(shimmer(1.4) * 1.2 + crackle(1.4)[:int(1.4 * SR)] * .6, s0["start"] + .1, .22 if sid in ("s12a", "s12b") else .12)
  for sid, fr in (("s01b", .3), ("s03", .2), ("s06", .25), ("s14b", .5), ("s22", .3)): fx(tok(), SH[sid]["start"] + fr, .18)
  for sid in ("s14b", "s16a", "s23b"): s0 = SH[sid]; fx(keys(min(1.4, s0["end"] - s0["start"] - .4)), s0["start"] + .2, .1)
  s0 = SH["s15"]; [fx(np.sin(2 * np.pi * 1400 * np.arange(int(.08 * SR)) / SR) * np.exp(-np.arange(int(.08 * SR)) / SR * 30), s0["start"] + .4 + i * .55, .1) for i in range(4)]
  s0 = SH["s19b"]; fx(lp(noise(.15), .5) * np.exp(-np.arange(int(.15 * SR)) / SR * 30), s0["start"] + 1.2, .3)   # handshake clap
# continuous city hum, faded up/down over 0.4 s around outdoor shots (no hard edges at cuts)
amb = np.zeros(N)
for s0 in TL["shots"]:
    if s0.get("outdoor") or any(s0["id"].startswith(x) for x in ("s04b", "s05", "s08c", "s10a", "s16b", "s18", "s23a", "s24c")): amb[int(s0["start"] * SR):int(s0["end"] * SR)] = 1
k = int(.4 * SR); c = np.cumsum(np.concatenate([np.zeros(k // 2), amb, np.zeros(k - k // 2)])); amb = (c[k:] - c[:-k])[:N] / k   # O(N) moving average (was a direct convolution)
if amb.any(): sfx += lp(lp(noise(N / SR), .03), .06)[:N] * 4 * amb * .08
sf.write(B / "sfx.wav", (sfx * fade).astype(np.float32), SR)
print("music + sfx", TOTAL)
