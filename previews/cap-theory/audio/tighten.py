# ElevenLabs narration -> build/narr.wav with pauses tightened (cuts only inside silence, equal-power 25 ms crossfades, no time-stretch).
# Intended beats ([pause] before "But what if…" and "So no.") are kept at ~0.65 s; other gaps > 0.5 s are cut to ~0.36 s.
import json, os, pathlib, subprocess, numpy as np, soundfile as sf   # env: BUILD=<dir> NARR=<mp3> (Episode sections); default = the pilot
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent; B = pathlib.Path(os.environ["BUILD"]).resolve() if os.environ.get("BUILD") else ROOT / "build"; B.mkdir(parents=True, exist_ok=True)
SR = 48000
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.environ.get("NARR") or str(HERE / "narration_clark.mp3"), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.float32).copy()
hop = int(0.01 * SR); fr = np.sqrt(np.convolve(x ** 2, np.ones(hop) / hop, "same")[::hop] + 1e-12); db = 20 * np.log10(fr)
sil = db < -48
gaps = []; i = 0
while i < len(sil):
    if sil[i]:
        j = i
        while j < len(sil) and sil[j]: j += 1
        gaps.append((i * 0.01, j * 0.01)); i = j
    else: i += 1
INTENDED = [21.0, 71.0] if not os.environ.get('NARR') else []   # sections: a [pause] beat is any original gap >= 0.9 s
out = []; pos = 0.0; report = []; X = int(0.025 * SR)
for a, b in gaps:
    d = b - a
    if a < 0.05 or b > len(x) / SR - 0.05 or d < 0.5: continue
    tgt = 0.65 if (any(abs(a - t) < 0.6 for t in INTENDED) or (os.environ.get('NARR') and d >= 0.9)) else 0.36
    if d <= tgt + 0.02: continue
    keepA = a + tgt / 2; keepB = b - tgt / 2          # >= 0.18 s of silence kept on each side of every word
    out.append((pos, keepA)); pos = keepB; report.append({"at": round(a, 2), "was": round(d, 2), "now": tgt})
out.append((pos, len(x) / SR))
y = np.zeros(0, np.float32); joins = []
for k, (s, e) in enumerate(out):
    seg = x[int(s * SR):int(e * SR)].copy()
    if len(y) == 0: y = seg; continue
    t = np.linspace(0, np.pi / 2, X); fo, fi = np.cos(t), np.sin(t)
    joins.append(len(y) / SR); ov = y[-X:] * fo + seg[:X] * fi; y = np.concatenate([y[:-X], ov, seg[X:]])
lead = np.zeros(int(0.15 * SR), np.float32)
idx = np.where(np.abs(y) > 0.003)[0]; y = y[max(0, idx[0] - int(0.08 * SR)):idx[-1] + int(0.12 * SR)]
y = np.concatenate([lead, y]); n = int(0.004 * SR); y[len(lead):len(lead) + n] *= np.linspace(0, 1, n); y[-n:] *= np.linspace(1, 0, n)
sf.write(B / "narr.wav", y, SR, subtype="FLOAT")
off = 0.15 - max(0, idx[0] - int(0.08 * SR)) / SR
for r, j in zip(report, joins): r['join_out'] = round(j + off, 3)
json.dump(report, open(B / "tighten.json", "w"), indent=1)
print(f"{len(x) / SR:.2f}s -> {len(y) / SR:.2f}s; tightened {len(report)} gaps"); [print(r) for r in report]
