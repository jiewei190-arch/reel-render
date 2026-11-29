"""Original synthesized SFX for this Short: sfx/slap.wav (a palm + bill slapping a wooden desk). numpy only, deterministic."""
import os, numpy as np, wave
D = os.path.dirname(os.path.abspath(__file__)); SR = 48000; r = np.random.default_rng(50)
t = np.arange(int(0.45 * SR)) / SR
crack = r.standard_normal(len(t)) * np.exp(-t / 0.012)                       # bright skin/paper crack
crack = np.convolve(crack, [1, -0.85], 'same')                                 # high-pass tilt
thump = np.sin(2 * np.pi * (140 * t - 60 * t ** 2)) * np.exp(-t / 0.06)       # wooden desk body
ring = np.sin(2 * np.pi * 420 * t) * np.exp(-t / 0.09) * 0.25                 # desk ring
paper = r.standard_normal(len(t)) * np.exp(-((t - 0.03) / 0.04) ** 2) * 0.15   # bill flutter
y = crack * 0.9 + thump * 0.8 + ring + paper; y = y / np.abs(y).max() * 0.89
os.makedirs(f'{D}/sfx', exist_ok=True)
with wave.open(f'{D}/sfx/slap.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype('<i2').tobytes())
print('sfx/slap.wav', round(len(y) / SR, 2), 's')
