"""Build story/shots.json from the narration timing: one shot per numbered line (12), cut 0.12 s before each line's first
word, plus the SFX cues (kit sounds, landed on spoken words). Run after tools/transcribe.py.
Usage: python3 build_shots.py"""
import json, os, re
P = os.path.dirname(os.path.abspath(__file__))
lines = json.load(open(f'{P}/input/voiceover.lines.json'))
words = json.load(open(f'{P}/timeline/words.json')); words = words.get('words', words) if isinstance(words, dict) else words
dur = round(lines['duration'] + 0.35, 2)
norm = lambda s: re.sub(r"[^\w']", '', s.lower())
# per-line start times from the tightened take (voiceover.lines.json), snapped to the first Whisper word at/after it
starts = []
for L in lines['lines']:
    w = [x['start'] for x in words if x['start'] >= L['start'] - 0.15]
    starts.append(w[0] if w else L['start'])
cuts = [0.0] + [round(max(0, s - 0.12), 2) for s in starts[1:]] + [dur]
S = lambda name, gain, **k: {'name': f'toon3d:{name}', 'gain': gain, **k}
SFX = {
    's01': [S('riser', -16, at=0.0), S('impact', -9, word='wins', offset=-0.05), S('crowd', -16, word='wins', offset=0.1)],
    's02': [S('whoosh', -12, at=0.0), S('stamp', -12, at=0.45), S('pop', -14, at=0.8)],
    's03': [S('whoosh', -12, at=0.0), S('swoosh', -10, word='antlers'), S('pop', -14, at=0.8)],
    's04': [S('whoosh', -12, at=0.0), S('stamp', -12, at=0.45), S('footsteps', -20, at=0.1)],
    's05': [S('rumble', -12, at=0.0), S('crowd', -15, word='alone', offset=0.1)],
    's06': [S('bell', -8, at=0.05), S('whoosh', -14, at=0.05)],
    's07': [S('bell', -8, at=0.05), S('thud', -8, word='antlers'), S('crowd', -14, word='down', offset=0.15)],
    's08': [S('bell', -8, at=0.05), S('punch', -6, word='punches', offset=0.15), S('impact', -10, word='punches', offset=0.17),
            S('crowd', -11, word='hooves', offset=0.1), S('boing', -14, word='hooves', offset=0.35)],
    's09': [S('swoosh', -10, word='killed', offset=-0.2), S('punch', -7, word='killed', offset=0.1), S('gasp', -12, word='bring')],
    's10': [S('suspense', -14, at=0.0), S('stamp', -9, word='twist'), S('pop', -12, word='4'), S('boing', -14, word='slack')],
    's11': [S('whoosh', -12, word='most'), S('stamp', -9, word='fails'), S('footsteps', -20, word='wolves')],
    's12': [S('success', -9, word='winner'), S('crowd', -12, word='winner', offset=0.25), S('wind', -18, word='late', dur=3.0),
            S('suspense', -14, word='back', offset=-0.6)],
}
shots = []
for i, L in enumerate(lines['lines']):
    sid = f's{i + 1:02d}'
    sh = {'id': sid, 'start': cuts[i], 'end': cuts[i + 1], 'line': L['text'], 'sfx': SFX.get(sid, [])}
    if i in (5, 9): sh['in'] = {'type': 'whipBlur', 'dir': 1}
    elif i in (1, 3, 11): sh['in'] = {'type': 'flash'}
    shots.append(sh)
json.dump({'duration': dur, 'shots': shots}, open(f'{P}/story/shots.json', 'w'), indent=1)
c = json.load(open(f'{P}/config.json')); c['duration'] = dur; json.dump(c, open(f'{P}/config.json', 'w'), indent=1)
print(dur, [(s['id'], s['start'], s['end']) for s in shots])
