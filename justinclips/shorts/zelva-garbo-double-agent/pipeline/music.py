"""Synthesised low tense underscore (original, no samples): drone + slow pulse + clock tick + hits. Usage: music.py seconds out.wav hit1,hit2,..."""
import sys, numpy as np, soundfile as sf
sr = 48000
T = float(sys.argv[1]); out = sys.argv[2]
hits = [float(x) for x in sys.argv[3].split(",")] if len(sys.argv) > 3 and sys.argv[3] else []
n = int(T * sr); t = np.arange(n) / sr
rng = np.random.default_rng(7)

from scipy.signal import lfilter
def lp(x, a):  # one-pole low-pass
    return lfilter([a], [1, a - 1], x)

# drone: A1 + E2 + minor colour (C3) with slow detune and swell
drone = (np.sin(2*np.pi*55*t) + .6*np.sin(2*np.pi*55.15*t) + .5*np.sin(2*np.pi*82.41*t)
         + .25*np.sin(2*np.pi*130.81*t + .3*np.sin(2*np.pi*.07*t)))
drone *= .55 + .45*np.sin(2*np.pi*t/16 - np.pi/2)**2
# filtered noise "air"
air = lp(rng.standard_normal(n).astype(np.float64), .02) * .6
# low pulse every beat at 72 bpm (heartbeat feel), entering after 4 s
beat = 60/72; pulse = np.zeros(n)
for b in np.arange(4, T, beat):
    i = int(b*sr); L = int(.35*sr); e = np.exp(-np.arange(L)/sr*9)
    seg = np.sin(2*np.pi*48*np.arange(L)/sr) * e
    pulse[i:i+L] += seg[:max(0, min(L, n-i))]
# soft clock tick on off-beats
tick = np.zeros(n)
for b in np.arange(2, T, beat):
    i = int((b + beat/2)*sr); L = int(.02*sr)
    tick[i:i+L] += rng.standard_normal(min(L, n-i)) * np.exp(-np.arange(min(L, n-i))/sr*300)
# hits (low boom + reverse swell) at story beats
boom = np.zeros(n)
for h in hits:
    i = int(h*sr); L = int(2.5*sr); k = np.arange(min(L, n-i))/sr
    boom[i:i+len(k)] += np.sin(2*np.pi*(40 + 30*np.exp(-k*6))*k) * np.exp(-k*1.6)
    s0 = max(0, i - int(1.2*sr))
    if i - s0 < 100: continue
    k2 = np.arange(i - s0)/sr
    boom[s0:i] += lp(rng.standard_normal(i - s0), .05) * (k2/(k2[-1] + 1e-9))**3 * .8
mix = .35*drone + .25*air + .55*pulse + .08*tick + .9*boom
fade = np.minimum(1, np.minimum(t/1.5, (T - t)/2.5)); mix *= fade
mix /= np.max(np.abs(mix)) + 1e-9
st = np.stack([mix, np.roll(mix, int(.012*sr))], 1) * .9
sf.write(out, st.astype(np.float32), sr)
