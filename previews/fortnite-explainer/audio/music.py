"""music.py — ORIGINAL procedural score + sparse SFX (numpy synthesis; no samples, no Fortnite music).
D-minor synth bed at 100 bpm (Dm - Bb - F - C): pad + sub bass + plucked arpeggio + light drums. One continuous track;
energy per chapter changes by 1.5 s level crossfades (all layers keep playing). SFX: soft whooshes at chapter starts,
a low boom at the black hole, a riser into the finale. Writes build/music.wav and build/sfx.wav (48 kHz mono).
python3 audio/music.py"""
import json, os, subprocess
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); B = os.path.join(HERE, "build"); SR = 48000
rng = np.random.default_rng(7)
BPM = 100; BEAT = 60 / BPM; BAR = 4 * BEAT
CH = [("D", "F", "A"), ("A#", "D", "F"), ("F", "A", "C"), ("C", "E", "G")]
NOTE = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}
hz = lambda n, o: 440 * 2 ** ((NOTE[n] + 12 * (o - 4) - 9) / 12)
# chapter energy: (pad, bass, pluck, drums) 0..1
ENERGY = {"CH01": (0.9, 0.8, 0.6, 0.6), "CH02": (0.7, 0.6, 0.6, 0.4), "CH03": (0.7, 0.7, 0.8, 0.6), "CH04": (0.8, 0.7, 0.9, 0.8), "CH05": (1.0, 0.4, 0.2, 0.0),
          "CH06": (0.7, 0.8, 0.9, 0.9), "CH07": (0.7, 0.7, 0.8, 0.7), "CH08": (0.7, 0.8, 0.7, 0.6), "CH09": (0.7, 0.8, 0.9, 0.8), "CH10": (0.7, 0.7, 0.7, 0.6),
          "CH11": (0.9, 0.9, 0.6, 0.7), "CH12": (1.0, 0.6, 0.4, 0.2)}
def env_track(total, marks, idx):
    """per-sample level for layer idx from chapter marks [(t, ch)], 1.5 s crossfades"""
    t = np.arange(int(total * SR)) / SR; lv = np.zeros_like(t)
    for k, (t0, ch) in enumerate(marks):
        t1 = marks[k + 1][0] if k + 1 < len(marks) else total + 2; v = ENERGY[ch][idx]
        a = np.clip((t - (t0 - 0.75)) / 1.5, 0, 1) if k else np.ones_like(t); b = np.clip(((t1 + 0.75) - t) / 1.5, 0, 1) if k + 1 < len(marks) else np.ones_like(t)
        lv += v * np.minimum(a, b)
    return lv
def onepole(x, a):
    y = np.empty_like(x); s = 0.0
    # vectorised-ish IIR via scipy-free loop in chunks (fast enough with numpy cumulative trick is unavailable; use simple loop in float64 chunks)
    for i in range(0, len(x), 1 << 16):
        seg = x[i:i + (1 << 16)]; out = np.empty_like(seg)
        aa = a[i:i + len(seg)] if hasattr(a, '__len__') else np.full(len(seg), a)
        for j in range(len(seg)): s += aa[j] * (seg[j] - s); out[j] = s
        y[i:i + len(seg)] = out
    return y
def build(total, marks, cues):
    n = int(total * SR); NX = n + int(2 * BAR * SR); t = np.arange(n) / SR; pad = np.zeros(NX); bass = np.zeros(NX); pl = np.zeros(NX); dr = np.zeros(NX)
    bars = int(total / BAR) + 1
    for b in range(bars):
        ch = CH[b % 4]; s0 = int(b * BAR * SR); s1 = int((b + 1) * BAR * SR); L = s1 - s0
        if L <= 0: break
        tt = np.arange(L) / SR; envp = np.minimum(1, tt / 0.6) * np.minimum(1, (BAR - tt) / 0.4)
        for k, note in enumerate(ch):
            f = hz(note, 3 + (k > 0)); det = [0.997, 1.003]
            for d in det: pad[s0:s1] += envp * (np.sin(2 * np.pi * f * d * tt) + 0.3 * np.sin(4 * np.pi * f * d * tt) + 0.12 * np.sin(6 * np.pi * f * d * tt)) * 0.05
        fb = hz(ch[0], 2)
        for beat in (0, 2):
            a = int(beat * BEAT * SR); m = min(L - a, int(BEAT * 1.6 * SR)); tb = np.arange(m) / SR
            bass[s0 + a:s0 + a + m] += np.sin(2 * np.pi * fb * tb) * np.exp(-tb * 2.2) * 0.32
        arp = [ch[0], ch[1], ch[2], ch[1]] * 2
        for e, note in enumerate(arp):
            a = int(e * BEAT / 2 * SR); m = min(L - a, int(0.45 * SR));
            if m <= 0: continue
            tb = np.arange(m) / SR; f = hz(note, 5); pl[s0 + a:s0 + a + m] += (np.sin(2 * np.pi * f * tb) + 0.25 * np.sin(4 * np.pi * f * tb)) * np.exp(-tb * 9) * 0.12
        for beat in range(4):
            a = int(beat * BEAT * SR)
            if beat in (0, 2): m = min(L - a, int(0.25 * SR)); tb = np.arange(m) / SR; dr[s0 + a:s0 + a + m] += np.sin(2 * np.pi * (50 + 90 * np.exp(-tb * 30)) * tb) * np.exp(-tb * 14) * 0.5
            if beat in (1, 3): m = min(L - a, int(0.18 * SR)); dr[s0 + a:s0 + a + m] += rng.normal(0, 1, m) * np.exp(-np.arange(m) / SR * 25) * 0.08
            for h in (0, 1):
                a2 = a + int(h * BEAT / 2 * SR); m = min(L - a2, int(0.05 * SR))
                if m > 0: hn = rng.normal(0, 1, m); hn = np.diff(np.concatenate([[0], hn])); dr[s0 + a2:s0 + a2 + m] += hn * np.exp(-np.arange(m) / SR * 80) * 0.035
    pad, bass, pl, dr = pad[:n], bass[:n], pl[:n], dr[:n]
    mus = pad * env_track(total, marks, 0) + bass * env_track(total, marks, 1) + pl * env_track(total, marks, 2) + dr * env_track(total, marks, 3)
    mus *= np.minimum(1, t / 1.0) * np.minimum(1, (total - t) / 2.0)
    # SFX
    sfx = np.zeros(n)
    def whoosh(at, dur=0.9, g=0.18):
        a = int(at * SR); m = min(n - a, int(dur * SR))
        if m <= 0 or a < 0: return
        noise = rng.normal(0, 1, m); k = np.linspace(0, 1, m); sweep = onepole(noise, 0.02 + 0.25 * k) if m < 60000 else noise * 0.3
        sfx[a:a + m] += sweep * np.sin(np.pi * k) ** 2 * g
    def boom(at, g=0.6):
        a = int(at * SR); m = min(n - a, int(2.2 * SR)); tb = np.arange(m) / SR; sfx[a:a + m] += np.sin(2 * np.pi * (38 + 40 * np.exp(-tb * 4)) * tb) * np.exp(-tb * 1.6) * g
    def riser(at, dur=3.0, g=0.12):
        a = int((at - dur) * SR); m = int(dur * SR); tb = np.arange(m) / SR
        if a < 0: return
        sfx[a:a + m] += np.sin(2 * np.pi * (200 + 600 * (tb / dur) ** 2) * tb) * (tb / dur) ** 2 * g
    for t0, ch in marks[1:]: whoosh(t0 - 0.45)
    for kind, at in cues:
        {"boom": boom, "riser": riser, "whoosh": whoosh}[kind](at)
    return mus.astype(np.float32), sfx.astype(np.float32)
def write(path, x):
    open(path + ".f32", "wb").write(x.astype(np.float32).tobytes())
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", path + ".f32", "-c:a", "pcm_s24le", path], check=True); os.remove(path + ".f32")
if __name__ == "__main__":
    bj = json.load(open(os.path.join(B, "beats.json"))); beats = bj["beats"]; total = bj["total"]
    marks = []; [marks.append((b["start"], b["ch"])) for b in beats if not marks or marks[-1][1] != b["ch"]]; marks[0] = (0.0, marks[0][1])
    bt = {b["beat"]: b for b in beats}
    cues = [("boom", bt["B05.03"]["start"]) if "B05.03" in bt else None, ("riser", bt["B11.01"]["start"]) if "B11.01" in bt else None, ("boom", bt["B11.13"]["end"]) if "B11.13" in bt else None]
    mus, sfx = build(total, marks, [c for c in cues if c]); write(os.path.join(B, "music.wav"), mus); write(os.path.join(B, "sfx.wav"), sfx)
    json.dump({"marks": marks, "cues": [c for c in cues if c]}, open(os.path.join(B, "music_cues.json"), "w")); print("music", round(total, 1), "s")
