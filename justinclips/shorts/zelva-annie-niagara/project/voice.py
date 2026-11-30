"""Kokoro (CPU) narration, one take per line, concatenated with fixed pauses; then faster-whisper word timings.
Writes work/voice.wav and work/timing.json  {shots:[{id,start,end}], words:[{w,start,end}]}"""
import json, re, sys, difflib
from pathlib import Path
import numpy as np, soundfile as sf

S = Path(__file__).parent
W = S / "work"; W.mkdir(exist_ok=True)
VOICE = sys.argv[1] if len(sys.argv) > 1 else "am_onyx"
SPEED = float(sys.argv[2]) if len(sys.argv) > 2 else 0.95
lines = json.loads((S / "lines.json").read_text())
SR = 24000
if not (W / "voice.wav").exists() or "--force" in sys.argv:
    from kokoro import KPipeline
    pipe = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M", device="cpu")
    out, shots, t = [np.zeros(int(.35 * SR), np.float32)], [], .35
    for i, (sid, text) in enumerate(lines):
        spoken = text.replace("1901", "nineteen-oh-one").replace("1921", "nineteen twenty-one")
        audio = np.concatenate([np.asarray(a, np.float32).reshape(-1) for _, _, a in pipe(spoken, voice=VOICE, speed=SPEED)])
        # trim leading/trailing near-silence
        nz = np.where(np.abs(audio) > .01)[0]
        audio = audio[max(0, nz[0] - 600): nz[-1] + 1200]
        # pause after: longer at sentence ends / beats
        nxt = lines[i + 1][0] if i + 1 < len(lines) else None
        pause = .25 if text.endswith(("first", "forties", ",")) or not text.endswith((".", "?", "!")) else .55
        if sid in ("s02", "s16", "s17", "s20", "s23"):
            pause = .8
        pause = max(pause, 2.5 - len(audio) / SR)
        shots.append({"id": sid, "start": round(t, 3), "speech_end": round(t + len(audio) / SR, 3)})
        out += [audio, np.zeros(int(pause * SR), np.float32)]
        t += len(audio) / SR + pause
    out.append(np.zeros(int(1.0 * SR), np.float32))
    wav = np.concatenate(out)
    sf.write(W / "voice.wav", wav, SR, subtype="PCM_16")
    total = len(wav) / SR
    for j, s in enumerate(shots):
        s["end"] = shots[j + 1]["start"] if j + 1 < len(shots) else round(total, 3)
    json.dump({"voice": VOICE, "speed": SPEED, "total": total, "shots": shots}, open(W / "shots_t.json", "w"), indent=1)

# word timings with faster-whisper, mapped onto the script's own spelling
from faster_whisper import WhisperModel
st = json.load(open(W / "shots_t.json"))
model = WhisperModel("small.en", device="cpu", compute_type="int8")
a, sr = sf.read(W / "voice.wav", dtype="float32")
a16 = np.interp(np.arange(int(len(a) * 16000 / sr)) * sr / 16000, np.arange(len(a)), a).astype(np.float32)
segs, _ = model.transcribe(a16, word_timestamps=True, language="en", beam_size=5)
hyp = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
norm = lambda x: re.sub(r"[^a-z0-9]", "", x.lower())
script = []
for sid, text in lines:
    for w in text.split():
        script.append((sid, w))
sm = difflib.SequenceMatcher(a=[norm(w) for _, w in script], b=[norm(h[0]) for h in hyp], autojunk=False)
times = [None] * len(script)
for a, b, n in sm.get_matching_blocks():
    for k in range(n):
        times[a + k] = hyp[b + k][1:]
# interpolate unmatched words within their shot's speech window
shot_t = {s["id"]: s for s in st["shots"]}
words = []
i = 0
while i < len(script):
    sid = script[i][0]
    idx = [j for j in range(len(script)) if script[j][0] == sid]
    win = shot_t[sid]
    for j in idx:
        if times[j] is None or not (win["start"] - .3 <= times[j][0] <= win["end"] + .3):
            times[j] = None
    # fill gaps linearly
    known = [(j, times[j]) for j in idx if times[j]]
    for j in idx:
        if times[j] is None:
            prev = max([k for k in known if k[0] < j], default=None, key=lambda k: k[0])
            nxt = min([k for k in known if k[0] > j], default=None, key=lambda k: k[0])
            a = prev[1][1] if prev else win["start"]
            b = nxt[1][0] if nxt else win["speech_end"]
            gaps = [k for k in idx if times[k] is None and (not prev or k > prev[0]) and (not nxt or k < nxt[0])]
            n = len(gaps); p = gaps.index(j)
            times[j] = (a + (b - a) * p / n, a + (b - a) * (p + 1) / n)
    for j in idx:
        words.append({"shot": sid, "w": script[j][1], "start": round(times[j][0], 3), "end": round(times[j][1], 3)})
    i = idx[-1] + 1
matched = sum(1 for a, b, n in sm.get_matching_blocks() for _ in range(n))
st["words"] = words
st["whisper_text"] = " ".join(h[0] for h in hyp)
st["aligned_words"] = f"{matched}/{len(script)}"
json.dump(st, open(W / "timing.json", "w"), indent=1)
print("total", round(st["total"], 2), "aligned", st["aligned_words"])
