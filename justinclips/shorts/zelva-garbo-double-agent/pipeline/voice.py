"""Per-shot Kokoro narration (adapted from free_video_studio make_voice.py), then faster-whisper word timings."""
import json, sys
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro import KPipeline

S = Path(__file__).parent
voice, speed = sys.argv[1], float(sys.argv[2])
out = S / "audio"; out.mkdir(exist_ok=True)
script = json.loads((S / "script.json").read_text())
pipe = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M", device="cpu")
meta = []
for sid, text in script:
    say = text.replace("Pujol García", "Poo-HOLE Gar-SEE-ah").replace("MI5", "M I 5").replace("MBE", "M B E").replace("D-Day", "Dee Day")
    chunks = [np.asarray(a.detach().cpu().numpy() if hasattr(a, "detach") else a, dtype=np.float32).reshape(-1)
              for _, _, a in pipe(say, voice=voice, speed=speed) if a is not None]
    audio = np.concatenate(chunks)
    # trim leading/trailing silence, then add fixed padding
    nz = np.where(np.abs(audio) > 0.01)[0]
    audio = audio[max(0, nz[0] - 600): nz[-1] + 1200]
    audio = np.concatenate([np.zeros(1200, np.float32), audio, np.zeros(3600, np.float32)])
    sf.write(out / f"{sid}.wav", audio, 24000, subtype="PCM_16")
    meta.append({"id": sid, "text": text, "spoken": say, "dur": len(audio) / 24000})
    print(sid, round(len(audio) / 24000, 2), flush=True)
(S / "audio/meta.json").write_text(json.dumps({"voice": voice, "speed": speed, "shots": meta}, indent=1))
print("TOTAL", round(sum(m["dur"] for m in meta), 1))
