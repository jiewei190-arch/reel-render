"""Synthesized low, tense underscore (no samples, no third-party audio). Usage: music.py dur tension_end resolve_start out.wav"""
import sys, numpy as np, soundfile as sf
dur, t_peak, t_res = map(float, sys.argv[1:4]); out = sys.argv[4]
sr = 48000; t = np.arange(int(dur * sr)) / sr
def sine(f, ph=0): return np.sin(2 * np.pi * f * t + ph)
rng = np.random.default_rng(3)
# drone: D2 + A2 + detuned, slow swell
lfo = 0.6 + 0.4 * np.sin(2 * np.pi * t / 9.0)
drone = (sine(73.42) + 0.6 * sine(73.9) + 0.5 * sine(110.0) + 0.25 * sine(146.83, 1)) * lfo
# dark minor pad that fades out at resolve, replaced by brighter D major-ish pad
minor = 0.3 * (sine(174.61) + sine(220.0) + 0.7 * sine(293.66))  # F A D
major = 0.3 * (sine(185.0) + sine(220.0) + 0.7 * sine(293.66) + 0.4 * sine(369.99))  # F# A D F#
w_res = np.clip((t - t_res) / 4.0, 0, 1)
pad = minor * (1 - w_res) * np.clip(t / 6, 0, 1) + major * w_res
# heartbeat pulse that speeds up until the peak, then stops
pulse = np.zeros_like(t); tt = 1.0
while tt < t_peak:
    progress = tt / t_peak; period = 1.25 - 0.55 * progress
    for off, amp in ((0, 1.0), (0.22, 0.6)):
        i0 = int((tt + off) * sr); n = int(0.25 * sr)
        if i0 + n < len(t):
            env = np.exp(-np.arange(n) / sr * 18)
            pulse[i0:i0 + n] += amp * (0.4 + 0.6 * progress) * env * np.sin(2 * np.pi * 52 * np.arange(n) / sr)
    tt += period
# airy noise bed, low-passed
noise = rng.normal(0, 1, len(t)); k = 400
noise = np.convolve(noise, np.ones(k) / k, mode="same") * 6
mix = 0.35 * drone + 0.22 * pad + 0.9 * pulse + 0.15 * noise
mix *= np.clip(t / 2.0, 0, 1) * np.clip((dur - t) / 2.5, 0, 1)
mix /= np.abs(mix).max() * 1.1
sf.write(out, np.stack([mix, mix], 1).astype(np.float32), sr)
print("ok", out)
