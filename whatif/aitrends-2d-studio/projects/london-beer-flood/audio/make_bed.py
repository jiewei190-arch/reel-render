"""Build audio/music_bed.wav from the toon3d kit beds: curious -> tense (vat bursts) -> sad (aftermath) -> curious (punchline).
Run from the studio folder:  python3 projects/london-beer-flood/audio/make_bed.py"""
import os, numpy as np, scipy.io.wavfile as wf
HERE = os.path.dirname(os.path.abspath(__file__)); KIT = os.path.join(HERE, '..', '..', '..', 'kits', 'toon3d', 'audio', 'music')
SECTIONS = [('curious', 0.0, 7.4), ('tense', 7.4, 24.45), ('sad', 24.45, 30.5), ('curious', 30.5, 34.3)]
SR, XF, TOTAL = 44100, 0.6, 34.3
def load(n):
    sr, x = wf.read(os.path.join(KIT, n + '.wav')); x = x.astype(np.float32) / (32768.0 if x.dtype == np.int16 else 1.0)
    if x.ndim == 1: x = np.stack([x, x], 1)
    assert sr == SR; return x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * 0.1   # level-match the beds
out = np.zeros((int(TOTAL * SR), 2), np.float32)
for i, (n, a, b) in enumerate(SECTIONS):
    x = load(n); s0 = max(0, int((a - (XF / 2 if i else 0)) * SR)); s1 = min(len(out), int((b + XF / 2) * SR)); L = s1 - s0
    seg = np.concatenate([x] * (L // len(x) + 1))[:L].copy(); f = int(XF * SR)
    if i: seg[:f] *= np.linspace(0, 1, f)[:, None]
    if i < len(SECTIONS) - 1: seg[-f:] *= np.linspace(1, 0, f)[:, None]
    out[s0:s1] += seg
wf.write(os.path.join(HERE, 'music_bed.wav'), SR, (np.clip(out, -1, 1) * 32767).astype(np.int16)); print('wrote music_bed.wav')
