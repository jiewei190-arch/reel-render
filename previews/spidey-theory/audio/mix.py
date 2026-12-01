# build/vo.wav + music.wav + sfx.wav -> build/mix.wav at -14 LUFS (two-pass ffmpeg loudnorm), music ducked under the voice.
import json, pathlib, subprocess
B = pathlib.Path(__file__).resolve().parent.parent / "build"
FC = ("[0:a]aresample=44100,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,equalizer=f=3000:t=q:w=1.2:g=2,"
      "aecho=0.8:0.5:28:0.06,asplit=2[vo][sc];"
      "[1:a]volume=1.0[mu];[mu][sc]sidechaincompress=threshold=0.02:ratio=20:attack=30:release=400[duck];"
      "[2:a]volume=1.0[fx];[vo][duck][fx]amix=inputs=3:normalize=0:weights=1 0.4 0.75[m]")
def run(extra, out, v="error"): return subprocess.run(["ffmpeg", "-y", "-hide_banner", "-v", v, "-i", B / "vo.wav", "-i", B / "music.wav", "-i", B / "sfx.wav", "-filter_complex", FC + extra, "-map", "[o]", *out], capture_output=True, text=True)
r = run(";[m]loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json[o]", ["-f", "null", "-"], "info"); js = r.stderr[r.stderr.rfind("{"):]; m = json.loads(js)
# pass 2+: static gain then a brickwall limiter (-2.2 dBFS sample peak keeps true peak under -1 dBTP); re-measure and correct the gain twice
g = -14 - float(m['input_i'])
for it in range(3):
    r = run(f";[m]volume={g:.2f}dB,alimiter=limit=0.72:attack=2:release=50:level=false,aresample=48000[o]", ["-ar", "48000", "-c:a", "pcm_s16le", B / "mix.wav"])
    e = subprocess.run(["ffmpeg", "-hide_banner", "-i", B / "mix.wav", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    I = float(e[e.rfind("I:"):].split()[1]); TP = float(e[e.rfind("Peak:"):].split()[1]); print(f"pass {it}: gain {g:+.2f} dB -> {I} LUFS, TP {TP} dBFS")
    if abs(I + 14) < 0.15: break
    g += -14 - I
