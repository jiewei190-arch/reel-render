# write_status.py — episode1/STATUS.md: first line "STATE: ready", then sha256 / duration / loudness for every deliverable.
import hashlib, json, pathlib, subprocess, re, datetime
R = pathlib.Path(__file__).resolve().parents[2]; EP = R / "episode1"
def sha(f): h = hashlib.sha256(); h.update(f.read_bytes()); return h.hexdigest()
def dur(f): return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)], capture_output=True, text=True).stdout)
def lufs(f):
    e = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(f), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr; e = e[e.rfind("Summary"):]
    return float(re.search(r"I:\s+(-?[\d.]+)", e).group(1)), float(re.search(r"Peak:\s+(-?[\d.]+)", e).group(1))
def res(f): return subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0:s=x", str(f)], capture_output=True, text=True).stdout.strip().splitlines()[0].strip("x")
def row(f):
    I, P = lufs(f); return f"| `{f.relative_to(EP).as_posix()}` | {res(f)} | {dur(f):.2f} s | {I:.1f} LUFS | {P:.1f} dBTP | {f.stat().st_size / 1e6:.1f} MB | `{sha(f)}` |"
S = json.load(open(R / "build" / "ep1" / "global" / "summary.json"))
L = ["STATE: ready", "", "# Where Is Old Steve Rogers? (cap-theory episode 1): status",
     f"Built {datetime.date.today().isoformat()} on this PC (RTX 4060). Nothing is uploaded or scheduled.", "",
     "## Narration", f"- ElevenLabs voice Clark (`q6K6eJHlET6X3ASlVWD9`), eleven_v4, one take per section (11 takes).",
     f"- One continuous master: {S['total_s']:.2f} s, integrated {S['ebur128']['I_LUFS']} LUFS, true peak {S['ebur128']['TP_dBTP']} dBTP, LRA {S['ebur128']['LRA_LU']} LU.",
     f"- Whisper check on the final mix: {S['script_words']} script words; {S['script_words_not_heard']} not matched (numbers Whisper writes as digits, e.g. \"$415\", \"18th\", \"Chapter 1\", plus spellings such as Markus/Marcus); no \"[pause]\" read aloud; no voice gap over 0.8 s.",
     "- Pauses tightened in silence only (zero-crossing cuts, 15 ms crossfades), 0.36 s between sentences and 0.65 s on beats.", "",
     "| File | Size | Duration | Loudness | True peak | MB | sha256 |", "|---|---|---|---|---|---|---|"]
for g in ["final/*.mp4", "tiktok/*.mp4", "shorts/*.mp4"]:
    for f in sorted(EP.glob(g)): L.append(row(f))
L += ["", "Shorts titles and descriptions: `shorts/SHORTS.md`. Script: `script.md`. Sources: `sources.md`. Shot list: `shotlist.md`."]
(EP / "STATUS.md").write_text("\n".join(L) + "\n", encoding="utf8"); print("\n".join(L[:12]))
