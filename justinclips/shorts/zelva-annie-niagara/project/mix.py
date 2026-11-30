"""Voice + music (20 dB under the voice) -> two-pass loudnorm -14 LUFS / TP -1.5 -> mux with work/silent.mp4"""
import json, re, subprocess, sys
from pathlib import Path
W = Path(__file__).parent / "work"; OUT = sys.argv[1]

def lufs(path):
    e = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(path), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1])

v, m = lufs(W / "voice.wav"), lufs(W / "music.wav")
gain = (v - 20) - m
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(W / "voice.wav"), "-i", str(W / "music.wav"), "-filter_complex",
    f"[0:a]aresample=48000,pan=stereo|c0=c0|c1=c0,highpass=f=60,acompressor=threshold=-20dB:ratio=2.5:attack=10:release=150[v];"
    f"[1:a]volume={gain:.2f}dB[m];[v][m]amix=inputs=2:normalize=0:duration=first[a]", "-map", "[a]", "-c:a", "pcm_s16le", str(W / "premix.wav")], check=True)
e = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(W / "premix.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
j = json.loads(e[e.rindex("{"):e.rindex("}") + 1])
ln = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:"
      f"measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(W / "silent.mp4"), "-i", str(W / "premix.wav"), "-af", ln + ",aresample=48000",
    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", "-movflags", "+faststart", OUT], check=True)
final = lufs(OUT)
e = subprocess.run(["ffmpeg", "-hide_banner", "-i", OUT, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
tp = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", e)[-1])
json.dump({"voice_lufs": v, "music_lufs_before": m, "music_gain_db": round(gain, 2), "final_lufs": final, "final_true_peak_dbfs": tp},
          open(W / "mix_qc.json", "w"), indent=1)
print(open(W / "mix_qc.json").read())
