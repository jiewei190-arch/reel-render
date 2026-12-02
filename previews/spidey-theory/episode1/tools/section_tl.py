# Episode 1, one section: real narration word timings -> <BUILD>/tl.json (shot ids = shotlist.md ids, e.g. ch3-001)
#   BUILD=build/ep1/ch3 python3 episode1/tools/section_tl.py ch3
# Needs <BUILD>/narr.wav (audio/tighten.py) and <BUILD>/words.json (audio/words.py). Each script paragraph is aligned to the Whisper
# words (difflib, robust to small transcription differences); its real duration replaces the 185-wpm estimate; the shot list's own
# normalisation (merge/split/clamp to 2.0-2.8 s) is re-run on those durations, then every cut is snapped to a word start (-0.06 s) within ±0.35 s.
import json, os, re, sys, pathlib, subprocess, difflib, soundfile as sf
EP = pathlib.Path(__file__).resolve().parent.parent; B = pathlib.Path(os.environ["BUILD"]).resolve(); sec = sys.argv[1].lower()
CH = {"coldopen": "COLD OPEN", **{f"ch{i}": f"CH{i}" for i in range(1, 11)}}[sec]
src = (EP / "src" / "ep1.txt").read_text().splitlines(); paras = []; cur = None
for ln in src:
    if ln.startswith("## "): cur = ln[3:].split("|")[0].strip()
    elif ln.startswith("> ") and cur == CH: paras.append(ln[2:].strip())
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
W = [w for w in json.load(open(B / "words.json")) if norm(w["w"])]
sw = []; owner = []
for i, p in enumerate(paras):
    for t in re.findall(r"[A-Za-z0-9'’]+", p.replace("[pause]", "")): sw.append(norm(t)); owner.append(i)
hw = [norm(w["w"]) for w in W]; sm = difflib.SequenceMatcher(None, sw, hw, autojunk=False); first = {}
for a, b, n in sm.get_matching_blocks():
    for k in range(n):
        if owner[a + k] not in first: first[owner[a + k]] = W[b + k]["s"]
miss = [i for i in range(len(paras)) if i not in first]; assert not miss, f"paragraphs not found in the narration: {miss}"
total = round(round((sf.info(B / "narr.wav").duration + 0.4) * 24) / 24, 4)   # whole frames (sections concat with no A/V drift); 0.4 s tail: chapter breaks land at ~0.65 s in the joined track
starts = [0.0] + [max(0.0, first[i] - 0.12) for i in range(1, len(paras))]; ends = starts[1:] + [total]
# keep the shot list's shots (stable ids): map each estimated cut through a piecewise-linear time map whose knots are the
# paragraph starts (185-wpm estimate -> real narration), then snap to word starts
env = {**os.environ, "ROWS_OUT": str(B / "rows.json"), "NO_DOCS": "1"}; env.pop("MEASURED", None)
subprocess.run([sys.executable, str(EP / "tools" / "build_docs.py")], env=env, check=True, stdout=subprocess.DEVNULL)
R = json.load(open(B / "rows.json")); rows = [r for r in R["rows"] if r["ch"] == CH]; t0 = rows[0]["t"]
est = lambda p: len(re.findall(r"[A-Za-z0-9'’]+", p.replace("[pause]", ""))) / 185 * 60 + p.count("[pause]") * 0.65
ek = [0.0]; [ek.append(ek[-1] + est(p)) for p in paras]; rk = starts + [total]
def fmap(x):
    for i in range(len(ek) - 1):
        if x <= ek[i + 1] + 1e-9: return rk[i] + (x - ek[i]) / max(1e-6, ek[i + 1] - ek[i]) * (rk[i + 1] - rk[i])
    return total
for r in rows: r["t"] = fmap(r["t"] - t0) + t0
cuts = [r["t"] - t0 for r in rows] + [total]; ws = [w["s"] - 0.06 for w in W]
for i in range(1, len(cuts) - 1):
    near = min(ws, key=lambda x: abs(x - cuts[i])) if ws else cuts[i]
    if abs(near - cuts[i]) <= 0.35 and cuts[i - 1] + 1.6 < near < cuts[i + 1] - 1.6: cuts[i] = near
shots = []
for i, r in enumerate(rows):   # a shot the real narration stretched past 3.4 s gets an automatic cut-in "<id>b" (player: same shot, camera pushed 30% closer)
    a0, a1 = cuts[i], cuts[i + 1]
    if a1 - a0 > 3.4:
        m = a0 + (a1 - a0) / 2; near = min(ws, key=lambda x: abs(x - m)) if ws else m; m = near if abs(near - m) < 0.4 and a0 + 1.2 < near < a1 - 1.2 else m
        shots += [{"id": r["id"], "start": round(a0, 3), "end": round(m, 3), "set": r["set"], "text": r["vo"]}, {"id": r["id"] + "b", "start": round(m, 3), "end": round(a1, 3), "set": r["set"], "text": ""}]
    else: shots.append({"id": r["id"], "start": round(a0, 3), "end": round(a1, 3), "set": r["set"], "text": r["vo"]})
json.dump({"section": sec, "total": total, "fps": 24, "paras": [{"i": i, "start": round(starts[i], 3), "text": paras[i]} for i in range(len(paras))], "shots": shots}, open(B / "tl.json", "w"), indent=0)
ds = [s["end"] - s["start"] for s in shots]; print(f"{sec}: {len(shots)} shots, {total:.1f}s, avg {sum(ds) / len(ds):.2f}s, min {min(ds):.2f}, max {max(ds):.2f}")
