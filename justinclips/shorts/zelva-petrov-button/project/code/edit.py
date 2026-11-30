"""Build edit.json from voice line timings + chosen stills. Usage: edit.py picks.json out.json
picks.json: {"s01": ["s01_s101.png"], "s04": ["s04_s101.png", "s04_s202.png"], ...} (2 entries = split the line into 2 shots)"""
import json, sys
S = "/tmp/claude-0/-home-user-reel-render/1c351688-5f1b-5ab6-a8d0-88baea79b591/scratchpad"
lines = json.load(open(f"{S}/proj/vo_lines.json")); picks = json.load(open(sys.argv[1]))
MOVES = [  # (zoom, panx, pany)
    ((1.0, 1.14), (0, 0), (0, -0.15)),     # push in, drift up
    ((1.12, 1.02), (-0.3, 0.3), (0, 0)),   # pull out + pan right
    ((1.02, 1.12), (0.25, -0.1), (0.1, 0)),  # push in, drift left
    ((1.08, 1.08), (-0.5, 0.5), (0, 0)),   # straight pan right
    ((1.0, 1.12), (0, 0), (0.25, -0.2)),   # push in, tilt up
    ((1.1, 1.1), (0.5, -0.5), (0, 0)),     # pan left
]
shots = []; mi = 0
END = lines[-1]["end"] + 1.0
for i, l in enumerate(lines):
    st = 0.0 if i == 0 else l["start"] - 0.05
    en = lines[i + 1]["start"] - 0.05 if i + 1 < len(lines) else END
    imgs = picks[l["id"]]
    # split point: a word boundary near the middle is not known here; split evenly
    seg = (en - st) / len(imgs)
    for j, im in enumerate(imgs):
        z, px, py = MOVES[mi % len(MOVES)]; mi += 1
        if l["id"] == "s01" and j == 0: z, px, py = (1.2, 1.04), (0, 0), (-0.7, -0.3)  # slow pull-back from the face
        shots.append({"img": f"{S}/gen/shots/{im}", "start": round(st + j * seg, 3), "end": round(st + (j + 1) * seg, 3),
                      "zoom": z, "panx": px, "pany": py, "line": l["id"]})
json.dump({"title_small": "HE DIDN'T", "title_big": "PRESS IT", "title_until": 3.0, "shots": shots}, open(sys.argv[2], "w"), indent=1)
print(len(shots), "shots", shots[-1]["end"], "s")
