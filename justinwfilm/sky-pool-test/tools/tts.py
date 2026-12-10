import sys, numpy as np, soundfile as sf
from kokoro import KPipeline
voice, speed, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
gap = float(sys.argv[5]) if len(sys.argv) > 5 else 0.22
lines = [l.strip() for l in open(sys.argv[4]) if l.strip()]
p = KPipeline(lang_code='a', repo_id='hexgrad/Kokoro-82M')
audio = []
for i, line in enumerate(lines):
    seg = np.concatenate([a.numpy() for gs, ps, a in p(line, voice=voice, speed=speed)])
    env = np.convolve(np.abs(seg), np.ones(240) / 240, mode='same')
    on = np.where(env > 0.01)[0]
    seg = seg[max(0, on[0] - 1200):min(len(seg), on[-1] + 2400)]   # trim the model's own lead/tail silence
    audio.append(seg)
    audio.append(np.zeros(int(24000 * gap), dtype=np.float32))   # a short breath between lines
x = np.concatenate(audio)
sf.write(out, x, 24000)
print(out, len(x) / 24000, 's')
