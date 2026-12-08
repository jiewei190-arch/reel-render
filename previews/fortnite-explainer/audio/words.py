"""words.py — faster-whisper (small.en, int8) word timings for each raw chapter MP3 -> audio/build/raw_words_XX.json
python3 audio/words.py [files...]"""
import json, sys, os, glob, subprocess
import numpy as np
from faster_whisper import WhisperModel
m = WhisperModel(os.environ.get("WHISPER_DIR", "small.en"), device="cpu", compute_type="int8", cpu_threads=4)
files = sys.argv[1:] or sorted(glob.glob(os.path.join(os.path.dirname(__file__), "src", "*.mp3")))
for f in files:
    pcm = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, dtype=np.float32)
    segs, info = m.transcribe(pcm, word_timestamps=True, beam_size=5, vad_filter=False, language="en")
    words = [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3), "p": round(w.probability, 3)} for s in segs for w in s.words]
    out = os.path.join(os.path.dirname(__file__), "build", (sys.argv and os.environ.get("OUTPREFIX", "raw_words_")) + os.path.basename(f)[:2] + ".json")
    json.dump(words, open(out, "w")); print(os.path.basename(f), len(words), "words", flush=True)
