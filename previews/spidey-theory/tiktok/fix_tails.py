# Re-mux the section-ending TikTok parts (voice runs 0.35 s past the old cut so the last word is never clipped; bed at the master-mix music level) with a continuous music bed under the 1 s end card (the sessions' music slices ended at
# the section end, so the bed faded/was silence-padded ~0.5 s early). Audio is rebuilt by make_part.py from the same mastered mix,
# but with the music slice extended 1.5 s past the section (build/ep1/<sec>/music_ext.wav); the video stream is copied untouched.
import json, os, subprocess, sys, pathlib, shutil, tempfile
R = pathlib.Path(__file__).resolve().parents[1]; T = R / "episode1" / "tiktok"
PARTS = {4: ("ch3", 0, 11, ["How Ned became", "the guy in the chair 🎧"]), 11: ("ch9", 0, 11, ["3 clues Ned", "still remembers 🧩"]), 1: ("coldopen", 0, None, ["Did Ned forget", "EVERYTHING? 🕷️"]), 2: ("ch1", 0, None, ["Before Spider-Man,", "there was Ned 🧱"]), 3: ("ch2", 0, None, ["How Ned found out", "Peter's secret 😳"]),
         5: ("ch3", 11, None, ["The night Ned", "saved the dance 🕺"]), 6: ("ch4", 0, None, ["Ned's 5-year", "disappearance ✈️"]), 7: ("ch5", 0, None, ["The day the world", "learned the secret 📺"]),
         8: ("ch6", 0, None, ["Ned can do", "MAGIC?! ✨"]), 9: ("ch7", 0, None, ["The spell that", "erased Peter 💔"]), 10: ("ch8", 0, None, ["What Brand New Day", "says about Ned 🔍"]),
         12: ("ch9", 11, None, ["...and 3 clues", "he doesn't ❌"]), 13: ("ch10", 0, None, ["The spell couldn't", "erase THIS 🎧"])}
dur = lambda f: float(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=duration", "-of", "csv=p=0", str(f)], capture_output=True, text=True).stdout)
for n in [int(x) for x in sys.argv[1:]] or PARTS:
    sec, a, b, hook = PARTS[n]; src = R / "build" / "ep1" / sec; part = T / f"part{n:02d}.mp4"
    if not part.exists(): print(f"part{n:02d}: missing"); continue
    tmp = pathlib.Path(tempfile.mkdtemp())
    for f in ("tl.json", "words.json", "mix.wav", "audio_qa.json"):
        if (src / f).exists(): (tmp / f).symlink_to(src / f)
    (tmp / "music.wav").symlink_to(src / "music_ext.wav")
    args = [sys.executable, str(R / "tiktok" / "make_part.py"), "--part", str(n), "--from-para", str(a), "--hook", *hook] + (["--to-para", str(b)] if b is not None else [])
    BG = json.load(open(R / "build" / "ep1" / "global" / "bed_gain.json"))["bed_gain"]
    subprocess.run(args, env={**os.environ, "BUILD": str(tmp), "BED_GAIN": f"{BG:.4f}", "VOICE_TAIL": "0.35" if b is None else "0"}, check=True, stdout=subprocess.DEVNULL)
    D = dur(part); out = T / f".fix{n:02d}.mp4"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(part), "-i", str(tmp / "vertical_mix.wav"), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", f"apad=whole_dur={D:.3f}",
                    "-t", f"{D:.3f}", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", str(out)], check=True)
    out.replace(part); shutil.rmtree(tmp)
    lu = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(part), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    tail = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-sseof", "-1.0", "-i", str(part), "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
    I = lu[lu.rfind("Summary"):].split("I:")[1].split("LUFS")[0].strip(); mv = tail.split("mean_volume:")[1].split("dB")[0].strip()
    print(f"part{n:02d}: {D:.3f}s, I {I} LUFS, end-card mean {mv} dB")
