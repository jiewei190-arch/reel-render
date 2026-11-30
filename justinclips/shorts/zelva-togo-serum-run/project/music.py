"""Synthesized low tense score (no samples, no third-party audio). music.py out.wav seconds"""
import sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt

sr = 48000; T = float(sys.argv[2]); n = int(T * sr); t = np.arange(n) / sr
rng = np.random.default_rng(7)

def lp(x, f, o=4): return sosfilt(butter(o, f, "low", fs=sr, output="sos"), x)
def bp(x, a, b): return sosfilt(butter(2, [a, b], "band", fs=sr, output="sos"), x)
def saw(f, ph=0): return 2 * ((t * f + ph) % 1) - 1

# chord roots (Hz) every 8 s: Dm, Bb, Gm, A  (D minor, low register)
prog = [(73.42, [1, 1.189, 1.498]), (58.27, [1, 1.26, 1.498]), (49.0, [1, 1.189, 1.498]), (55.0, [1, 1.26, 1.498])]
pad = np.zeros(n)
seg = 8.0
for k in range(int(T // seg) + 1):
    root, ratios = prog[k % 4]
    a, b = int(k * seg * sr), min(n, int((k + 1) * seg * sr + 2 * sr))
    if a >= n: break
    env = np.ones(b - a); fade = int(1.5 * sr)
    env[:fade] = np.linspace(0, 1, fade)[:len(env[:fade])]; env[-fade:] *= np.linspace(1, 0, fade)
    tt = t[a:b]
    v = np.zeros(b - a)
    for r in ratios:
        for det in (-0.15, 0.15):
            v += 2 * ((tt * (root * r * 2 + det)) % 1) - 1
    v += 1.5 * np.sin(2 * np.pi * root * tt)  # sub
    pad[a:b] += v * env
pad = lp(pad, 380) * 0.08

# slow heartbeat pulse, building toward the payoff
beat = np.zeros(n); bpm = 62
for bt in np.arange(0.5, T - 1, 60 / bpm):
    i = int(bt * sr); L = int(0.35 * sr)
    if i + L > n: break
    k = np.arange(L) / sr
    hit = np.sin(2 * np.pi * (55 - 25 * k) * k) * np.exp(-k * 9)
    beat[i:i + L] += hit
    j = i + int(0.28 * sr)
    if j + L < n: beat[j:j + L] += 0.6 * hit
build = np.clip((t - 10) / (T * 0.6), 0, 1) * 0.7 + 0.3
beat *= 0.22 * build

# icy wind
wind = bp(rng.standard_normal(n), 300, 1400)
wind *= (0.5 + 0.5 * np.sin(2 * np.pi * 0.07 * t + 1)) * 0.025

mix = pad + beat + wind
fi, fo = int(1.0 * sr), int(2.5 * sr)
mix[:fi] *= np.linspace(0, 1, fi); mix[-fo:] *= np.linspace(1, 0, fo)
mix /= np.max(np.abs(mix)) + 1e-9
sf.write(sys.argv[1], np.stack([mix, np.roll(mix, 240)], 1).astype(np.float32) * 0.8, sr)
