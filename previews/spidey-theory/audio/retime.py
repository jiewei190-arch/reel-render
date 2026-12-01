# Re-time the cut to the real (tightened) narration: script lines -> Whisper word timings -> build/tl.json (cuts on word starts, ~2.0–2.8 s per shot)
import json, pathlib, re, soundfile as sf
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent; B = ROOT / "build"
spec = json.load(open(HERE / "script.json")); W = json.load(open(B / "words.json"))
tok = []
for w in W:
    if w["w"].startswith("-") and tok: tok[-1] = {**tok[-1], "w": tok[-1]["w"] + w["w"], "e": w["e"]}
    else: tok.append(dict(w))
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
TOTAL_V = sf.info(B / "narr.wav").duration; TOTAL = round(TOTAL_V + 1.2, 3)
lines = []; k = 0
for sid, text in spec["shots"]:
    n = len(text.replace("...", " ").split()); seg = tok[k:k + n]; k += n
    assert norm(seg[0]["w"])[:3] == norm(text.split()[0])[:3], (sid, seg[0], text)
    lines.append({"id": sid, "text": text, "vs": seg[0]["s"], "ve": seg[-1]["e"], "w": seg})
assert k == len(tok), (k, len(tok))
for i, l in enumerate(lines): l["start"] = 0.0 if i == 0 else round(l["vs"] - 0.12, 3)
for i, l in enumerate(lines): l["end"] = lines[i + 1]["start"] if i + 1 < len(lines) else TOTAL
EXTRA = json.load(open(HERE / "parts.json"))          # per-line shot count overrides (B-roll inserts)
shots = []
for l in lines:
    d = l["end"] - l["start"]; n = EXTRA.get(l["id"], max(1, round(d / 2.6)))
    cuts = [l["start"]]
    for j in range(1, n):
        tgt = l["start"] + d * j / n; best = min(l["w"][1:], key=lambda w: abs(w["s"] - 0.06 - tgt)); cuts.append(round(best["s"] - 0.06, 3))
    cuts.append(l["end"])
    for j in range(n): shots.append({"id": l["id"] + "abcd"[j] if n > 1 else l["id"], "line": l["id"], "part": j, "parts": n, "text": l["text"], "vs": l["vs"], "ve": l["ve"], "start": cuts[j], "end": cuts[j + 1]})
json.dump({"total": TOTAL, "fps": 24, "shots": shots, "lines": [{k2: v for k2, v in l.items() if k2 != "w"} for l in lines]}, open(B / "tl.json", "w"), indent=0)
ds = [s["end"] - s["start"] for s in shots]
print(f"total {TOTAL}s, {len(shots)} shots, avg {sum(ds) / len(ds):.2f}s, min {min(ds):.2f} max {max(ds):.2f}")
for s in shots: print(f"{s['id']:6} {s['start']:6.2f} {s['end'] - s['start']:4.2f}s  {s['text'][:60]}")
