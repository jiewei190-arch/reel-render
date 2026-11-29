"""Shot timing from the voice: LINES below = per script line, the shots that play over it. A shot starts at its line's first word,
or at a word of that line ("word", optional "nth"/"offset"). Adapted from justinclips/tools/build_short.py (stage_time).
Reads timeline/words.json (tools/transcribe.py) + input/script.txt -> story/shots.json + config.json duration."""
import json, os, re
D = os.path.dirname(os.path.abspath(__file__)); TAIL, LEAD = 0.12, 0.06
S = lambda **k: k
LINES = [
 [S(id='s01', scene='FRAME 1: SLAP. the $50 bill hits the desk, author grins, hook caption', sfx=[dict(at=0.1, name='sfx/slap.wav', gain=-3), dict(at=0.12, name='toon3d:cash', gain=-12)]),
  S(id='s02', word='50', offset=-0.12, scene='big 50 over word cards', sfx=[dict(word='50', name='toon3d:pop', gain=-10)])],
 [S(id='s03', scene='close on the bill, author double-take ???', sfx=[dict(word='bet', name='toon3d:boing', gain=-12)])],
 [S(id='s04', scene='publisher jabs the paper: YOU CAN\'T (dramatized)', sfx=[dict(word='not', name='toon3d:knock', gain=-10)]),
  S(id='s05', word='engaging', scene='author raises an eyebrow, JUST 50 WORDS', sfx=[dict(word='50', name='toon3d:stamp', gain=-12)])],
 [S(id='s06', scene='handshake, bill between, BET ACCEPTED', sfx=[dict(word='took', name='toon3d:stamp', gain=-10)]),
  S(id='s07', word='bet', offset=0.42, scene='NOTES. CHARTS. buried in charts/checklists/sticky notes', sfx=[dict(at=0.05, name='toon3d:paper', gain=-8), dict(at=0.5, name='toon3d:paper', gain=-10)])],
 [S(id='s08', word='came', scene='calendar flips to 1960, plain book + plate of green eggs', sfx=[dict(word='1960', name='toon3d:ding', gain=-12)])],
 [S(id='s09', scene='books pile into a wall, 2000', sfx=[dict(at=0.1, name='toon3d:thud', gain=-14), dict(at=0.6, name='toon3d:thud', gain=-14)]),
  S(id='s10', word='over', scene='counter: 8 MILLION+', sfx=[dict(word='million', name='toon3d:cash', gain=-10)])],
 [S(id='s11', scene='author shrugs at DEEP MEANING?', sfx=[dict(word='no', name='toon3d:fail', gain=-16)])],
 [S(id='s12', scene='bubble: JUST A BET.'),
  S(id='s13', word='fifty', offset=-0.15, scene='the bill floats, JUST A BET', sfx=[dict(word='fifty', name='toon3d:cash', gain=-10)])],
 [S(id='s14', scene='word cards: 50 WORDS', sfx=[dict(at=0.05, name='toon3d:stamp', gain=-12)]),
  S(id='s15', word='50', nth=2, scene='the bill: 50 DOLLARS', sfx=[dict(at=0.05, name='toon3d:stamp', gain=-12)])],
 [S(id='s16', scene='count: 50 cards flick in, counter 1..50', sfx=[dict(at=0.0, name='toon3d:riser', gain=-16)]),
  S(id='s17', word='really', scene='50 check, author smug, publisher sweats', sfx=[dict(at=0.05, name='toon3d:success', gain=-12)])],
 [S(id='s18', scene='Subscribe for more: wind the slap back up on frame 1 camera -> loop')],
]
norm = lambda w: re.sub(r"[^\w'$]", "", w.lower())
wj = json.load(open(f'{D}/timeline/words.json')); words = wj.get('words', wj) if isinstance(wj, dict) else wj
lines = [l for l in open(f'{D}/input/script.txt').read().splitlines() if l.strip()]
toks = [li for li, l in enumerate(lines) for _ in l.split()]
assert len(toks) == len(words), (len(toks), len(words))
lw = [[] for _ in lines]
for li, w in zip(toks, words): lw[li].append(w)
dur = round(words[-1]['end'] + TAIL, 3); shots = []
for li, L in enumerate(LINES):
    for k, s in enumerate(L):
        s = dict(s)
        if 'word' in s:
            key = norm(s.pop('word')); nth = s.pop('nth', 1); hits = [w for w in lw[li] if norm(w['word']).startswith(key)]
            t = hits[nth - 1]['start'] - LEAD
        else: t = lw[li][0]['start'] - LEAD if (li or k) else 0.0
        t += s.pop('offset', 0); shots.append({'id': s.pop('id'), 'start': max(0.0, round(t, 3)), **s})
shots[0]['start'] = 0.0
for i, s in enumerate(shots):
    s['end'] = round(shots[i + 1]['start'] if i + 1 < len(shots) else dur, 3)
    s['line'] = ' '.join(w['word'] for w in words if s['start'] - 0.01 <= w['start'] < s['end'] - 0.01)
    if i: s['in'] = {'type': 'cut'}
out = {'duration': dur, 'generated_from': 'make_shots.py + timeline/words.json', 'shots': [{k: s[k] for k in ['id', 'start', 'end', 'line'] + [k for k in s if k not in ('id', 'start', 'end', 'line')]} for s in shots]}
json.dump(out, open(f'{D}/story/shots.json', 'w'), indent=1)
c = json.load(open(f'{D}/config.json')); c['duration'] = dur; json.dump(c, open(f'{D}/config.json', 'w'), indent=1)
for s in out['shots']: print(f"{s['id']} {s['start']:6.2f}-{s['end']:6.2f} {s['end']-s['start']:4.2f}  {s['line']}")
print('duration', dur)
