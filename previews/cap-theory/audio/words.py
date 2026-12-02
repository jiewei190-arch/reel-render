# Whisper word timings for a wav -> json [{w, s, e}]
import sys, json
from faster_whisper import WhisperModel
m = WhisperModel('small.en', device='cpu', compute_type='int8')
import subprocess, numpy as np
a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
segs, _ = m.transcribe(a, word_timestamps=True, beam_size=5, language='en')
W = [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3), "p": round(w.probability, 2)} for s in segs for w in s.words]
json.dump(W, open(sys.argv[2], "w"), indent=0); print(len(W), "words"); print(" ".join(f"{x['w']}[{x['s']:.1f}]" for x in W))
