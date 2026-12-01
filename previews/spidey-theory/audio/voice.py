# script.json -> build/vo.wav + build/tl.json. One narration sentence (or two short ones) per shot; each shot starts just before its line.
import json, os, pathlib, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent; SR = 24000
MD = pathlib.Path(os.environ.get("KOKORO_DIR", "/home/user/models")); spec = json.load(open(HERE / "script.json"))
k = Kokoro(str(MD / "kokoro-v1.0.onnx"), str(MD / "voices-v1.0.bin"))
t = 0.7; pieces = []; shots = []
for sid, text in spec["shots"]:
    s, _ = k.create(text, voice=spec["voice"], speed=spec["speed"], lang=spec["lang"]); s = s.astype(np.float32)
    idx = np.where(np.abs(s) > .01)[0]; s = s[idx[0]:idx[-1] + 1]; n = int(.008 * SR); s[:n] *= np.linspace(0, 1, n); s[-n:] *= np.linspace(1, 0, n)
    d = len(s) / SR; shots.append({"id": sid, "text": text, "vs": round(t, 3), "ve": round(t + d, 3)}); pieces.append((t, s))
    t += d + spec["gap"] + (0.18 if text.endswith("?") or sid in ("s09", "s23", "s30", "s15") else 0)
TOTAL = round(t + 1.4, 3)
for i, s in enumerate(shots): s["start"] = 0 if i == 0 else round(s["vs"] - 0.08, 3)
for i, s in enumerate(shots): s["end"] = shots[i + 1]["start"] if i + 1 < len(shots) else TOTAL
v = np.zeros(int(TOTAL * SR), np.float32)
for st, s in pieces: a = int(st * SR); v[a:a + len(s)] += s
v *= .89 / np.max(np.abs(v)); (ROOT / "build").mkdir(exist_ok=True); sf.write(ROOT / "build" / "vo.wav", v, SR)
# split every line longer than 2.7 s into 2 (or 3) camera shots: target 2.0–2.5 s per shot
cuts = []
for s in shots:
    d = s["end"] - s["start"]; n = 1 if d <= 3.3 else 2 if d <= 6.4 else 3
    for j in range(n): cuts.append({"id": s["id"] + "abc"[j] if n > 1 else s["id"], "line": s["id"], "part": j, "parts": n, "text": s["text"], "vs": s["vs"], "ve": s["ve"], "start": round(s["start"] + d * j / n, 3), "end": round(s["start"] + d * (j + 1) / n, 3)})
shots = cuts
json.dump({"total": TOTAL, "fps": 24, "shots": shots}, open(ROOT / "build" / "tl.json", "w"), indent=0)
w = sum(len(s["text"].split()) for s in shots); print(f"total {TOTAL}s, {len(shots)} shots, {w} words, {w / (TOTAL - 2) * 60:.0f} wpm")
for s in shots: print(f"{s['id']} {s['start']:6.2f} {s['end'] - s['start']:4.2f}s  {s['text']}")
