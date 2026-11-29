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
    ('s01', None, 1, 0, 'FRAME 1: sword tap, rows of guards, SIR PENGUIN', None, [S(0.0, 'sparkle', -16), S(0.12, 'metal', -20), S(0.57, 'metal', -20)]),
    ('s02', 'lot', 1, -0.25, 'guards at attention, eyes slide to the penguin, sweat, OUTRANKED', {'type': 'cut'}, [S(0.3, 'boing', -16)]),
    ('s03', 'his', 1, 0, 'close-up: NILS OLAV', {'type': 'whipBlur', 'dir': 1}, [S(0, 'swoosh', -14), Wd('nils', 'pop', -12)]),
    ('s04', 'he', 1, 0, 'waddles past the EDINBURGH ZOO board', {'type': 'cut'}, [S(0.1, 'footsteps', -18), Wd('edinburgh', 'pop', -14)]),
    ('s05', 'he', 2, 0, "line of guards: MASCOT, NORWEGIAN KING'S GUARD, a guard double-takes", {'type': 'whipBlur', 'dir': -1}, [S(0, 'swoosh', -14), Wd('mascot', 'stamp', -12), Wd('norwegian', 'boing', -16, offset=-0.2)]),
    ('s06', 'in', 1, 0, '1972: one tiny stripe, LANCE CORPORAL', {'type': 'flash'}, [S(0.05, 'stamp', -12), Wd('lance', 'ding', -12)]),
    ('s07', 'each', 1, 0, 'the guards march in; PROMOTED', {'type': 'whipBlur', 'dir': 1}, [S(0, 'footsteps', -12), Wd('promoted', 'success', -14)]),
    ('s08', 'corporal', 1, -0.1, 'stripes stack up: CORPORAL, SERGEANT, PROMOTED. AGAIN.', {'type': 'cut'}, [Wd('corporal', 'pop', -10), Wd('sergeant', 'pop', -8), Wd('sergeant', 'stamp', -12, offset=0.3)]),
    ('s09', 'in', 1, 0, 'the sword tap close: KNIGHTED 2008, a scroll unrolls', {'type': 'flash'}, [S(0.05, 'whoosh', -12), Wd('knighted', 'metal', -12), Wd('knighted', 'paper', -14, offset=0.25), Wd('knighted', 'chime', -16, offset=0.1)]),
    ('s10', 'at', 1, -0.05, 'wide at the pool: the other penguins ???', {'type': 'cut'}, [S(0.3, 'boing', -16)]),
    ('s11', 'now', 1, 0, 'medal pile, MAJOR GENERAL tag', {'type': 'whipBlur', 'dir': -1}, [S(0, 'swoosh', -14), S(0.2, 'coins', -16), Wd('major', 'ding', -12)]),
    ('s12', 'baron', 1, -0.15, 'BARON OF BOUVET ISLAND; a guard double-takes, sweats', {'type': 'cut'}, [Wd('baron', 'stamp', -12), Wd('baron', 'boing', -14, offset=0.3)]),
    ('s13', 'the', 1, 0, 'three penguins, one name tag: NILS x3', {'type': 'iris'}, [S(0.15, 'pop', -14), S(0.37, 'pop', -14), S(0.59, 'pop', -14), Wd('three', 'stamp', -12)]),
    ('s14', 'he', 1, 0, 'he inspects the line; a guard sweats: INSPECTION', {'type': 'whipBlur', 'dir': 1}, [S(0, 'swoosh', -14), S(0.1, 'footsteps', -16), Wd('inspects', 'pop', -12)]),
    ('s15', 'this', 1, 0, 'salute exchange: SALUTE', {'type': 'cut'}, [S(0.1, 'swoosh', -16), S(0.6, 'ding', -12)]),
    ('s16', 'lot', 1, -0.25, 'back to the sword tap: SIR PENGUIN', {'type': 'cut'}, [S(0.15, 'stamp', -14), S(0.3, 'metal', -20)]),
    ('s17', 'subscribe', 1, 0, 'closer: settles on frame 1 framing (loop)', {'type': 'cut'}, [S(0.05, 'sparkle', -18)]),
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
