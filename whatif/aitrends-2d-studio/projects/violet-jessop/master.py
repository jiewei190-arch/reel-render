"""Two-pass loudnorm master for this Short (audio/mix.py's single pass lands ~-14.8 LUFS): build/mix_raw.wav -> build/mix.wav
at -14 LUFS integrated, TP <= -1.5 dBTP, then muxes build/video_silent.mp4 -> out/violet-jessop.mp4 (AAC 192k).
  python3 audio/mix.py --project projects/violet-jessop && python3 projects/violet-jessop/master.py"""
import json, os, re, subprocess
P = os.path.dirname(os.path.abspath(__file__)); B = os.path.join(P, "build")
raw, wav, vid, out = [os.path.join(B, "mix_raw.wav"), os.path.join(B, "mix.wav"), os.path.join(B, "video_silent.mp4"), os.path.join(P, "out", "violet-jessop.mp4")]
af = "loudnorm=I=-13.8:TP=-1.5:LRA=11"
r = subprocess.run(["ffmpeg", "-hide_banner", "-i", raw, "-af", af + ":print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
m = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r, re.S).group(0))
af2 = af + f":measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-af", af2, "-ar", "48000", wav], check=True)
if os.path.exists(vid):
    os.makedirs(os.path.dirname(out), exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", vid, "-i", wav, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], check=True)
    print("wrote", out)
