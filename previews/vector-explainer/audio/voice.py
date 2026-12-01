# script.json -> build/vo.wav + build/tl.json (per-line timings, per-scene windows, 30 fps loudness envelope for mouth flaps)
# python3 audio/voice.py   (Kokoro ONNX, local, free; model files in $KOKORO_DIR, default /home/user/models)
import json, os, pathlib, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent; SR = 24000; FPS = 30
MD = pathlib.Path(os.environ.get("KOKORO_DIR", "/home/user/models"))
spec = json.load(open(HERE / "script.json"))
k = Kokoro(str(MD / "kokoro-v1.0.onnx"), str(MD / "voices-v1.0.bin"))
t = 1.2; pieces = []; scenes = []
for si, sc in enumerate(spec["scenes"]):
    st = t; lines = []
    for text in sc["lines"]:
        s, _ = k.create(text, voice=sc.get("voice", spec["voice"]), speed=sc.get("speed", spec["speed"]), lang=spec["lang"] if "voice" not in sc else "en-us")
        s = s.astype(np.float32); idx = np.where(np.abs(s) > .01)[0]; s = s[idx[0]:idx[-1] + 1]
        n = int(.01 * SR); s[:n] *= np.linspace(0, 1, n); s[-n:] *= np.linspace(1, 0, n)
        if sc.get("voice"): s *= 1.1
        d = len(s) / SR; lines.append({"text": text, "start": round(t, 3), "end": round(t + d, 3), "who": sc.get("voice", "narrator")}); pieces.append((t, s))
        t += d + .34
    t += .4
    scenes.append({"v": sc["v"], "start": round(st - (.45 if si else 1.2), 3), "lines": lines})
TOTAL = round(t + 1.6, 3)
for i, sc in enumerate(scenes): sc["end"] = scenes[i + 1]["start"] if i + 1 < len(scenes) else TOTAL
v = np.zeros(int(TOTAL * SR), np.float32)
for st, s in pieces: a = int(st * SR); v[a:a + len(s)] += s
v *= .89 / np.max(np.abs(v)); (ROOT / "build").mkdir(exist_ok=True); sf.write(ROOT / "build" / "vo.wav", v, SR)
hop = SR // FPS; env = [float(np.sqrt(np.mean(v[i:i + hop] ** 2))) for i in range(0, len(v), hop)]
m = max(env); env = [round(min(1, e / m * 2.2), 3) for e in env]
json.dump({"total": TOTAL, "fps": FPS, "scenes": scenes, "env": env}, open(ROOT / "build" / "tl.json", "w"))
print("total", TOTAL, "s"); [print(f"{s['v']:11s} {s['start']:6.2f}-{s['end']:6.2f}") for s in scenes]
