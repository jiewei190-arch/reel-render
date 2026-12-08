"""mix.py — voice + ducked music + SFX -> mastered mix (-14 LUFS integrated, true peak <= -1 dBTP).
python3 audio/mix.py full                     -> build/mix_full.wav (+ report)
python3 audio/mix.py slice <t0> <t1> <out>    -> a Short's mix (own fades, own loudness pass)"""
import json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); B = os.path.join(HERE, "build")
def run(args): return subprocess.run(args, capture_output=True, text=True)
def mix(out, t0=None, t1=None, fade_in=0.0, fade_out=1.2, tail=0.0):
    trim = f"atrim={t0}:{t1 + tail},asetpts=PTS-STARTPTS," if t0 is not None else ""
    d = (t1 + tail - t0) if t0 is not None else None
    fades = (f"afade=t=in:d={fade_in}," if fade_in else "") + (f"afade=t=out:st={d - fade_out}:d={fade_out}," if d else "")
    g = (f"[0]{trim}acompressor=threshold=-20dB:ratio=2.5:attack=10:release=150,asplit[v][sc];"
         f"[1]{trim}volume=-9dB[m];[m][sc]sidechaincompress=threshold=0.02:ratio=10:attack=80:release=400:makeup=1[md];"
         f"[2]{trim}volume=-6dB[s];[v][md][s]amix=inputs=3:normalize=0:duration=first,{fades}aformat=sample_rates=48000")
    ins = ["-i", os.path.join(B, "narr.wav"), "-i", os.path.join(B, "music.wav"), "-i", os.path.join(B, "sfx.wav")]
    tmp = out + ".pre.wav"; r = run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", g, "-c:a", "pcm_s24le", tmp]); assert r.returncode == 0, r.stderr
    m = run(["ffmpeg", "-i", tmp, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"]).stderr; js = json.loads(m[m.rindex("{"):m.rindex("}") + 1])
    ln = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true,alimiter=limit=0.87:level=false"
    r = run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", ln, "-ar", "48000", "-c:a", "pcm_s24le", out]); assert r.returncode == 0, r.stderr; os.remove(tmp)
    return measure(out)
def measure(path):
    e = run(["ffmpeg", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr
    I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1]); TP = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", e)[-1]); LRA = float(re.findall(r"LRA:\s+(-?[\d.]+) LU", e)[-1])
    return {"I_LUFS": I, "TP_dBTP": TP, "LRA": LRA}
if __name__ == "__main__":
    if sys.argv[1] == "measure": print(measure(sys.argv[2])); sys.exit(0)
    if sys.argv[1] == "full": rep = mix(os.path.join(B, "mix_full.wav")); json.dump(rep, open(os.path.join(B, "mix_full_report.json"), "w")); print(rep)
    else: t0, t1, out = float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]; print(mix(out, t0, t1, fade_in=0.0, fade_out=0.8, tail=0.0))
