#!/usr/bin/env python3
"""Measure every Episode 1 deliverable and write episode1/STATUS.md."""
import glob, hashlib, json, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.chdir(ROOT)
EXPECT = (["episode1/final/ep1_long.mp4"]
          + [f"episode1/tiktok/part{i:02d}.mp4" for i in range(1, 14)])
shorts = sorted(glob.glob("episode1/shorts/short*.mp4"))
files = EXPECT + shorts + ["tiktok/pilot_vertical.mp4"]

def measure(p):
    h = hashlib.sha256(open(p, "rb").read()).hexdigest()
    pr = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries",
        "format=duration:stream=width,height", "-of", "json", p]))
    w = next(s for s in pr["streams"] if "width" in s)
    out = subprocess.run(["ffmpeg", "-nostats", "-i", p, "-af",
        "loudnorm=print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    j = json.loads(out[out.rindex("{"):out.rindex("}") + 1])
    return dict(sha=h, dur=float(pr["format"]["duration"]), res=f'{w["width"]}x{w["height"]}',
                lufs=float(j["input_i"]), tp=float(j["input_tp"]), mb=os.path.getsize(p) / 2**20)

missing = [f for f in EXPECT if not os.path.exists(f)]
n_short = len(shorts)
ready = not missing and 10 <= n_short <= 12
rows = []
for f in files:
    if os.path.exists(f):
        m = measure(f); rows.append((f, m)); print(f, m["dur"], m["lufs"], file=sys.stderr)
L = [f"STATE: {'ready' if ready else 'in-progress'}", "",
     "# Episode 1: deliverable status", "",
     "Measured with ffprobe and ffmpeg loudnorm (integrated LUFS, true peak dBTP).", "",
     "| File | Res | Duration (s) | LUFS | TP (dBTP) | MiB | sha256 |",
     "|---|---|---:|---:|---:|---:|---|"]
for f, m in rows:
    L.append(f"| `{f}` | {m['res']} | {m['dur']:.3f} | {m['lufs']:.1f} | {m['tp']:.1f} | {m['mb']:.1f} | `{m['sha']}` |")
if missing:
    L += ["", "Missing: " + ", ".join(f"`{f}`" for f in missing)]
L += ["", f"Shorts: {n_short} (target 10–12). Titles, descriptions and source timestamps are in `episode1/shorts/SHORTS.md`.",
      "", "## Known nits", "",
      "- Part 12: the \"sacrifice\" graphic is slightly cropped at the edges of the 9:16 frame.",
      "- Part 13: the end card sits inside the episode's final music fade, so the bed is quieter there.",
      "- The ch1→ch2 chapter break is 0.84 s (others are longer).",
      "- Whisper QA \"not heard\" words are spelling/number mismatches only (e.g. digits vs words), not missing speech.",
      "- `ep1_long.mp4` video is one frame shorter than its audio (885.375 s vs 885.42 s); the last 45 ms is the music tail.",
      "- `ep1_long.mp4` is 98 MiB (CRF 28, AAC 160k) to stay under GitHub's 100 MiB file limit.",
      "", "Nothing has been posted or uploaded anywhere."]
open("episode1/STATUS.md", "w").write("\n".join(L) + "\n")
print("wrote STATUS.md; ready =", ready, "missing =", missing)
