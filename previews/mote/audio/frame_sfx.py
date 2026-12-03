"""frame_sfx.py: the FIXED FRAME sounds of every MOTE log. They are original and procedural (numpy only, no samples).
- stamp(): a rubber-stamp thunk. A low body thump, a paper slap transient and a short wooden knock.
- jingle(): the 2-note log jingle under the end card. A marimba-like pluck rises a fifth (G5 -> D6), plus a soft bell shimmer.
python3 audio/frame_sfx.py   # writes audio/stamp.wav and audio/jingle.wav (48 kHz)
Episodes mix these at the times exported by engine/frame.js FRAME_SFX (stamp at t0 + 0.13 s, jingle at endcard t0 + 0.35 s)."""
import os, subprocess
import numpy as np
SR = 48000; HERE = os.path.dirname(os.path.abspath(__file__)); rng = np.random.default_rng(1)
def stamp():
    n = int(0.6 * SR); t = np.arange(n) / SR
    body = np.sin(2 * np.pi * (70 + 90 * np.exp(-t * 35)) * t) * np.exp(-t / 0.09)
    slap = rng.normal(0, 1, n) * np.exp(-t / 0.012); slap = np.convolve(slap, np.ones(6) / 6, 'same')
    knock = (np.sin(2 * np.pi * 410 * t) + 0.5 * np.sin(2 * np.pi * 1130 * t)) * np.exp(-t / 0.03)
    return 0.9 * body + 0.55 * slap + 0.3 * knock
def pluck(f, n):
    t = np.arange(n) / SR; return sum(np.sin(2 * np.pi * f * r * t) * a * np.exp(-t / d) for r, a, d in [(1, 1, 0.45), (3.99, 0.35, 0.08), (10.0, 0.08, 0.02)]) * np.minimum(1, t / 0.002)
def jingle():
    n = int(1.6 * SR); y = np.zeros(n); a = pluck(783.99, n); b = pluck(1174.66, n - int(0.22 * SR)); y += a; y[int(0.22 * SR):] += b * 1.1
    t = np.arange(n) / SR; y += np.sin(2 * np.pi * 2349.3 * t) * np.exp(-((t - 0.3) ** 2) / 0.02) * 0.12   # soft shimmer
    return y
def write(name, x):
    x = x / np.max(np.abs(x)) * 0.8; p = os.path.join(HERE, name); open(p + '.f32', 'wb').write(x.astype(np.float32).tobytes())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', p + '.f32', '-c:a', 'pcm_s16le', p], check=True); os.remove(p + '.f32')
if __name__ == '__main__': write('stamp.wav', stamp()); write('jingle.wav', jingle()); print('ok')
