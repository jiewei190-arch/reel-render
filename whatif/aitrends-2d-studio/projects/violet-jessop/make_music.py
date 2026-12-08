"""Builds build/music_bed.wav for this Short: kit bed toon3d:tense, crossfading (1.2 s) into toon3d:warm at the
"Miss Unsinkable" beat (35.4 s), to the story duration. audio/mix.py then levels and ducks it under the voice.
  python3 projects/violet-jessop/make_music.py"""
import json, os, numpy as np
from scipy.io import wavfile
P = os.path.dirname(os.path.abspath(__file__)); K = os.path.join(P, "..", "..", "kits", "toon3d", "audio", "music")
dur = json.load(open(os.path.join(P, "story", "shots.json")))["duration"]; SW, XF = 35.4, 1.2
def bed(name, n):
    sr, x = wavfile.read(os.path.join(K, name + ".wav")); x = x.astype(np.float32) / (32768.0 if x.dtype == np.int16 else 1.0); x = x if x.ndim == 2 else np.stack([x, x], 1)
    return np.concatenate([x] * int(np.ceil(n / len(x)) + 1))[:n], sr
tense, sr = bed("tense", int(dur * 44100)); n = len(tense); warm, _ = bed("warm", n)
warm = np.roll(warm, int((SW - XF) * sr), axis=0)          # start the warm bed from its top at the switch
t = np.arange(n) / sr; k = np.clip((t - (SW - XF)) / XF, 0, 1)[:, None]
out = tense * np.cos(k * np.pi / 2) + warm * np.sin(k * np.pi / 2) * 1.1
os.makedirs(os.path.join(P, "build"), exist_ok=True); wavfile.write(os.path.join(P, "build", "music_bed.wav"), sr, (np.clip(out, -1, 1) * 32767).astype(np.int16)); print("music bed", round(n / sr, 2), "s")
