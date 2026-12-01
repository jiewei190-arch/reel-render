// engine/shots.js — STYLE CHECK shots for "Does Ned Secretly Remember...?" (our own designs; reference-style craft)
import { poseAt, blinkAt, POSES, CAST, at } from './puppet.js';
export const U = 1.75 / 900;
export const REG = { full: [-480, -1290, 480, 40], bust: [-480, -1290, 480, -230], face: [-380, -1260, 380, -470] };
const life = (t, seed) => ({ blink: blinkAt(t, seed), t });
const tiltOf = (t, a = 0.07, ph = 0) => Math.sin(t * 1.6 + ph) * a;
const C = (p, l, pct = 0.08, fov = 34) => ({ p, l, p2: p.map((x, i) => x + (l[i] - x) * pct), l2: l, fov });
const card = (spec, key, x, z, reg, res, st, extra = {}) => ({ spec, key, x, z, reg, res, st, ...extra });
const PE = CAST.peter, NE = CAST.ned;
export const SHOTS = {
  close: { set: 'rooftop', cam: C([0.25, 1.4, 2.05], [0.1, 1.5, 0], 0.05),
    cast: [card(PE, 'peterB', 0.1, 0, 'bust', 1.7, t => ({ ...life(t + 3, 1), pose: POSES.ok, brow: 'raised', mouth: 'smile', look: [0.45, -0.05], tilt: 0.07, turn: 0.12 }))],
    label: { text: 'peter parker', at: 'peter', side: 'left', from: 0 } },
  two: { set: 'nedRoom', cam: C([0.3, 1.32, 3.6], [0.3, 1.15, 0], 0.05),
    cast: [card(PE, 'peterF', -0.55, 0.3, 'full', 0.9, t => ({ ...life(t + 5, 2), pose: POSES.palms, brow: 'worried', mouth: 'frown', look: [0.7, 0], turn: 0.2, tilt: -0.06 })),
      card(NE, 'nedF', 1.05, 0.2, 'full', 0.9, t => ({ ...life(t + 1, 3), pose: POSES.recoil, brow: 'shock', browAmt: 1.2, mouth: 'o', look: [-0.8, 0], turn: -0.25, flip: true, lean: -0.05 }))] },
  wide: { set: 'rooftop', cam: C([4.0, 1.9, 8.5], [-1, 4.2, -40], 0.03, 42),
    cast: [card(PE, 'peterBk', 0.6, -3.6, 'full', 0.5, t => ({ ...life(t, 4), back: true, pose: POSES.rest })), card(NE, 'nedW', -0.6, -3.2, 'full', 0.5, t => ({ ...life(t, 5), back: true, pose: POSES.hold }))] },
  room: { set: 'nedRoom', cam: C([2.6, 2.0, 4.4], [-0.8, 1.2, -1.6], 0.04, 44),
    cast: [card(NE, 'nedR', -1.0, -0.6, 'full', 0.6, t => ({ ...life(t, 6), pose: POSES.point, brow: 'smug', mouth: 'grin', look: [-0.6, -0.2], turn: -0.2, tilt: 0.05 }))] },
  // motion test: close-up with breathing, blinks, a brow change, a gesture change and a slow push-in (2–4 %/s), dust in the air
  motion: { set: 'rooftop', cam: C([0.25, 1.4, 2.25], [0.1, 1.5, 0], 0.18),
    cast: [card(PE, 'peterB', 0.1, 0, 'bust', 1.7, t => ({ ...life(t, 7), pose: poseAt(t, [[0, 'rest'], [2.6, 'finger'], [4.6, 'ok']]), brow: at(t, [[0, 'neutral'], [1.6, 'raised'], [4.6, 'smug']]), mouth: at(t, [[0, 'flat'], [1.6, 'o'], [3.0, 'smile']]), look: at(t, [[0, [0.3, 0]], [2.6, [0.6, -0.4]], [4.6, [0.1, 0]]]), tilt: tiltOf(t, 0.06), turn: 0.12 }))],
    label: { text: 'peter parker', at: 'peter', side: 'left', from: 5.2 } },
};
