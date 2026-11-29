"""Build story/shots.json from timeline/words.json: each shot starts at a spoken word (script-aligned Whisper timings).
Usage: python3 make_shots.py   (run after tools/transcribe.py). Prints every shot length (target ~1.6-3 s)."""
import json, os, re
D = os.path.dirname(os.path.abspath(__file__))
W = json.load(open(f'{D}/timeline/words.json')); W = W.get('words', W) if isinstance(W, dict) else W
norm = lambda w: re.sub(r"[^\w'%]", '', w.lower())
TAIL, LEAD = 0.45, 0.06
def t_of(word, nth=1, after=0.0):
    hits = [w for w in W if w['start'] >= after - 0.01 and (norm(w['word']) == norm(word[1:]) if word.startswith('=') else norm(w['word']).startswith(norm(word)))]
    if len(hits) < nth: raise SystemExit(f'word {word!r} #{nth} not found after {after}')
    return hits[nth - 1]['start']
S = lambda at, name, gain=-12, **k: {'at': at, 'name': f'toon3d:{name}', 'gain': gain, **k}
Wd = lambda word, name, gain=-12, **k: {'word': word, 'name': f'toon3d:{name}', 'gain': gain, **k}
SHOTS = [
    ('s01', None, 1, 0, 'FRAME 1: the silent jet glides toward a tiny runway, empty gauge, NO FUEL', None, [S(0.0, 'wind', -14), S(0.05, 'beep', -18), Wd('1983', 'stamp', -14)]),
    ('s03', 'ran', 1, -0.05, 'cockpit: both pilots stare at the empty gauge; double-take ???', {'type': 'cut'}, [Wd('mid', 'boing', -12), Wd('fuel', 'beep', -16)]),
    ('s04', 'air', 1, 0, 'cruise above the clouds: FLIGHT 143, BOEING 767', {'type': 'whipBlur', 'dir': -1}, [S(0, 'whoosh', -12), S(0.1, 'engine', -20), Wd('flight', 'pop', -14), Wd('boeing', 'pop', -14)]),
    ('s05', 'at', 1, 0, 'INSERT: altitude counter 41,000 FT', {'type': 'cut'}, [S(0, 'impact', -12), S(0.05, 'riser', -18)]),
    ('s06', 'the', 1, 0, 'fuel truck, confused driver, LB vs KG balance', {'type': 'iris'}, [S(0.1, 'creak', -14), Wd('kilograms', 'boing', -12), Wd('mix', 'stamp', -12)]),
    ('s07', 'plus', 1, 0, 'the gauge goes blank, a finger taps it: FAULTY GAUGE', {'type': 'cut'}, [S(0.1, 'knock', -12), S(0.35, 'knock', -12), Wd('faulty', 'buzz', -14), Wd('gauge', 'stamp', -12)]),
    ('s08', 'both', 1, 0, 'engine close-up: the fan spins down and stops: ENGINES QUIT', {'type': 'cut'}, [S(0, 'engine', -10), Wd('quit', 'fail', -10), Wd('quit', 'stamp', -12, offset=0.1)]),
    ('s09', 'captain', 1, -0.3, 'cockpit: the captain grips the yoke, sweat: CAPTAIN', {'type': 'cut'}, [S(0.2, 'heartbeat', -14), S(0.1, 'alarm', -22)]),
    ('s10', 'plane', 1, -0.05, 'silent glide, silhouette against the sun: GLIDING', {'type': 'whipBlur', 'dir': 1}, [S(0, 'wind', -10)]),
    ('s11', 'gimli', 2, -0.05, 'the old airfield ahead: GIMLI, FORMER AIR BASE', {'type': 'cut'}, [S(0.05, 'stamp', -12), S(0, 'wind', -16), Wd('former', 'pop', -14)]),
    ('s12', 'now', 1, -0.05, 'on the ground: checkered strip, the jet comes in over it: RACETRACK ?', {'type': 'cut'}, [Wd('racetrack', 'horn', -18), Wd('racetrack', 'boing', -14, offset=0.25)]),
    ('s13', 'the', 1, 0, 'wheels down; the nose gear flops: NOSE GEAR FAILED', {'type': 'whipBlur', 'dir': -1}, [S(0, 'whoosh', -12), S(0.3, 'click', -12), Wd('lock', 'fail', -12), Wd('lock', 'stamp', -12, offset=0.1)]),
    ('s14', '=a', 1, 0, 'nose-down skid, sparks, it slows at the guardrail; dust settles: GUARDRAIL', {'type': 'cut'}, [S(0, 'scratch', -8), S(0.2, 'metal', -12), Wd('stop', 'thud', -8)]),
    ('s15', '69', 1, -0.05, 'passengers step off onto the grass + tally 69 ON BOARD / 0 DEATHS', {'type': 'flash'}, [S(0, 'impact', -12), S(0.35, 'pop', -12), S(0.8, 'pop', -12)]),
    ('s16', 'nobody', 1, -0.05, 'passengers cheer: 69 ON BOARD', {'type': 'cut'}, [S(0.05, 'success', -12), S(0.2, 'crowd', -22)]),
    ('s17', 'the', 1, 0, 'repaired (sticking plaster), flying again: +25 YEARS', {'type': 'whipBlur', 'dir': 1}, [S(0, 'swoosh', -14), Wd('repaired', 'sparkle', -14), Wd('25', 'ding', -12)]),
    ('s18', '=a', 1, 0, 'flies away into a sunset', {'type': 'fade'}, [S(0.05, 'whoosh', -16)]),
    ('s19', 'and', 1, 0, 'the gauge drops to E again: NO FUEL', {'type': 'cut'}, [S(0.3, 'slide', -14), S(1.2, 'stamp', -12), S(1.25, 'beep', -16)]),
    ('s20', 'subscribe', 1, 0, 'closer: back to frame 1 framing (loop)', {'type': 'cut'}, [S(0.1, 'wind', -18)]),
]
dur = round(W[-1]['end'] + TAIL, 3)
starts, prev = [], 0.0
for sid, word, nth, off, *_ in SHOTS:
    t = 0.0 if word is None else t_of(word, nth, prev) - LEAD + off
    starts.append(round(max(0.0, t), 3)); prev = t + 0.05 - off
out = []
for i, (sid, word, nth, off, scene, tr, sfx) in enumerate(SHOTS):
    st, en = starts[i], (starts[i + 1] if i + 1 < len(SHOTS) else dur)
    line = ' '.join(w['word'] for w in W if st - 0.01 <= w['start'] < en - 0.01)
    sh = {'id': sid, 'start': st, 'end': round(en, 3), 'line': line, 'scene': scene}
    if tr: sh['in'] = tr
    sh['sfx'] = sfx; out.append(sh)
json.dump({'duration': dur, 'generated_from': 'make_shots.py + timeline/words.json', 'shots': out}, open(f'{D}/story/shots.json', 'w'), indent=1)
cfg = json.load(open(f'{D}/config.json')); cfg['duration'] = dur; json.dump(cfg, open(f'{D}/config.json', 'w'), indent=1)
print(f'duration {dur:.2f} s, {len(out)} shots')
for s in out:
    d = s['end'] - s['start']; print(f"  {s['id']}  {s['start']:6.2f}-{s['end']:6.2f}  {d:4.2f}s  {s['line'][:62]}{'   <-- check' if not 0.9 <= d <= 3.0 else ''}")
