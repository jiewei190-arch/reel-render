// Episode 1 · COLD OPEN — worked example of a section shot file (ids = episode1/shotlist.md). Template for every other section:
// same contract as engine/shots.js (set, cam C(from, to, pushPct, fov), cast cards with a per-frame state fn, optional label/fx).
// Pilot shots are reused where the shot list asks for the same picture; new ones use the Episode 1 sets (engine/sets_ep1.js).
import { poseAt, POSES, CAST, at } from '../puppet.js';
import { SHOTS as P, C, card, life, tilt, nedSeated } from '../shots.js';
export { REG, U } from '../shots.js';
const NE = CAST.ned, SP = CAST.spidey;
// 9:16 cut only (player URL has ?vertical): re-aim cameras where the 16:9 framing crops the subject; the 16:9 path is untouched
const VERT = typeof location !== 'undefined' && new URLSearchParams(location.search).has('vertical');
const vx = (s, v) => (VERT ? { ...s, ...v } : s);
const BASE = {
  'coldopen-001': { ...P.s01a, label: { text: 'peter parker', at: 'peter', side: 'left', from: 0.4 } },
  'coldopen-002': { ...P.s04a },
  'coldopen-003': { ...P.s05 },
  'coldopen-004': { set: 'newsSet', cam: C([1.0, 1.5, 2.6], [1.6, 1.95, -2.6], 0.1, 40) },
  'coldopen-005': { ...P.s14b, label: { text: 'ned leeds', at: 'nedSeat', side: 'right', from: 0.4 } },
  'coldopen-006': { ...P.s22 },
  'coldopen-007': { ...P.s07 },
  'coldopen-008': { set: 'peterRoom', cam: C([0.9, 1.45, 1.5], [0.3, 1.38, -1.0], 0.07, 40),
    cast: [card(NE, 'nedB', 0.3, -0.9, 'bust', 1.6, t => ({ ...life(t, 41), pose: poseAt(t, [[0, 'rest'], [0.5, 'present']]), brow: 'raised', mouth: 'grin', look: [-0.5, 0.2], tilt: tilt(t, 0.03) }))] },
  'coldopen-009': { ...P.s12a },
  'coldopen-010': { ...P.s08a },
  'coldopen-011': { set: 'hallway', cam: C([0.0, 1.45, 2.35], [0.0, 1.4, 0], 0.07),
    cast: [card(NE, 'nedB', 0, 0, 'bust', 1.6, t => ({ ...life(t, 42), pose: poseAt(t, [[0, 'rest'], [0.4, 'finger']]), brow: 'raised', mouth: 'smile', look: [0, 0], tilt: tilt(t, 0.03) }))] },
  'coldopen-012': { set: 'nedRoom', cam: C([0.6, 1.44, 2.45], [0.6, 1.4, 0], 0.14),
    cast: [card(NE, 'nedB', 0.6, 0, 'bust', 1.6, t => ({ ...life(t, 43), pose: POSES.rest, brow: at(t, [[0, 'neutral'], [0.8, 'worried']]), mouth: 'flat', look: at(t, [[0, [0, 0]], [0.8, [0.8, 0.1]]]), tilt: -0.04 + tilt(t, 0.02) }))] },
  'coldopen-013': { set: 'void', cam: C([0.1, 1.25, 3.3], [-0.1, 1.05, 0], 0.12, 40),
    cast: [card(NE, 'ned', 0.4, -0.3, 'full', 0.8, t => ({ ...life(t, 45), pose: poseAt(t, [[0, 'rest'], [0.35, 'point']]), brow: 'raised', mouth: at(t, [[0, 'smile'], [1.2, 'grin']]), look: [-0.6, 0], flip: true, lean: 0.03 }))],
    label: { text: 'way back...', world: [-0.75, 1.05, -0.3], side: 'left', from: 0.5 } },
  'coldopen-014': { set: 'peterRoom', cam: C([-1.9, 1.5, 0.6], [-3.1, 0.85, -0.9], 0.08, 38) },
  'coldopen-015': { set: 'peterRoom', cam: C([1.6, 0.9, 3.0], [-0.4, 2.6, -0.6], 0.05, 48),
    cast: [card(SP, 'spideyC', -0.4, -0.6, 'full', 0.7, t => ({ ...life(t, 44), pose: POSES.handsUp, brow: 'neutral' }), { y: 3.38, roll: Math.PI })] },
};

export const SHOTS = { ...BASE,
  'coldopen-004': vx(BASE['coldopen-004'], { cam: C([1.3, 1.6, 4.2], [1.4, 1.55, -2.6], 0.08, 40) }),
  'coldopen-011': vx(BASE['coldopen-011'], { cam: C([0.0, 1.5, 3.0], [0.0, 1.38, 0], 0.07) }),
  'coldopen-012': vx(BASE['coldopen-012'], { cam: C([0.6, 1.5, 3.0], [0.6, 1.38, 0], 0.12) }),
  'coldopen-013': vx(BASE['coldopen-013'], { cam: C([0.1, 1.3, 4.0], [-0.1, 1.3, 0], 0.05, 40), label: { ...BASE['coldopen-013'].label, world: [-0.5, 2.25, -0.3], size: 90 } }),
  'coldopen-014': vx(BASE['coldopen-014'], { cam: C([-1.9, 1.55, 1.3], [-3.7, 0.85, -0.9], 0.06, 40) }),
};
