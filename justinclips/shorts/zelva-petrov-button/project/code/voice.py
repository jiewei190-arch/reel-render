import json, sys, numpy as np, soundfile as sf
from kokoro import KPipeline
lines = json.load(open(sys.argv[1])); out = sys.argv[2]; voice = sys.argv[3]; speed = float(sys.argv[4])
p = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M", device="cpu")
sr = 24000; parts = []; t = 0.0; timing = []
lead = np.zeros(int(0.35*sr), np.float32)
parts.append(lead); t = 0.35
for sid, text in lines:
    chunks = [np.asarray(a.detach().cpu().numpy() if hasattr(a, "detach") else a, np.float32).reshape(-1) for _, _, a in p(text, voice=voice, speed=speed) if a is not None]
    a = np.concatenate(chunks)
    gap = 0.32 if text.endswith(("?", ".")) else 0.12
    timing.append({"id": sid, "text": text, "start": round(t, 3), "end": round(t + len(a)/sr, 3)})
    parts += [a, np.zeros(int(gap*sr), np.float32)]; t += len(a)/sr + gap
sf.write(out, np.concatenate(parts + [np.zeros(int(0.6*sr), np.float32)]), sr, subtype="PCM_16")
json.dump(timing, open(out.replace(".wav", "_lines.json"), "w"), indent=1)
print("total", round(t + 0.6, 2))
