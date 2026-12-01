"""story/shots.json + config for v2 (no narration): shot list with durations, transitions and SFX (times in shot seconds).
SFX: sfx/*.wav are original synths from make_audio.py; toon3d:* are kit sounds. Usage: python3 build_shots.py"""
import json, os
P = os.path.dirname(os.path.abspath(__file__))
def S(n, at, g=-8, **k): return {'name': n if n.startswith('toon3d:') else f'sfx/{n}.wav', 'at': at, 'gain': g, **k}
W = lambda at, g=-12: S('whoosh', at, g)
SHOTS = [  # id, duration, transition, sfx
 ('f01', 1.2, None, [S('growl', 0.0, -10), S('toon3d:impact', 0.05, -10)]),
 ('f02', 0.9, 'cut', [S('impact', 0.05, -12), S('grunt', 0.25, -10)]),
 ('f03', 0.8, 'cut', [S('impact', 0.03, -12), W(0.35, -10)]),
 ('f04', 0.9, 'whipBlur', [S('impact', 0.05, -12), S('snarl', 0.1, -6)]),
 ('f05', 1.0, 'cut', [S('impact', 0.05, -12), S('thud', 0.15, -14), S('thud', 0.4, -14), S('thud', 0.65, -14), W(0.0, -10)]),
 ('f06', 1.5, 'whipBlur', [S('toon3d:bell', 0.05, -8), S('growl2', 0.5, -12)]),
 ('f07', 1.3, 'cut', [S('growl', 0.1, -9), S('grunt', 0.9, -14)]),
 ('f08', 1.0, 'whipBlur', [S('snarl2', 0.3, -6), W(0.35, -10)]),
 ('f09', 1.0, 'cut', [W(0.0, -8), S('thud', 0.1, -8), S('dirt', 0.1, -10), S('snarl', 0.35, -12), S('crowd_ooh', 0.3, -14)]),
 ('f10', 0.7, 'cut', [S('toon3d:swoosh', 0.05, -12), S('growl2', 0.1, -12)]),
 ('f11', 0.7, 'flash', [S('toon3d:bell', 0.03, -8), S('grunt', 0.2, -8)]),
 ('f12', 2.4, 'cut', [S('snarl', 0.2, -8), W(0.75, -8), S('impact', 'HIT', -4), S('crowd_ohh', 'HIT+0.1', -9), S('dirt', 'HIT+0.5', -12)]),
 ('f13', 0.9, 'cut', [S('toon3d:boing', 0.1, -16), S('thud', 0.05, -12)]),
 ('f14', 2.3, 'whipBlur', [S('bugle', 0.05, -6), W(1.05, -8), S('impact', 'HIT', -3), S('thud', 'HIT', -6), S('crowd_ohh', 'HIT+0.1', -8)]),
 ('f15', 0.9, 'cut', [S('dirt', 0.0, -10), S('toon3d:boing', 0.2, -16)]),
 ('f16', 0.7, 'flash', [S('toon3d:bell', 0.03, -8)]),
 ('f17', 1.7, 'cut', [S('thud', 0.2, -14), S('thud', 0.45, -14), S('thud', 0.7, -14), S('growl2', 0.3, -11), S('grunt', 0.8, -12)]),
 ('f18', 1.5, 'whipBlur', [S('thud', 0.1, -10), S('thud', 0.35, -10), S('thud', 0.6, -10), W(0.8, -8), S('impact', 0.92, -9), S('crowd_ooh', 1.0, -13)]),
 ('f19', 1.0, 'cut', [S('impact', 0.05, -12), S('snarl', 0.1, -9), S('snarl2', 0.35, -11), S('thud', 0.5, -14)]),
 ('f20', 1.2, 'cut', [S('snarl2', 0.05, -10), S('impact', 0.52, -5), S('thud', 0.52, -7), S('crowd_ooh', 0.6, -11)]),
 ('f21', 1.6, 'cut', [S('snarl', 0.05, -9), W(0.45, -8), S('impact', 'HIT', -4), S('crowd_ohh', 'HIT+0.1', -8), S('dirt', 'HIT+0.6', -12)]),
 ('f22', 1.0, 'cut', [S('toon3d:swoosh', 0.05, -12), S('growl2', 0.2, -14)]),
 ('f23', 1.7, 'whipBlur', [S('bugle', 0.0, -8), S('thud', 0.15, -8), S('thud', 0.45, -8), S('thud', 0.75, -8), S('thud', 1.05, -8), S('thud', 1.35, -8), S('toon3d:rumble', 0.0, -12)]),
 ('f24', 1.7, 'cut', [S('impact', 0.25, -9), S('crowd_ohh', 0.35, -10), S('dirt', 0.3, -10), S('snarl2', 0.5, -16)]),
 ('f25', 1.8, 'cut', [S('grunt', 0.2, -10), S('thud', 0.4, -18), S('thud', 0.9, -18)]),
 ('f26', 2.0, 'whipBlur', [S('impact', 0.05, -12), S('impact', 1.05, -12)]),
 ('f27', 1.4, 'cut', [S('impact', 0.05, -12), S('toon3d:wind', 0.0, -20, dur=1.4)]),
 ('f28', 2.4, 'flash', [S('impact', 0.06, -4), S('bugle', 0.25, -9), S('crowd_ohh', 0.1, -7), S('toon3d:success', 0.1, -12)]),
 ('f29', 1.2, 'cut', [S('growl', 0.5, -14)]),
]
HIT = {'f12': 1.0, 'f14': 1.45, 'f21': 0.95}       # warped hit times (see fight.js); converted to real time below
RAMP = {'f12': [[0.8, 1.6, 0.22]], 'f14': [[0.35, 0.95, 0.35], [1.3, 1.85, 0.2]], 'f21': [[0.55, 1.15, 0.25]]}
def warp_inv(wins, tw):   # same maths as _lib.js makeWarp
    import math
    def ease(x): return x * x * (3 - 2 * x)
    def prog(t, a, b): return min(1, max(0, (t - a) / (b - a)))
    def speed(t): return min([1] + [1 - (1 - r) * ease(prog(t, a - 0.12, a) * (1 - prog(t, b, b + 0.18))) for a, b, r in wins])
    acc, t, st = 0.0, 0.0, 1 / 240
    while acc < tw: acc += speed(t + st / 2) * st; t += st
    return t
shots, t = [], 0.0
for sid, d, tr, sfx in SHOTS:
    cues = []
    for c in sfx:
        if isinstance(c['at'], str):
            base = warp_inv(RAMP[sid], HIT[sid]); c = {**c, 'at': round(base + float(c['at'][3:] or 0), 3)}
        cues.append(c)
    sh = {'id': sid, 'start': round(t, 2), 'end': round(t + d, 2), 'line': '', 'sfx': cues}
    if tr == 'whipBlur': sh['in'] = {'type': 'whipBlur', 'dir': 1}
    elif tr == 'flash': sh['in'] = {'type': 'flash'}
    shots.append(sh); t += d
dur = round(t, 2)
json.dump({'duration': dur, 'shots': shots, 'musicSections': [[0, 1.2, 'intro'], [1.2, 4.8, 'build'], [4.8, 31.4, 'fight'], [31.4, 34.8, 'break'], [34.8, dur, 'finale']]},
          open(f'{P}/story/shots.json', 'w'), indent=1)
cfg = {'title': 'Elk vs Wolf Pack v2', 'aspect': '9:16', 'resolution': '1080p', 'fps': 24, 'style': 'toon', 'voiceover': 'input/silence.wav',
       'duration': dur, 'captions': False, 'bars': None, 'fadeIn': 0.0, 'fadeOut': 0, 'music': {'enabled': True, 'file': 'input/music.wav', 'gainDb': 2},
       'sfx': {'enabled': True, 'gainDb': 0}, 'loudness': -14}
json.dump(cfg, open(f'{P}/config.json', 'w'), indent=1)
print(dur, len(shots), 'shots; fight share', round(sum(s['end'] - s['start'] for s in shots if 'f06' <= s['id'] <= 'f25') / dur * 100), '%')
