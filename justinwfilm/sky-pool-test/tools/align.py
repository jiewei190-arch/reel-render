# Align the TTS audio to the script with faster-whisper word timestamps; write words.json in voice.py's format
# ([{"w","start","end"}], one entry per script word, the script's spelling and punctuation).
import sys, json, re, difflib
from faster_whisper import WhisperModel
audio, script, out = sys.argv[1:4]
words = ' '.join(l.strip() for l in open(script) if l.strip()).split()
m = WhisperModel('small.en', device='cpu', compute_type='int8')
import subprocess, numpy as np
pcm = subprocess.run(['ffmpeg','-v','error','-i',audio,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout
x = np.frombuffer(pcm, np.float32)
segs, _ = m.transcribe(x, word_timestamps=True, beam_size=5, condition_on_previous_text=False)
hyp = [w for s in segs for w in s.words]
norm = lambda s: {'10': 'ten'}.get(re.sub(r"[^a-z0-9']", '', s.lower().replace('-', '')), re.sub(r"[^a-z0-9']", '', s.lower().replace('-', '')))
A = [norm(w) for w in words]; B = [norm(w.word) for w in hyp]
sm = difflib.SequenceMatcher(a=A, b=B, autojunk=False)
t = [None] * len(words)
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == 'equal':
        for k in range(i2 - i1): t[i1 + k] = (hyp[j1 + k].start, hyp[j1 + k].end)
    elif tag == 'replace' and j2 > j1:   # spread the hypothesis span over the script words
        s0, s1 = hyp[j1].start, hyp[j2 - 1].end; n = i2 - i1
        for k in range(n): t[i1 + k] = (s0 + (s1 - s0) * k / n, s0 + (s1 - s0) * (k + 1) / n)
matched = sum(1 for tag, i1, i2, *_ in sm.get_opcodes() if tag == 'equal' for _ in range(i2 - i1))
# fill gaps (deletions) by interpolation between known neighbours
for i in range(len(t)):
    if t[i] is None:
        a = next((t[j][1] for j in range(i - 1, -1, -1) if t[j]), 0.0)
        j2 = next((j for j in range(i + 1, len(t)) if t[j]), None)
        b = t[j2][0] if j2 is not None else a + 0.3
        n = (j2 - i) if j2 is not None else 1
        t[i] = (a, a + (b - a) / (n + 1))
res = [{'w': w, 'start': round(a, 3), 'end': round(max(b, a + 0.04), 3)} for w, (a, b) in zip(words, t)]
json.dump(res, open(out, 'w'), indent=0)
print(f'{len(words)} script words, {len(hyp)} heard, {matched} exact matches ({100*matched/len(words):.0f}%), last end {res[-1]["end"]:.2f} s')
print('heard:', ' '.join(w.word.strip() for w in hyp))
