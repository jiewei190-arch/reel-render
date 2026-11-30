"""Synthesize an original low, tense score (numpy only) cued to the shot timing. -> work/music.wav (48k stereo)"""
import json
from pathlib import Path
import numpy as np, soundfile as sf

W = Path(__file__).parent / "work"
tm = json.load(open(W / "timing.json"))
T = {s["id"]: s["start"] for s in tm["shots"]}
SR = 48000; dur = tm["shots"][-1]["end"]; n = int(dur * SR); t = np.arange(n) / SR
rng = np.random.default_rng(7)

def env(points):  # piecewise-linear envelope from (time, value) points
    xs, ys = zip(*points); return np.interp(t, xs, ys)

def pad(freqs, detune=.004):
    out = np.zeros(n)
    for f in freqs:
        for d in (-detune, 0, detune):
            ph = rng.uniform(0, 6.28)
            # soft "string" tone: a few decaying harmonics
            for h, a in ((1, 1), (2, .45), (3, .22), (4, .1), (5, .05)):
                out += a * np.sin(2 * np.pi * f * (1 + d) * h * t + ph * h)
    return out / len(freqs) / 6

def lowpass(x, cut):
    X = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / (1 + (fr / cut) ** 4), len(x))

D2, A2, F2, Bb1, C3 = 73.42, 110.0, 87.31, 58.27, 130.81
drone = pad([D2 / 2, D2, A2]) * env([(0, .0), (1.5, .8), (T["s12"], .8), (T["s16"], 1.25), (T["s17"] + .3, 1.3), (T["s17"] + 1.2, .0), (T["s19"], .25), (T["s20"], .7), (dur, .7)])
dark = pad([Bb1, F2, D2 * 2]) * env([(0, 0), (T["s03"], 0), (T["s04"], .6), (T["s08"], .5), (T["s10"], 0), (T["s22"], 0), (T["s22"] + 1, .8), (dur - 2, .8), (dur, 0)])
rise = pad([D2 * 2, A2 * 2, C3 * 2]) * env([(0, 0), (T["s12"], 0), (T["s16"], .9), (T["s17"] + .4, 1.0), (T["s17"] + 1.0, 0)])

# heartbeat / low tom pulse: 64 bpm at s12, speeding to 120 bpm at s16, silent after the drop
pulse = np.zeros(n)
tt = T["s12"]
while tt < T["s17"] + .4:
    frac = np.clip((tt - T["s12"]) / max(T["s16"] - T["s12"], 1), 0, 1)
    bpm = 64 + 56 * frac
    for off, amp in ((0, 1.0), (.22, .6)):
        i0 = int((tt + off) * SR); L = int(.35 * SR)
        if i0 + L < n:
            k = np.arange(L) / SR
            pulse[i0:i0 + L] += amp * np.sin(2 * np.pi * (55 * np.exp(-k * 9) + 38) * k) * np.exp(-k * 11)
    tt += 60 / bpm
# low boom at the drop and a soft one at the ending
for at, a in ((T["s16"] + .9, 1.6), (T["s24"], .9)):
    i0 = int(at * SR); L = min(int(3 * SR), n - i0); k = np.arange(L) / SR
    pulse[i0:i0 + L] += a * np.sin(2 * np.pi * (60 * np.exp(-k * 4) + 30) * k) * np.exp(-k * 1.6)
# water rumble bed under the falls
noise = lowpass(rng.normal(0, 1, n), 300) * env([(0, .15), (T["s02"], .3), (T["s03"], .05), (T["s14"], .2), (T["s16"], .6), (T["s17"] + 1, .45), (T["s19"], .1), (dur, .05)])
# sparse high piano-ish notes for the melancholy ending
bell = np.zeros(n)
for i, f in enumerate([587.3, 523.3, 440.0, 349.2, 440.0, 293.7]):
    at = T["s22"] + i * 1.9
    i0 = int(at * SR); L = min(int(3 * SR), n - i0)
    if L > 0:
        k = np.arange(L) / SR
        bell[i0:i0 + L] += .25 * (np.sin(2 * np.pi * f * k) + .3 * np.sin(2 * np.pi * 2 * f * k)) * np.exp(-k * 1.8)

mix = lowpass(drone + dark + rise, 900) + .8 * pulse + noise * .9 + bell
mix /= np.max(np.abs(mix)) + 1e-9
fade = np.minimum(1, np.minimum(t / .4, (dur - t) / 1.5))
mix *= fade * .8
st = np.stack([mix, np.roll(mix, int(.012 * SR)) * .97], 1)
sf.write(W / "music.wav", st.astype(np.float32), SR)
print("music", round(dur, 2))
