# gen_shots.py — episode1/shotlist.md -> engine/ep1/cap_shots.js (SHOTS for all 301 ids).
# Rules: camera preset by the shot list's camera column, characters placed per set, pose/expression/prop from action keywords,
# (cont.) rows re-framed from their parent; graphics / per-shot set effects from the OV table below.
import re, json, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
rows = []
for l in (R / 'episode1' / 'shotlist.md').read_text(encoding='utf8').splitlines():
    if re.match(r'\| (coldopen|ch)\d*-\d', l):
        c = [x.strip() for x in l.split('|')]
        rows.append(dict(id=c[1], set=c[4], chars=[] if c[5] in ('—', '') else [x.strip() for x in c[5].split(',')], act=c[6], cam=c[7], label=c[8].strip('*').strip()))

J = json.dumps
# ---------- per-id overrides ----------
# g = gfx literal (dict -> JSON), fx = set effect, set = replace set, chars = replace cast, cam = JS camera expr, st = extra state for the subject, card = critic card text
OV = {
 'coldopen-001': dict(fx='benchBack', back=True), 'coldopen-002': dict(prop0='bundle', insertOn=True), 'coldopen-003': dict(prop0='bundle'), 'coldopen-004': dict(prop0='bundle'),
 'coldopen-005': dict(g=dict(kind='counter', **{'from': 25}, to=100, sub='about 100 years old')),
 'coldopen-006': dict(fx='', prop0='shield', pose0='present'), 'coldopen-007': dict(),
 'coldopen-009': dict(fx='dark', camk='screen', chars=['fans']), 'coldopen-010': dict(fx='teaser', camk='screen2', g=dict(kind='blackText', text='STEVE ROGERS WILL RETURN', vOnly=True)), 'coldopen-011': dict(fx='teaser', chars=['fan1'], st=dict(brow='shock', mouth='o')),
 'coldopen-012': dict(g=dict(kind='slam', words=['STEVE', 'ROGERS', 'WILL', 'RETURN'])),
 'coldopen-013': dict(chars=['steve'], g=dict(kind='qmarks', at=[[0.35, -0.35, 1]])),
 'coldopen-014': dict(chars=['steveOld', 'steve'], g=dict(kind='qmarks', at=[[-0.45, -0.45, 0.8], [0.45, -0.45, 0.8]])),
 'coldopen-015': dict(chars=['steveOld', 'steve'], g=dict(kind='qmarks', at=[[-0.45, -0.45, 0.8], [0.45, -0.45, 0.8]])),
 'coldopen-016': dict(fx='', camk='iceTop'), 'coldopen-017': dict(g=dict(kind='timeline', mode='split')), 'coldopen-018': dict(),
 'ch1-004': dict(g=dict(kind='stamp', text='REJECTED', x=0.45, y=-0.2, size=110)), 'ch1-005': dict(g=dict(kind='stamp', text='REJECTED', x=0.4, y=-0.3, size=110, at=0.1)),
 'ch1-006': dict(g=dict(kind='forms')), 'ch1-007': dict(g=dict(kind='forms', settled=True)),
 'ch1-009': dict(fx='podGlow', camk='pod'), 'ch1-014': dict(fx='steam'), 'ch1-016': dict(prop0='shield'), 'ch1-018': dict(), 'ch1-019': dict(prop0='shieldUp'),
 'ch1-024': dict(fx='sparks', prop0='shieldUp'), 'ch1-026': dict(g=dict(kind='map')), 'ch1-027': dict(g=dict(kind='map', settled=True)),
 'ch1-030': dict(fx='dive', camk='sky'), 'ch1-031': dict(fx='', camk='iceTop'), 'ch1-032': dict(fx='clock', camk='iceTop'),
 'ch2-016': dict(g=dict(kind='ticker', text='HYDRA INSIDE THE AGENCY', icon=True)), 'ch2-024': dict(g=dict(kind='photoQ')),
 'ch2-027': dict(g=dict(kind='papers')), 'ch2-028': dict(g=dict(kind='papers', settled=True)), 'ch2-033': dict(fx='dropShield'),
 'ch2-029': dict(prop0='card', card='SIGN'),
 'ch3-003': dict(g=dict(kind='timeline', mode='ring', label='time travel')), 'ch3-005': dict(g=dict(kind='timeline', mode='gems')),
 'ch3-007': dict(fx='army', prop0='shieldUp'), 'ch3-008': dict(fx='army'), 'ch3-009': dict(prop0='hammer'), 'ch3-010': dict(fx='army', camk='army'),
 'ch3-011': dict(fx='pad', prop0='briefcase'), 'ch3-012': dict(fx='pad', prop0='briefcase'), 'ch3-013': dict(g=dict(kind='countdown')),
 'ch3-014': dict(fx='benchBack', back=True), 'ch3-019': dict(prop0=None, prop1='shield'), 'ch3-020': dict(prop0='shield'),
 'ch3-025': dict(g=dict(kind='spinQ')), 'ch3-026': dict(g=dict(kind='spinQ')),
 'ch4-002': dict(g=dict(kind='timeline', mode='two', label='two Steves, one timeline')), 'ch4-009': dict(g=dict(kind='timeline', mode='straight', label='the writers')),
 'ch4-011': dict(fx='photoBlond'), 'ch4-016': dict(g=dict(kind='timeline', mode='branch', label='the directors')), 'ch4-018': dict(g=dict(kind='timeline', mode='hop')),
 'ch4-005': dict(st=dict(pose='shrug')), 'ch4-007': dict(prop0='card', card='THE WRITERS'), 'ch4-012': dict(prop0='card', card='STEVE = HUSBAND'), 'ch4-014': dict(prop0='card', card='THE DIRECTORS'),
 'ch5-004': dict(g=dict(kind='timeline', mode='snip', label='pruned')), 'ch5-008': dict(g=dict(kind='timeline', mode='flicker')),
 'ch5-003': dict(prop0='card', card='VARIANT'), 'ch5-007': dict(prop0='card', card='VARIANT'), 'ch5-010': dict(prop0='card', card='STAMP'), 'ch5-012': dict(prop0='card', card='PROBABLY'),
 'ch5-016': dict(g=dict(kind='doors', under=True)), 'ch5-017': dict(g=dict(kind='doors', under=True)),
 'ch5-018': dict(chars=['steveOld'], g=dict(kind='doors', under=True), st=dict(pose='shrug')), 'ch5-019': dict(chars=['steveOld'], g=dict(kind='doors', under=True), st=dict(pose='shrug')),
 'ch6-004': dict(chars=['samCasual', 'critic'], prop0='shield', pose0='present'), 'ch6-005': dict(), 'ch6-006': dict(fx='fireworks', prop0='shield', st=dict(pose='wave')),
 'ch6-008': dict(prop0='shield'), 'ch6-012': dict(g=dict(kind='ticker', text='TITLE REVOKED')),
 'ch6-023': dict(prop0='shield'), 'ch6-025': dict(fly=True), 'ch6-026': dict(fly=True), 'ch6-029': dict(fly=True, prop0='shieldUp'), 'ch6-030': dict(fly=True, prop0='shieldUp'),
 'ch6-027': dict(g=dict(kind='labelMove')), 'ch6-028': dict(g=dict(kind='labelMove', settled=True)),
 'ch7-004': dict(prop0='card', card='NOT TRUE?'), 'ch7-007': dict(chars=[], camk='bike'), 'ch7-008': dict(prop0='baby'),
 'ch7-009': dict(g=dict(kind='blackText', text='STEVE ROGERS WILL RETURN')), 'ch7-010': dict(g=dict(kind='blackText', text='STEVE ROGERS WILL RETURN', settled=True)),
 'ch7-011': dict(g=dict(kind='calendar', flip=True)), 'ch7-012': dict(g=dict(kind='calendar')), 'ch7-013': dict(g=dict(kind='calendar')),
 'ch7-016': dict(g=dict(kind='quote', lines=["We can't see this narrative", 'without his central role.'], who='Anthony Russo, 2026')),
 'ch7-017': dict(g=dict(kind='quote', lines=["We can't see this narrative", 'without his central role.'], who='Anthony Russo, 2026', settled=True)),
 'ch7-020': dict(chars=['steveOld', 'steve']), 'ch7-021': dict(chars=['steveOld', 'steve']),
 'ch8-002': dict(g=dict(kind='fanSign')), 'ch8-003': dict(g=dict(kind='fanSign', settled=True)),
 'ch8-004': dict(g=dict(kind='timeline', mode='farm', label='theory 1: the branch')), 'ch8-008': dict(g=dict(kind='timeline', mode='tree')),
 'ch8-010': dict(fx='photoBaby'), 'ch8-012': dict(fx='noBike'), 'ch8-014': dict(prop0='card', card='THE WRITERS'), 'ch8-018': dict(g=dict(kind='timeline', mode='dissolve', label='theory 3: rescued')),
 'ch8-020': dict(g=dict(kind='doors', under=True, off=[0.3, 0.6, 9])), 'ch8-021': dict(g=dict(kind='doors', under=True, lights=[0, 0, 'f'])),
 'ch9-007': dict(g=dict(kind='comic', panel='old')), 'ch9-008': dict(g=dict(kind='comic', panel='old', settled=True)), 'ch9-009': dict(g=dict(kind='comic', panel='sam')), 'ch9-010': dict(g=dict(kind='comic', panel='sam', settled=True)),
 'ch9-004': dict(prop0='card', card='COMICS'), 'ch9-012': dict(prop0='card', card='2014'),
 'ch9-016': dict(g=dict(kind='castCard')), 'ch9-017': dict(g=dict(kind='castCard', settled=True)), 'ch9-018': dict(prop1='shield'), 'ch9-022': dict(prop0='shieldUp', st=dict(wingSpread=1)),
 'ch9-002': dict(prop0='shield'), 'ch9-026': dict(fx='benchBack', back=True), 'ch9-028': dict(prop0='shield'), 'ch9-032': dict(g=dict(kind='timeline', mode='zoom')),
 'ch10-002': dict(g=dict(kind='factTheory')), 'ch10-003': dict(g=dict(kind='stamp', text='MAYBE', x=0, y=-0.35, size=170, at=0.5)), 'ch10-007': dict(prop0='shield', pose0='present'),
 'ch10-010': dict(prop0='shield', back=False), 'ch10-012': dict(g=dict(kind='calendar', stamp=True)), 'ch10-013': dict(g=dict(kind='calendar', stamp=True, settled=True)),
 'ch10-014': dict(prop0='card', card='BRANCH or SAME WORLD?'), 'ch10-022': dict(fx='empty'),
 **{f'ch10-0{i}': dict(g=dict(kind='theoryStack', dur=2.4 * 5, settled=(i > 17))) for i in range(17, 22)},
}
for i in range(22, 28): OV[f'ch8-0{i}'] = dict(set='whiteRoom', chars=['steveOld'])
CH_T = {}
for l in (R / 'episode1' / 'src' / 'ep1.txt').read_text(encoding='utf8').splitlines():
    m = re.match(r'## CH(\d+) \| ([^|]+)\|', l)
    if m: CH_T[int(m.group(1))] = m.group(2).strip()
for n, t in CH_T.items(): OV[f'ch{n}-001'] = dict(g=dict(kind='chapter', n=n, title=t))

FANS = {'fan1': 1, 'fan2': 2, 'fan3': 3, 'fan4': 4, 'fan5': 5}
SEAT = {'lakeBench': ('steveOld',), 'whiteRoom': ('steveOld',)}
SEATH = {'lakeBench': 0.45, 'whiteRoom': 0.45, 'theater': 0.45, 'hospital': 0.55, 'lab': 0.79}
SPOT = {'newsSet': (-1.0, -1.1), 'kitchen': (0, 0.9), 'museum': (0.4, 0.2), 'hospital': (0.6, -0.9), 'lab': (0.4, 0.0), 'porch': (0.0, 0.2), 'tva': (0.0, -0.2), 'comicShop': (0.0, 0.3), 'warForest': (0, 0.4)}
SEED = [0]

def kw(a, *ws): return any(w in a for w in ws)

def state(act, who, i, n, o, role, seated=False):
    """subject state from the action words (role: 'main' | 'other' | 'react')."""
    a = act.lower(); st = {}
    pose = 'rest'; brow = 'neutral'; mouth = 'smile'; look = [0, 0]
    if kw(a, 'smile', 'smiling', 'grin', 'laughing', 'warm', 'at peace', 'proud'): mouth = 'grin' if kw(a, 'grin', 'laughing') else 'smile'
    if kw(a, 'stunned', 'shock', 'surprised', 'panick', 'eyes wide', 'falls', 'frozen', 'stare', 'jaws open', 'confused', 'recognizes'): brow, mouth = 'shock', 'o'
    if kw(a, 'shout'): pose, brow, mouth = 'fist', 'angry', 'o'
    if kw(a, 'fists raised', 'squares up', 'fight', 'face off'): pose, brow, mouth = 'fist', 'angry', 'clench'
    if kw(a, 'waving'): pose = 'wave'
    if kw(a, 'pointing', 'points', 'directs'): pose = 'pointUp' if 'sky' in a else 'point'
    if kw(a, 'shrug'): pose, brow = 'shrug', 'raised'
    if kw(a, 'nervous', 'lost', 'worried'): brow, mouth = 'worried', 'flat'
    if kw(a, 'frown', 'cold eyes', 'jaw sets', 'decision'): brow, mouth = 'angry', 'flat'
    if kw(a, 'tired', 'looks away', 'quiet', 'knees', 'weighs', 'looking down', 'staring at his own'): brow, mouth, look = 'sad', 'flat', [0.6, 0.3]
    if kw(a, 'argue', 'shouting'): pose, brow, mouth = 'point', 'angry', 'o'
    if kw(a, 'hug', 'dancing'): pose = 'hold'
    if kw(a, 'card', 'reads'): pose = 'hold'
    if kw(a, 'nods'): brow = 'smug'
    if kw(a, 'kind eyes', 'leaning in'): brow, mouth = 'raised', 'smile'
    if kw(a, 'phones'): st['prop'] = 'phone'; pose = 'hold'
    if role == 'react': pose = 'rest'; mouth = 'o' if mouth == 'o' else 'flat'; brow = brow if brow != 'neutral' else 'raised'
    if role == 'other' and pose in ('point', 'fist', 'pointUp', 'wave'): pose = 'rest'
    st.update(pose=pose, brow=brow, mouth=mouth, look=look)
    if n == 2 and role != 'react': st['look'] = [0.7 if i == 0 else -0.7, 0]
    if who in ('steveOld',) and 'shield' in a and role != 'react' and kw(a, 'offers', 'hands', 'handoff', 'across his knees'): st['prop'] = 'shield'; st['pose'] = 'present' if not kw(a, 'knees') else 'hold'
    if who in ('steve', 'sam', 'walker', 'samCasual') and role == 'main' and kw(a, 'shield on his arm', 'with the shield', 'shield lowered', 'shield lowering', 'holding the shield', 'shield catching'): st['prop'] = 'shield'
    if who == 'samCasual' and kw(a, 'takes the shield', 'shield in his hands', 'at the shield', 'down at the shield', 'stares at the shield'): st['prop'] = 'shield'; st['pose'] = 'hold'
    if who == 'sam' and kw(a, 'shield on his back'): st['prop'] = 'shield'
    if who == 'critic' and 'stamp' in a: st['prop'] = 'card'; st['cardText'] = 'PRUNE'
    if who == 'peggy' and 'radio' in a: st['pose'] = 'chin'
    if kw(a, 'flips through a comic', 'holds up two comics'): st['prop'] = 'card'; st['cardText'] = 'COMICS'; st['pose'] = 'hold'
    k0 = f'prop{i}'
    if k0 in o: st['prop'] = o[k0]
    if o.get(f'pose{i}'): st['pose'] = o[f'pose{i}']
    if i == 0 and o.get('card'): st['cardText'] = o['card']; st['prop'] = 'card'; st['pose'] = 'hold'
    if i == 0 and 'st' in o: st.update(o['st'])
    if 'prop' in st and st['prop'] in ('baby', 'bundle'): st['pose'] = 'hold'
    if seated and 'prop' in st: st['propY'] = -120 if who == 'critic' else -230
    if st.get('prop') == 'hammer': st['pose'] = 'pointUp'; st['brow'] = 'angry'; st['mouth'] = 'grin'
    if o.get('back') and i == 0: st['back'] = True
    return st

def js_state(st, seed, dance=False):
    parts = [f'...life(t, {seed})']
    for k, v in st.items():
        if k == 'pose': parts.append(f'pose: POSES.{v}')
        else: parts.append(f'{k}: {J(v)}')
    parts.append('tilt: tilt(t, 0.03)' if not dance else 'tilt: tilt(t, 0.05), lean: Math.sin(t * 1.4) * 0.06')
    return 't => ({ ' + ', '.join(parts) + ' })'

def C(p, l, pct=0.07, fov=34): return f'C({J([round(x, 3) for x in p])}, {J([round(x, 3) for x in l])}, {pct}, {fov})'

def cast_layout(set_, chars, act):
    a = act.lower(); n = len(chars); sx, sz = SPOT.get(set_, (0, 0)); out = []
    close = kw(a, 'hug', 'dancing', 'hand', 'back to back')
    for i, who in enumerate(chars):
        if who == 'fans':
            for j in range(5 if set_ in ('theater', 'canyon', 'hallway') else 2): out.append(dict(who=f'fan{j + 1}', x=sx + (j - (4 if set_ in ('theater', 'canyon', 'hallway') else 1) / 2) * 0.85, z=sz - (j % 2) * 0.5, crowd=True))
            continue
        dx = 0 if n == 1 else ((-0.32 if close else -0.6) if i == 0 else (0.32 if close else 0.6))
        out.append(dict(who=who, x=sx + dx, z=sz))
    # seated rules
    for c in out:
        seat = None
        if set_ in SEAT and c['who'] in SEAT[set_]: seat = SEATH[set_]
        if set_ == 'lakeBench' and 'on the bench' in a and c['who'] in ('steve', 'sam', 'steveOld'): seat = SEATH[set_]
        if set_ == 'theater' and c['who'].startswith('fan'): seat = SEATH['theater']
        if set_ == 'hospital' and (c['who'] == 'peggy' or 'sitting up' in a): seat = SEATH['hospital']; c['x'], c['z'] = -0.2, -2.0
        if set_ == 'lab' and kw(a, 'exam table', 'sits up') and c['who'] == 'steve1940': seat = SEATH['lab']; c['x'], c['z'] = 1.6, -0.9
        if set_ == 'newsSet' and c['who'] == 'critic': c['desk'] = 1.0
        c['seat'] = seat
    if set_ == 'theater':
        for j, c in enumerate([c for c in out if c['who'].startswith('fan')]): c['x'] = -2.0 + j * 1.0; c['z'] = 0.25 + (j % 2) * 1.2; c['ry'] = 0.25 * (j % 2)
    return out

def card_js(c, reg, res, st, seed, dance=False):
    who = c['who']; spec = f"CAST.fan({FANS[who]})" if who in FANS else f'CAST.{who}'
    extra = {}; y = 0
    if c.get('seat') is not None: reg = 'face'; y = c['seat'] + c.get('ry', 0) - 0.93
    if c.get('desk'): reg = 'face'; y = 0.06
    if c.get('fly'): reg = 'bust'; y = 4.2
    if y: extra['y'] = round(y, 3)
    key = who + '_' + reg
    ex = (', ' + J(extra).replace('"', '')) if extra else ''
    return f"card({spec}, '{key}', {round(c['x'], 3)}, {round(c['z'], 3)}, '{reg}', {res}, {js_state(st, seed, dance)}{ex})"

TALL = {'steve': 1.04, 'steveBeard': 1.04, 'sam': 1.04, 'walker': 1.04, 'steveOld': 0.94, 'steve1940': 0.9, 'peggy': 0.95, 'isaiah': 0.95, 'tony': 0.97, 'samCasual': 1.02}
def head_y(c):
    h = 1.68 * TALL.get(c['who'], 1.0)
    if c.get('fly'): return 5.7
    if c.get('seat') is not None: return h + c['seat'] + c.get('ry', 0) - 0.93
    if c.get('desk'): return h + 0.06
    return h

def camera(kind, set_, cs, o, parent_kind=None, rid=''):
    c = camera0(kind, set_, cs, o)
    if set_ == 'theater' and cs and not o.get('camk') and len(cs) == 1:   # single audience member: shoot from the screen side
        import re as _re; nums = [float(x) for x in _re.findall(r'-?[\d.]+', c)]; p, l = nums[:3], nums[3:6]; mz = cs[0]['z']
        return C([p[0], p[1], 2 * mz - p[2]], [l[0], l[1], 2 * mz - l[2]], nums[6], int(nums[7]))
    return c

def camera0(kind, set_, cs, o):
    """camera preset around the cast centre (or the set's insert point)."""
    ck = o.get('camk')
    if ck == 'screen': return C([0.4, 2.2, 5.5], [0, 3.0, -7], 0.06, 42)
    if ck == 'screen2': return C([-0.8, 1.9, 2.2], [0, 3.4, -7], 0.05, 46)
    if ck == 'iceTop': return C([0.9, 2.2, 2.2], [0, 0.2, 0], 0.1, 38)
    if ck == 'sky': return C([4, 3, 8], [-2, 4, -12], 0.03, 46)
    if ck == 'pod': return C([-0.6, 1.6, 1.6], [-1.6, 1.4, -1.3], 0.08, 38)
    if ck == 'army': return C([1.5, 1.4, 5.5], [0, 1.3, -4], 0.05, 40)
    if ck == 'bike': return C([7.5, 1.3, 5.5], [3.5, 0.8, 0.5], 0.06, 40)
    if not cs:
        if set_ in ('void',): return C([0, 1.6, 5.4], [0, 1.4, 0], 0.04, 40)
        if set_ == 'timeline': return C([0, 1.6, 6], [0, 1.6, 0], 0.04, 45)
        ins = INS.get(set_, [0, 1.2, 0])
        if 'wide' in kind or 'slow push' in kind: return C([ins[0] + 2.2, ins[1] + 1.2, ins[2] + 5.5], [ins[0], ins[1], ins[2] - 1], 0.12 if 'push' in kind else 0.06, 40)
        if 'reverse' in kind: return C([ins[0] - 1.0, ins[1] + 0.5, ins[2] + 1.3], [ins[0], ins[1], ins[2]], 0.08, 36)
        if 'tighter' in kind: return C([ins[0] + 0.2, ins[1] + 0.25, ins[2] + 0.8], [ins[0], ins[1], ins[2]], 0.1, 34)
        if 'graphic' in kind: return C([0, 1.6, 6], [0, 1.6, 0], 0.04, 45)
        return C([ins[0] + 0.35, ins[1] + 0.4, ins[2] + 1.1], ins, 0.1, 36)
    xs = [c['x'] for c in cs]; zs = [c['z'] for c in cs]; mx = sum(xs) / len(xs); mz = sum(zs) / len(zs); hy = max(head_y(c) for c in cs) - 0.15
    if set_ == 'theater' and cs[0]['who'].startswith('fan') and len(cs) > 1: return C([0.6, 1.6, -3.4], [0, 0.9, 1.0], 0.06, 42)
    if cs[0].get('fly'): return C([mx + 1.6, 4.9, mz + 4.6], [mx, 5.3, mz], 0.1, 40)
    if kind.startswith('insert'): ly = hy - (0.6 if cs[0].get('seat') is not None else 0.45 if cs[0].get('desk') else 0.75); return C([mx + 0.2, ly + 0.15, mz + 1.0], [mx, ly, mz], 0.08, 34)
    if 'close' in kind or 'tighter' in kind or 'reaction' in kind: return C([mx + 0.12, hy - 0.08, mz + 1.9], [mx, hy - 0.12, mz], 0.07, 34)
    if 'low angle' in kind: return C([mx + 0.5, 0.45, mz + 2.8], [mx, hy + 0.1, mz], 0.06, 44)
    if 'reverse' in kind: return C([mx - 1.3, hy, mz + 2.5], [mx + 0.3, hy - 0.25, mz - 0.4], 0.07, 40)
    if 'two-shot' in kind: return C([mx + 0.25, hy - 0.1, mz + 3.7], [mx, hy - 0.35, mz], 0.07, 36)
    if ('wide' in kind or 'slow push' in kind) and set_ in INDOOR: return C([mx + 1.2, hy + 0.1, mz + 3.4], [mx - 0.2, hy - 0.4, mz - 1.0], 0.1 if 'push' in kind else 0.06, 46)
    if 'wide' in kind or 'slow push' in kind: return C([mx + 1.7, hy + 0.2, mz + 5.4], [mx - 0.2, hy - 0.4, mz - 1.2], 0.12 if 'push' in kind else 0.06, 40)
    return C([mx + 0.2, hy - 0.15, mz + 3.1], [mx, hy - 0.4, mz], 0.07, 34)   # medium

INDOOR = {'kitchen', 'hospital', 'lab', 'museum', 'tva', 'comicShop', 'newsSet', 'hallway'}
INS = {'lakeBench': [0.55, 0.55, 0.05], 'theater': [0, 3.6, -7], 'ice': [0, 0.3, 0], 'museum': [0, 1.42, -1.0], 'lab': [3.4, 0.95, -1.6], 'hospital': [1.15, 0.75, -2.05], 'airport': [0.4, 0.05, 0.6],
       'porch': [2.2, 1.0, -1.5], 'tva': [0.2, 0.85, -1.0], 'warForest': [-1.5, 0.9, -1.2], 'battlefield': [0, 1.2, 0], 'newsSet': [1.6, 1.97, -2.6], 'comicShop': [0, 1.4, 0], 'brooklyn': [0, 1.2, 0], 'stage': [0, 1.3, 0]}

out = []; parent = None
for r in rows:
    cont = r['act'].startswith('(cont.)')
    if not cont: parent = r
    o = dict(OV.get(r['id'], {}))
    if cont and r['id'] not in OV and parent['id'] in OV: o = {k: v for k, v in OV[parent['id']].items() if k in ('fx', 'set', 'chars', 'g', 'card', 'prop0', 'prop1', 'pose0', 'st', 'fly') or (k == 'back' and ('wide' in r['cam'] or 'push' in r['cam']))}
    set_ = o.get('set', r['set']); act = r['act'].replace('(cont.) ', ''); kind = r['cam']
    chars = o.get('chars', r['chars'])
    SEED[0] += 1; seed = SEED[0]
    g = o.get('g'); fields = [f"set: '{set_}'"]
    if g and cont and parent['id'] in OV and OV[parent['id']].get('g') and r['id'] not in OV: g = dict(g, settled=True)
    # graphic rows without characters: just the graphic
    cs = cast_layout(set_, chars, act) if chars else []
    if o.get('fly'): [c.update(fly=True) for c in cs]
    if o.get('insertOn') and cs: kind = 'insert'
    if kind.startswith('insert') and cs and not o.get('insertOn') and not any(k in o for k in ('prop0', 'prop1', 'card')) and not kw(act.lower(), 'baby', 'shield', 'phone', 'card', 'comic') and set_ in INS: cs = []
    if kind.startswith('insert') and cs and not o.get('insertOn') and set_ not in INS: kind = 'close-up'
    react = 'reaction' in kind
    if react and not cs and set_ not in ('void', 'timeline'): cs = [dict(who='fan2', x=SPOT.get(set_, (0, 0))[0], z=SPOT.get(set_, (0, 0))[1], seat=SEATH['theater'] if set_ == 'theater' else None)]
    if react and len(cs) > 1: cs = [cs[1]] if not cs[0]['who'].startswith('fan') else [cs[0]]
    if ('tighter' in kind or 'close' in kind) and len(cs) > 1 and not react: cs = [cs[0]]
    if set_ in ('void', 'timeline') and not cs and not g and react: cs = []
    for c in cs:
        if len(cs) == 1 and not c.get('seat') and set_ not in ('newsSet', 'hospital', 'lab', 'theater'): c['x'] = SPOT.get(set_, (0, 0))[0] if c['who'] not in FANS else c['x']
    if set_ == 'void' and cs and g and g.get('kind') == 'qmarks':
        for j, c in enumerate(cs): c['x'] = (-0.9 if j == 0 else 0.9) if len(cs) == 2 else -0.5; c['z'] = 0
    if set_ == 'void' and cs and g and g.get('kind') == 'doors': cs[0]['x'] = 0; cs[0]['z'] = 1.2
    tight = 'close' in kind or 'tighter' in kind or react or kind.startswith('insert')
    reg = 'bust' if tight else 'full'; res = 1.6 if tight else (0.7 if len(cs) > 2 else 0.85)
    dance = kw(act.lower(), 'dancing')
    cards = []
    for i, c in enumerate(cs):
        role = 'react' if react else ('main' if i == 0 else 'other')
        st = state(act, c['who'], i, len(cs), o, role, c.get('seat') is not None or bool(c.get('desk')))
        if set_ == 'theater' and c['who'].startswith('fan') and kind in ('medium',) and o.get('camk') == 'screen': st['back'] = True
        if set_ == 'void' and g and g.get('kind') == 'qmarks': st.update(brow='worried', mouth='flat', look=[0.8 if i == 0 else -0.8, 0])
        if set_ == 'theater' and c['who'].startswith('fan') and 'crying' in act: st.update(brow='sad', mouth='o')
        cards.append(card_js(c, reg, res, st, seed * 10 + i, dance))
    cam = camera(kind, set_, cs, o, rid=r['id'])
    fields.append(f'cam: {cam}')
    if cards: fields.append('cast: [' + ', '.join(cards) + ']')
    fx = o.get('fx')
    if set_ == 'lakeBench' and not cs and not fx: fx = 'benchShield'
    if fx: fields.append(f"fx: '{fx}'")
    if g: fields.append('gfx: ' + J(g))
    if r['label'] and cs:
        c = cs[0]; fields.append('label: ' + J(dict(text=r['label'], world=[round(c['x'], 2), round(head_y(c), 2), round(c['z'], 2)], side='left' if c['x'] > 0.2 else 'right', **{'from': 0.3})))
    elif r['label']: fields.append('gfx2: ' + J(dict(kind='tagOnly', text=r['label'], y=-0.62, at=0.3)))
    out.append(f"  '{r['id']}': {{ {', '.join(fields)} }},")

js = """// engine/ep1/cap_shots.js — GENERATED by episode1/tools/gen_shots.py from episode1/shotlist.md (do not hand-edit; change the generator).
import { poseAt, blinkAt, POSES, CAST, at } from '../puppet.js';
export { REG, U } from '../shots.js';
const life = (t, seed) => ({ blink: blinkAt(t, seed), t });
const tilt = (t, a = 0.06, ph = 0) => Math.sin(t * 1.6 + ph) * a;
const C = (p, l, pct = 0.07, fov = 34) => ({ p, l, p2: p.map((x, i) => x + (l[i] - x) * pct), l2: l, fov });
const card = (spec, key, x, z, reg, res, st, extra = {}) => ({ spec, key, x, z, reg, res, st, ...extra });
export const SHOTS = {
""" + '\n'.join(out) + '\n};\n'
(R / 'engine' / 'ep1').mkdir(exist_ok=True)
(R / 'engine' / 'ep1' / 'cap_shots.js').write_text(js, encoding='utf8')
print(len(out), 'shots')
