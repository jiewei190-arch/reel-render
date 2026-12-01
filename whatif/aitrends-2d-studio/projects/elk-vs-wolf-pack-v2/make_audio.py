"""Original, fully synthesized audio for Elk vs Wolf Pack v2 (no samples, no narration).
- music.wav: hype drum-driven cue, 100 bpm, D minor: taiko-style toms, kick, snare/clap, hats, distorted bass ostinato, brass-ish stabs.
  Sections follow story/shots.json section times (MUSIC below). Ends on a hit so it can loop.
- sfx/*.wav: growl, snarl (x2), elk bugle, elk grunt, hoof thud, crowd "OHHH" (x2), whoosh-big, impact-big, dirt.
Usage (Chatterbox venv has numpy/scipy/soundfile): python make_audio.py"""
import os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
SR = 44100
P = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(7)
T = lambda d: np.arange(int(d * SR)) / SR
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def env(n, a, d, s=0.0, r=0.0, total=None):
    a, d = int(a * SR), int(d * SR); e = np.concatenate([np.linspace(0, 1, max(a, 1)), np.linspace(1, s, max(d, 1))])
    return e if total is None else np.pad(e, (0, max(0, total - len(e))), constant_values=s)[:total]
def norm(x, p=0.89): return x / (np.max(np.abs(x)) + 1e-9) * p
def save(name, x): sf.write(os.path.join(P, name), norm(x).astype(np.float32), SR)

# ------------------------------------------------------------------ SFX
def formant(src, fs, bws, gains):
    return sum(g * bp(src, max(40, f - b / 2), f + b / 2) for f, b, g in zip(fs, bws, gains))
def pulses(f0, dur, jitter=0.08, seed=1):
    r = np.random.default_rng(seed); n = int(dur * SR); out = np.zeros(n); t = 0.0
    while t < dur:
        i = int(t * SR); out[i:i + 30] += np.hanning(30)[: n - i] if i < n else 0
        f = f0(t) if callable(f0) else f0; t += (1 / f) * (1 + r.normal(0, jitter))
    return out
def growl(dur=1.4, f0=70, seed=1):
    src = pulses(lambda t: f0 * (1 + 0.15 * np.sin(t * 9)), dur, 0.12, seed) + 0.25 * rng.normal(size=int(dur * SR))
    x = formant(src, [320, 820, 2300], [180, 300, 900], [1.0, 0.7, 0.25])
    am = 0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 27 * T(dur))) * 0.5 + 0.2 * np.sin(2 * np.pi * 3 * T(dur))
    return np.tanh(3 * x * am * env(len(x), 0.12, dur - 0.3, 0.0, total=len(x)))
def snarl(dur=0.9, seed=2):
    n = int(dur * SR); src = pulses(lambda t: 150 + 60 * t, dur, 0.15, seed) + 0.8 * rng.normal(size=n)
    x = formant(src, [900, 1900, 3200], [500, 800, 1200], [0.8, 1.0, 0.5])
    return np.tanh(4 * x * env(n, 0.02, dur - 0.05, 0.0, total=n) * (0.7 + 0.3 * np.sin(2 * np.pi * 31 * T(dur))))
def bugle(dur=2.4):
    t = T(dur); n = len(t)
    f = np.interp(t, [0, 0.35, 0.7, 1.6, 1.9, dur], [380, 420, 1350, 1450, 900, 600])   # grunt -> rising whistle -> fall
    f = f * (1 + 0.012 * np.sin(2 * np.pi * 6 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)
    breath = bp(rng.normal(size=n), 900, 3000) * 0.25
    low = pulses(110, dur, 0.1, 5); low = formant(low, [400, 900], [200, 300], [1, 0.6]) * env(n, 0.05, 0.6, 0.0, total=n) * 2.5
    e = np.interp(t, [0, 0.1, 0.5, 1.7, 2.0, dur], [0, 0.6, 1.0, 0.9, 0.2, 0])
    # three chesty grunts at the end ("yelps")
    gr = np.zeros(n)
    for k, t0 in enumerate([1.95, 2.12, 2.27]):
        i = int(t0 * SR); g = growl(0.12, 130, 10 + k); gr[i:i + len(g)] += g[: n - i] * 0.6
    return np.tanh(1.5 * (tone * e + breath * e + low)) + gr
def grunt(dur=0.45): return growl(dur, 95, 4) * 0.9
def thud(dur=0.5):
    t = T(dur); n = len(t); body = np.sin(2 * np.pi * (55 + 60 * np.exp(-t * 30)) * t) * np.exp(-t * 9)
    click = hp(rng.normal(size=n), 1500) * np.exp(-t * 80) * 0.4; dirt = bp(rng.normal(size=n), 300, 2500) * np.exp(-t * 7) * 0.35
    return body + click + dirt
def crowd(dur=2.2, seed=3, big=True):
    r = np.random.default_rng(seed); t = T(dur); n = len(t); x = np.zeros(n)
    for v in range(46):
        f0 = r.uniform(105, 260) * (1 + 0.5 * big * np.interp(t, [0, 0.25, 1.2, dur], [0.0, 0.18, 0.05, -0.05]))
        ph = 2 * np.pi * np.cumsum(f0 * (1 + 0.01 * np.sin(2 * np.pi * r.uniform(4, 7) * t + r.uniform(0, 6)))) / SR
        saw = sum(np.sin(k * ph) / k for k in range(1, 9)); st = r.uniform(0, 0.15)
        x += saw * np.clip((t - st) * 6, 0, 1) * r.uniform(0.5, 1)
    x = formant(x, [480, 860, 2500], [220, 260, 600], [1.0, 0.55, 0.12]) + bp(r.normal(size=n), 300, 4000) * 0.6
    return x * np.interp(t, [0, 0.12, 0.45, 1.3, dur], [0, 0.8, 1.0, 0.55, 0])
def whoosh(dur=0.55):
    t = T(dur); n = len(t); x = rng.normal(size=n); out = np.zeros(n); seg = 2048
    for i in range(0, n, seg):
        k = i / n; f = 300 + 3500 * np.sin(np.pi * k) ** 2; out[i:i + seg] = bp(x[i:i + seg], f * 0.6, f * 1.4)
    return out * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5
def impact(dur=1.2):
    t = T(dur); n = len(t); boom = np.sin(2 * np.pi * (40 + 80 * np.exp(-t * 25)) * t) * np.exp(-t * 4)
    crack = hp(rng.normal(size=n), 800) * np.exp(-t * 35); tail = lp(rng.normal(size=n), 900) * np.exp(-t * 5) * 0.5
    return np.tanh(2.2 * (boom + 0.7 * crack + tail))
def dirt(dur=0.7):
    t = T(dur); n = len(t); x = np.zeros(n)
    for _ in range(60):
        i = int(rng.uniform(0, 0.5) * SR); g = bp(rng.normal(size=400), 1500, 6000) * np.hanning(400); x[i:i + 400] += g[: n - i] * rng.uniform(0.2, 1)
    return x + bp(rng.normal(size=n), 200, 1200) * np.exp(-t * 6) * 0.5

os.makedirs(os.path.join(P, 'sfx'), exist_ok=True)
for name, x in [('growl', growl()), ('growl2', growl(1.0, 85, 9)), ('snarl', snarl()), ('snarl2', snarl(0.7, 8)), ('bugle', bugle()),
                ('grunt', grunt()), ('thud', thud()), ('crowd_ooh', crowd(2.2, 3)), ('crowd_ohh', crowd(2.6, 11)), ('whoosh', whoosh()),
                ('impact', impact()), ('dirt', dirt())]:
    save(f'sfx/{name}.wav', x)

# ------------------------------------------------------------------ MUSIC (100 bpm, D minor)
BPM = 100; B = 60 / BPM; S16 = B / 4
import json
story = json.load(open(os.path.join(P, 'story', 'shots.json'))); DUR = story['duration']
SEC = story.get('musicSections', [[0, 1.2, 'intro'], [1.2, 4.8, 'build'], [4.8, 31.4, 'fight'], [31.4, 34.8, 'break'], [34.8, DUR, 'finale']])
n = int(DUR * SR) + SR; mus = np.zeros((n, 2))
def add(x, t0, g=1.0, pan=0.0):
    i = int(t0 * SR); x = x[: max(0, n - i)]; mus[i:i + len(x), 0] += x * g * (1 - max(0, pan)); mus[i:i + len(x), 1] += x * g * (1 + min(0, pan))
def kick():
    t = T(0.35); return np.sin(2 * np.pi * (45 + 110 * np.exp(-t * 35)) * t) * np.exp(-t * 9) + hp(rng.normal(size=len(t)), 2000) * np.exp(-t * 200) * 0.3
def tom(f):
    t = T(0.6); return np.tanh(1.8 * np.sin(2 * np.pi * (f + f * 0.6 * np.exp(-t * 20)) * t) * np.exp(-t * 6)) + lp(rng.normal(size=len(t)), 400) * np.exp(-t * 12) * 0.3
def snare():
    t = T(0.3); return 0.6 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25) + bp(rng.normal(size=len(t)), 1200, 7000) * np.exp(-t * 14)
def hat(o=False):
    t = T(0.25 if o else 0.06); return hp(rng.normal(size=len(t)), 7000) * np.exp(-t * (12 if o else 70)) * 0.5
def bassnote(f, d):
    t = T(d); ph = 2 * np.pi * f * t; x = np.sign(np.sin(ph)) * 0.5 + np.sin(ph / 2) * 0.6
    return np.tanh(2.5 * lp(x, 500)) * env(len(t), 0.005, d, 0.6, total=len(t)) * np.exp(-t * 1.2)
def stab(fs, d=0.4):
    t = T(d); x = sum(sum(np.sin(2 * np.pi * f * k * t) / k ** 1.3 for k in range(1, 7)) for f in fs)
    return lp(np.tanh(1.5 * x), 2500) * env(len(t), 0.01, d, 0.0, total=len(t))
D2, F2, G2, A2, Bb2, C3 = 73.42, 87.31, 98.0, 110.0, 116.54, 130.81
RIFF = [D2, D2, F2, D2, G2, D2, A2, Bb2]   # one 8th each
CH = [[293.7, 349.2, 440.0], [233.1, 293.7, 349.2], [261.6, 329.6, 392.0], [220.0, 277.2, 329.6]]   # Dm Bb C A
K, Sn, Hh, Ho = kick(), snare(), hat(), hat(True)
for t0, t1, kind in SEC:
    nbeats = int(np.ceil((t1 - t0) / B))
    for b in range(nbeats):
        tb = t0 + b * B
        if tb >= t1: break
        bar_pos = b % 4
        if kind == 'intro':
            if b == 0: add(tom(70), tb, 1.2); add(stab(CH[0], 1.0), tb, 0.5)
        elif kind == 'build':
            add(tom(80 if bar_pos % 2 == 0 else 110), tb, 0.9, -0.3 if bar_pos % 2 else 0.3); add(tom(160), tb + B / 2, 0.4)
            add(Hh, tb + B / 2, 0.5); add(K, tb, 0.8)
        elif kind in ('fight', 'finale'):
            add(K, tb, 1.0)
            if bar_pos in (1, 3): add(Sn, tb, 0.8)
            if bar_pos == 3: add(K, tb + B * 0.75, 0.7)
            for s in range(4): add(Hh if s % 2 == 0 or kind == 'finale' else Ho * 0.6, tb + s * S16, 0.45 if s % 2 else 0.6, 0.3)
            if bar_pos == 0: add(tom(75), tb, 0.8, -0.4); add(stab(CH[(b // 4) % 4], 0.35), tb, 0.35)
            if bar_pos == 2: add(tom(100), tb + B / 2, 0.6, 0.4)
            for e in range(2): add(bassnote(RIFF[(b * 2 + e) % 8], B / 2), tb + e * B / 2, 0.55)
        elif kind == 'break':
            if bar_pos == 0: add(tom(65), tb, 1.0); add(bassnote(D2, B * 2), tb, 0.5)
            add(Hh, tb + B / 2, 0.3)
    if kind == 'finale': add(tom(60), t1 - 0.05, 1.3); add(stab(CH[0], 1.2), t1 - 0.6, 0.0)
# riser into the fight and a big downbeat at the WINNER
for t0, t1, kind in SEC:
    if kind == 'fight': r = whoosh(1.2) * np.linspace(0, 1, int(1.2 * SR)); add(r, t0 - 1.2, 0.4)
    if kind == 'finale': add(impact(), t0, 0.7); add(stab(CH[0], 1.4), t0, 0.6)
mus = mus[: int(DUR * SR)]; mus = hp(mus.T, 30).T
sf.write(os.path.join(P, 'input', 'music.wav'), norm(mus, 0.9).astype(np.float32), SR)
sf.write(os.path.join(P, 'input', 'silence.wav'), np.zeros(int(DUR * SR), np.float32), SR)
print('audio ok', DUR)
