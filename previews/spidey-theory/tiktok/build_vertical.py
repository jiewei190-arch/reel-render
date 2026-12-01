# Vertical (9:16) TikTok/Shorts cut of the pilot: re-uses the final ElevenLabs mix (no new audio).
# Cuts only at sentence boundaries, in the narration's silences (midpoints of word gaps from Whisper on the final mix),
# joined with 120 ms equal-power crossfades. A 0.34 s tail (the audio that precedes segment 1 in the source) makes the loop seamless.
import json, pathlib, subprocess, numpy as np, soundfile as sf
R = pathlib.Path(__file__).resolve().parent.parent; B = R / "build"; SR = 48000
SEGS = [(20.64, 24.15), (0.0, 9.53), (41.75, 48.23), (51.61, 86.57)]   # src seconds: hook question / the erasure / clue one (sling ring) / clue two → verdict → payoff
TAIL = (20.30, 20.64)                                                  # music-only lead-in to segment 1 → loop back to frame 1 without a seam
x, sr = sf.read(B / "mix.wav"); assert sr == SR
X = int(0.06 * SR)
def piece(a, b, pad=True): return x[max(0, int(a * SR) - (X if pad else 0)):int(b * SR) + X]
out = None; vt = 0.0; segs = []
for k, (a, b) in enumerate(SEGS + [TAIL]):
    p = piece(a, b).copy()
    if out is None: p = p[X:] if a > 0 else p; out = p
    else:
        n = 2 * X; th = np.linspace(0, np.pi / 2, n); th = th[:, None] if out.ndim > 1 else th; ov = out[-n:] * np.cos(th) + p[:n] * np.sin(th); out = np.concatenate([out[:-n], ov, p[n:]])
    segs.append({"v": round(vt, 4), "src": a, "dur": round(b - a, 4), "hold": k == len(SEGS)}); vt += b - a
out = out[:int(round(vt * SR))]
sf.write(B / "vertical_mix.wav", out.astype(np.float32), SR, subtype="FLOAT")
# captions: Whisper words on the final mix, remapped to vertical time
W = json.load(open(B / "words_mix.json")); caps = []
for s in segs[:-1]:
    for w in W:
        if w["s"] >= s["src"] - 0.02 and w["e"] <= s["src"] + s["dur"] + 0.02: caps.append({"w": w["w"].strip(), "s": round(w["s"] - s["src"] + s["v"], 3), "e": round(w["e"] - s["src"] + s["v"], 3)})
json.dump({"fps": 24, "total": round(vt, 4), "segments": segs, "words": caps}, open(B / "vertical.json", "w"), indent=1)
print(f"total {vt:.2f}s, {len(caps)} words, {len(segs)} pieces")
