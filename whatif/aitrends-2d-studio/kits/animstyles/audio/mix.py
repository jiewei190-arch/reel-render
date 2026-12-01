"""kits/animstyles/audio/mix.py — builds each style's soundtrack (mono 44.1 kHz, 5.6 s) from the kit's generated SFX,
synthesized music (ragtime / chiptune) or the kit's music beds, a slide whistle for the flight, and the Piper TTS line
(styled per look: old-radio band-pass + crackle for 1930s, bit-crush for pixel). Event times mirror rig.js.
  python audio/mix.py <style-id> <out.wav>"""
import sys, wave, numpy as np
from pathlib import Path
SR, DUR = 44100, 5.6
HERE = Path(__file__).parent; SFX = HERE.parent.parent / 'toon3d/audio/sfx'; MUS = HERE.parent.parent / 'toon3d/audio/music'
T = dict(slip=1.32, air=1.45, apex=1.84, land=2.22, peel=2.58, sit=3.0, talk=3.75, thumb=4.42, flop=5.12)
def load(p):
    w = wave.open(str(p)); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    if w.getnchannels() == 2: x = x.reshape(-1, 2).mean(1)
    return x
def put(buf, x, t, g=1.0):
    i = int(t * SR); n = min(len(x), len(buf) - i)
    if n > 0: buf[i:i + n] += x[:n] * g
def env(n, a=0.005, r=0.2): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / r)
def tone(f, d, kind='sine', r=0.25):
    t = np.arange(int(d * SR)) / SR; ph = 2 * np.pi * f * t
    w = {'sine': np.sin(ph), 'sq': np.sign(np.sin(ph)) * 0.5, 'tri': 2 / np.pi * np.arcsin(np.sin(ph)),
         'piano': np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph) + 0.08 * np.sin(5 * ph)}[kind]
    return w * env(len(t), 0.004, r)
def lp(x, a):  # one-pole low-pass
    y = np.zeros_like(x); s = 0.0
    for i in range(len(x)): s += a * (x[i] - s); y[i] = s
    return y
def hz(n): return 440 * 2 ** ((n - 69) / 12)
def footstep(): n = int(0.08 * SR); x = lp(np.random.default_rng(1).standard_normal(n).astype(np.float32), 0.08); return x * env(n, 0.002, 0.025) * 3
def slide_whistle(t0, t1, t2):
    t = np.arange(int((t2 - t0) * SR)) / SR; f = np.where(t < t1 - t0, 700 + 900 * (t / (t1 - t0)) ** 0.8, 1600 - 1250 * ((t - (t1 - t0)) / (t2 - t1)))
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.012 * np.sin(2 * np.pi * 6 * t))) / SR
    return (np.sin(ph) + 0.15 * np.sin(2 * ph)) * np.minimum(1, t / 0.04) * np.minimum(1, (t2 - t0 - t) / 0.05) * 0.32
def ragtime():  # oom-pah bass + syncopated right hand at 132 bpm (2.2 beats/s), C - F - G7 - C
    b = np.zeros(int(DUR * SR), np.float32); beat = 1 / 2.2
    chords = [(48, [64, 67, 72]), (53, [65, 69, 72]), (55, [65, 71, 74]), (48, [64, 67, 72])]
    mel = [76, 79, 81, 79, 76, 74, 72, 74, 76, 77, 79, 76, 74, 71, 72, 72]
    for i in range(int(DUR / beat)):
        root, ch = chords[(i // 4) % 4]; t = i * beat
        if i % 2 == 0: put(b, tone(hz(root - 12 if i % 4 == 0 else root - 5), 0.35, 'piano', 0.18), t, 0.32)
        else: [put(b, tone(hz(n - 12), 0.3, 'piano', 0.14), t, 0.13) for n in ch]
        put(b, tone(hz(mel[i % len(mel)]), 0.25, 'piano', 0.12), t + (beat * 0.5 if i % 3 == 1 else 0), 0.16)
    return b
def chiptune():
    b = np.zeros(int(DUR * SR), np.float32); st = 0.125; arp = [60, 64, 67, 72, 67, 64]; bass = [36, 36, 43, 43, 41, 41, 43, 43]
    for i in range(int(DUR / st)):
        put(b, tone(hz(arp[i % 6] + (5 if (i // 16) % 2 else 0)), st, 'sq', 0.06), i * st, 0.07)
        if i % 2 == 0: put(b, tone(hz(bass[(i // 2) % 8]), st * 2, 'tri', 0.2), i * st, 0.22)
    return b
def crunch(x, bits=5, hold=4): y = np.repeat(x[::hold], hold)[:len(x)]; q = 2 ** bits; return np.round(y * q) / q
def radio(x): y = lp(x, 0.35) - lp(x, 0.04); return np.tanh(y * 3) * 0.5
def main(style, out):
    buf = np.zeros(int(DUR * SR), np.float32); s = lambda n: load(SFX / f'{n}.wav')
    pixel, old = style.startswith('5'), style.startswith('1')
    # music bed
    if old: put(buf, ragtime(), 0, 0.9)
    elif pixel: put(buf, chiptune(), 0, 1.0)
    else: m = load(MUS / ({'2': 'upbeat', '3': 'curious', '4': 'warm', '6': 'upbeat'}[style[0]] + '.wav')); put(buf, m[:len(buf)] * np.minimum(1, np.arange(len(buf)) / SR / 0.3), 0, 0.22)
    # duck the bed under the voice
    t = np.arange(len(buf)) / SR
    # footsteps while running
    for i in range(7): put(buf, footstep() if not pixel else tone(180, 0.05, 'sq', 0.02), 0.12 + i * 0.2, 0.5)
    put(buf, s('squeak'), T['slip'], 0.9)
    if pixel: put(buf, s('boing'), T['air'], 0.9); put(buf, s('zap'), T['land'], 0.6)
    else: put(buf, slide_whistle(T['air'], T['apex'], T['land']), T['air'], 1.0 if old else 0.8); put(buf, s('whoosh'), T['air'], 0.35)
    put(buf, s('thud'), T['land'], 1.0); put(buf, s('impact'), T['land'], 0.6 if not old else 0.4)
    if pixel: put(buf, s('boing'), T['land'] + 0.08, 0.5)
    put(buf, s('pop'), T['peel'], 0.5)
    put(buf, s('sparkle') if not pixel else s('beep'), T['land'] + 0.35, 0.35)
    put(buf, s('magic'), T['sit'] + 0.1, 0.18)
    put(buf, s('ding'), T['thumb'], 0.25)
    put(buf, s('thud'), T['flop'] + 0.2, 0.7)
    if style.startswith('3'): put(buf, s('paper'), 0.0, 0.25)
    # voice
    v = load(HERE / 'voice.wav')
    if old: v = radio(v) + np.random.default_rng(2).standard_normal(len(v)).astype(np.float32) * 0.004
    if pixel: v = crunch(v)
    duck = 1 - 0.55 * ((t > T['talk'] - 0.1) & (t < T['talk'] + 1.4))
    buf *= duck.astype(np.float32); put(buf, v, T['talk'], 1.2)
    if old:  # film crackle across the whole track
        r = np.random.default_rng(5); n = r.random(len(buf)) < 0.0009; buf += (n * r.standard_normal(len(buf)) * 0.25).astype(np.float32) + r.standard_normal(len(buf)).astype(np.float32) * 0.004
    buf /= max(1e-6, np.abs(buf).max()) / 0.9
    w = wave.open(out, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((buf * 32767).astype(np.int16).tobytes()); w.close()
main(sys.argv[1], sys.argv[2])
