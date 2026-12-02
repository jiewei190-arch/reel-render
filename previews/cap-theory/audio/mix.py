# build/vo.wav + music.wav + sfx.wav -> build/mix.wav at -14 LUFS (two-pass ffmpeg loudnorm), music ducked under the voice.
import json, pathlib, subprocess
import os
B = pathlib.Path(os.environ["BUILD"]).resolve() if os.environ.get("BUILD") else pathlib.Path(__file__).resolve().parent.parent / "build"
FC = ("[0:a]aresample=48000,apad=whole_dur=TOTALDUR,highpass=f=70,acompressor=threshold=-24dB:ratio=2.5:attack=8:release=160:makeup=1,asplit=3[vo][sc][sc2];"
      "[1:a]aresample=48000,volume=1.0[mu];[mu][sc]sidechaincompress=threshold=0.015:ratio=8:attack=80:release=400:knee=4[duck];"
      "[2:a]aresample=48000,volume=0.22[fx0];[fx0][sc2]sidechaincompress=threshold=0.02:ratio=4:attack=15:release=300[fx];[vo][duck][fx]amix=inputs=3:normalize=0:weights=1 MW 0.75[m]")
import os
FC = FC.replace("TOTALDUR", str(json.load(open(B / "tl.json"))["total"])).replace("MW", os.environ.get("MW", "0.17"))
def run(extra, out, v="error"): return subprocess.run(["ffmpeg", "-y", "-hide_banner", "-v", v, "-i", B / "narr.wav", "-i", B / "music.wav", "-i", B / "sfx.wav", "-filter_complex", FC + extra, "-map", "[o]", *out], capture_output=True, text=True)
r = run(";[m]loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json[o]", ["-f", "null", "-"], "info"); js = r.stderr[r.stderr.rfind("{"):]; m = json.JSONDecoder().raw_decode(js)[0]
# pass 2+: static gain then a brickwall limiter (-2.2 dBFS sample peak keeps true peak under -1 dBTP); re-measure and correct the gain twice
g = -14 - float(m['input_i'])
for it in range(6):
    r = run(f";[m]volume={g:.2f}dB,alimiter=limit=0.72:attack=2:release=50:level=false,aresample=48000[o]", ["-t", str(json.load(open(B / "tl.json"))["total"]), "-ar", "48000", "-c:a", "pcm_s16le", B / "mix.wav"])
    e = subprocess.run(["ffmpeg", "-hide_banner", "-i", B / "mix.wav", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    I = float(e[e.rfind("I:"):].split()[1]); TP = float(e[e.rfind("Peak:"):].split()[1]); print(f"pass {it}: gain {g:+.2f} dB -> {I} LUFS, TP {TP} dBFS")
    if abs(I + 14) < 0.1: break
    g += -14 - I
