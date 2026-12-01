// engine/shots.js (v2) — 35 shots at 2.0–2.5 s (long lines split). Every shot: a pose + a gesture change, head tilt,
// eye direction, brow change on the emotional word; slow push-ins of 2–4 %/s (STYLE BIBLE), some OTS and low angles.
import { poseAt, blinkAt, POSES, CAST, at } from './puppet.js';
import { mapXY } from './sets.js';
const BB = CAST.blackbeard, M = CAST.merchant;
export const U = 1.75 / 900;                                   // puppet units → metres (crown of a standard adult = 1.75 m)
export const REG = { full: [-480, -1290, 480, 40], bust: [-480, -1290, 480, -230], face: [-380, -1260, 380, -470] };
const life = (t, seed) => ({ blink: blinkAt(t, seed), t });
const tiltOf = (t, a = 0.07, ph = 0) => Math.sin(t * 1.6 + ph) * a;     // ±4° head tilt drift
// camera: push-in of `pct` over the shot toward the look-at point
const C = (p, l, pct = 0.08, fov = 34) => ({ p, l, p2: p.map((x, i) => x + (l[i] - x) * pct), l2: l, fov });
const card = (spec, key, x, z, reg, res, st, extra = {}) => ({ spec, key, x, z, reg, res, st, ...extra });
const bb = (x, z, reg, res, st) => card(BB, 'bb', x, z, reg, res, st);
const OC = mapXY(-76.0, 35.1), NA = mapXY(-77.35, 25.06), CH = mapXY(-79.93, 32.78);
const lerp3 = (u, v, k) => u.map((x, i) => x + (v[i] - x) * k);

export const SHOTS = {
  s01: { set: 'deckNight', cam: C([3.2, 2.1, 8.6], [0.4, 1.5, -1.5], 0.09, 38),
    cast: [bb(0.6, -0.6, 'full', 0.5, t => ({ ...life(t, 1), pose: poseAt(t, [[0, 'rest'], [1.4, 'hips']]), turn: 0.3, look: at(t, [[0, [0.9, -0.1]], [1.6, [0.2, 0]]]), brow: 'neutral', mouth: 'flat', fuse: 1, tilt: tiltOf(t) }))] },
  s02: { set: 'deckNight', cam: C([0.9, 1.55, 3.5], [0.6, 1.45, 0], 0.08),
    cast: [bb(0.6, 0, 'full', 0.9, t => ({ ...life(t, 2), pose: poseAt(t, [[0, 'hips'], [1.25, 'finger']]), turn: 0.1, look: at(t, [[0, [0.3, 0]], [1.2, [0, 0]]]), brow: at(t, [[0, 'smug'], [1.3, 'angry']]), mouth: at(t, [[0, 'smile'], [1.3, 'flat']]), fuse: 1, tilt: tiltOf(t) + (t > 1.3 ? -0.05 : 0) }))] },
  s03: { set: 'deckNight', cam: C([0.55, 1.62, 2.4], [0.6, 1.6, 0], 0.07),
    cast: [bb(0.6, 0, 'bust', 1.6, t => ({ ...life(t, 3), pose: poseAt(t, [[0, 'rest'], [0.35, 'chin']]), turn: -0.1, look: [-0.2, 0], brow: at(t, [[0, 'neutral'], [0.9, 'smug']]), mouth: at(t, [[0, 'flat'], [0.9, 'smile']]), fuse: 1, tilt: 0.05 + tiltOf(t, 0.04) }))],
    label: { text: 'blackbeard', at: 'bb', side: 'left', from: 0.9 } },
  s04: { set: 'deckNight', cam: C([1.3, 1.82, 1.55], [0.7, 1.7, 0], 0.07, 32),
    cast: [bb(0.6, 0, 'face', 2.1, t => ({ ...life(t, 4), turn: 0.3, look: at(t, [[0, [-0.6, -0.6]], [1.6, [-0.2, 0]]]), brow: at(t, [[0, 'raised'], [1.6, 'angry']]), mouth: at(t, [[0, 'o'], [1.6, 'flat']]), fuse: 1, tilt: tiltOf(t, 0.05) }))] },
  s05: { set: 'deckDay', cam: C([-2.6, 1.85, 4.8], [0.6, 1.2, -1.9], 0.07, 36),
    cast: [bb(-1.5, 1.0, 'full', 0.7, t => ({ ...life(t, 5), back: true, pose: POSES.hips, fuse: 1 })),
      card(M(0), 'm0', -0.2, -1.8, 'full', 0.6, t => ({ ...life(t, 6), pose: poseAt(t, [[0, 'rest'], [0.3, 'recoil']]), brow: 'shock', mouth: 'o', look: [-0.6, -0.2], lean: -0.04 })),
      card(M(1), 'm1', 1.0, -2.2, 'full', 0.6, t => ({ ...life(t, 7), pose: poseAt(t, [[0, 'rest'], [0.5, 'handsUp']]), brow: 'worried', browAmt: 1.3, mouth: 'clench', look: [-0.7, -0.2] })),
      card(M(2), 'm2', 2.1, -1.7, 'full', 0.6, t => ({ ...life(t, 8), pose: poseAt(t, [[0, 'rest'], [0.4, 'cover']]), brow: 'worried', mouth: 'frown', look: [-0.8, 0], flip: true }))] },
  s06: { set: 'deckNight', cam: C([0.6, 1.62, 2.35], [0.6, 1.6, 0], 0.06),
    cast: [bb(0.6, 0, 'bust', 1.6, t => ({ ...life(t, 9), pose: poseAt(t, [[0, 'rest'], [0.25, 'finger']]), turn: 0, look: [0, 0], brow: at(t, [[0, 'neutral'], [0.3, 'raised']]), mouth: 'flat', tilt: -0.08 + tiltOf(t, 0.02), fuse: 1 }))] },
  s07a: { set: 'map', cam: C([-1.25, 1.25, 2.6], [-1.55, 0, 1.25], 0.12, 36) },
  s07b: { set: 'deckNight', cam: C([0.7, 1.52, 3.5], [0.6, 1.42, 0], 0.07),
    cast: [bb(0.6, 0, 'full', 0.95, t => ({ ...life(t, 10), pose: poseAt(t, [[0, 'rest'], [0.3, 'palms']]), turn: 0.05, look: [0.3, -0.4], brow: 'raised', mouth: at(t, [[0, 'flat'], [0.6, 'smile']]), tilt: 0.08 + tiltOf(t, 0.03), fuse: 1 }))] },
  s08: { set: 'deckNight', cam: C([1.35, 0.75, 3.9], [0.6, 1.55, 0], 0.08, 38),
    cast: [bb(0.6, 0, 'full', 0.95, t => ({ ...life(t, 11), pose: poseAt(t, [[0, 'hips'], [1.1, 'fist']]), turn: -0.2, look: [-0.3, 0.2], brow: 'angry', browAmt: 1.2, mouth: at(t, [[0, 'smile'], [1.1, 'clench']]), fuse: 1, tilt: tiltOf(t, 0.03), lean: t > 1.1 ? -0.04 : 0 }))] },
  s09: { set: 'deckDay', cam: C([0, 1.4, 1.65], [0, 1.38, 0], 0.07),
    cast: [card(M(0), 'm0b', 0, 0, 'bust', 1.6, t => ({ ...life(t, 12), pose: poseAt(t, [[0, 'rest'], [0.35, 'headHold']]), brow: 'shock', browAmt: 1.2, mouth: at(t, [[0, 'o'], [1.2, 'clench']]), look: [Math.sin(t * 4) * 0.7, 0], tilt: tiltOf(t, 0.05) }))] },
  s10: { set: 'map', camFn: (k) => { const a = Math.min(1, k / 0.6), b = Math.max(0, (k - 0.6) / 0.4); const ea = 1 - Math.pow(1 - a, 3), eb = b * b * b;
    const pA = lerp3([OC[0], 0.5, OC[1] + 0.35], [0, 3.1, 2.9], ea), lA = lerp3([OC[0], 0, OC[1]], [0, 0, 0.2], ea); return { p: lerp3(pA, [NA[0], 0.22, NA[1] + 0.14], eb), l: lerp3(lA, [NA[0], 0, NA[1]], eb), fov: 36 }; } },
  s11a: { set: 'sea', fx: 'establish', cam: C([-14, 9, 40], [10, 4, -40], 0.06, 40) },
  s11b: { set: 'port', cam: C([-0.5, 2.1, 9.0], [0, 1.5, -3], 0.07, 38),
    cast: [card(CAST.teach, 'teach', 0.4, 0.8, 'full', 0.5, t => ({ ...life(t, 13), pose: poseAt(t, [[0, 'rest'], [0.6, 'palms']]), brow: at(t, [[0, 'neutral'], [0.6, 'worried']]), mouth: 'flat', look: [0, -0.2], tilt: tiltOf(t) }))],
    label: { text: 'teach? thatch?', at: 'teach', side: 'right', from: 0.7 } },
  s13a: { set: 'port', cam: C([0.35, 1.35, 2.7], [0.1, 1.2, 0], 0.08),
    cast: [card(CAST.teach, 'teachM', 0.1, 0, 'full', 0.9, t => ({ ...life(t, 14), pose: POSES.hold, prop: 'scroll', brow: 'smug', mouth: at(t, [[0, 'smile'], [0.9, 'grin']]), look: [0.3, -0.1], tilt: tiltOf(t, 0.05) }))] },
  s13b: { set: 'port', cam: C([0.15, 1.45, 2.05], [0.1, 1.42, 0], 0.06),
    cast: [card(CAST.teach, 'teachB', 0.1, 0, 'bust', 1.5, t => ({ ...life(t, 15), pose: poseAt(t, [[0, 'rest'], [0.3, 'ok']]), brow: 'smug', mouth: 'smile', look: [0.5, 0], tilt: 0.07 + tiltOf(t, 0.03) }))] },
  s14: { set: 'port', cam: C([0.1, 1.4, 2.5], [0.1, 1.28, 0], 0.07),
    cast: [card(CAST.teach, 'teachM', 0.1, 0, 'full', 0.95, t => ({ ...life(t, 16), pose: poseAt(t, [[0, 'rest'], [0.9, 'palms']]), brow: at(t, [[0, 'neutral'], [0.9, 'worried']]), mouth: at(t, [[0, 'flat'], [0.9, 'frown']]), look: [0, 0.3], tilt: -0.06 + tiltOf(t, 0.03) }))] },
  s15: { set: 'port', cam: C([0.1, 1.45, 2.1], [0.1, 1.42, 0], 0.07),
    cast: [card(CAST.teach, 'teachB', 0.1, 0, 'bust', 1.5, t => ({ ...life(t, 17), pose: poseAt(t, [[0, 'palms'], [0.15, 'finger']]), brow: 'smug', mouth: 'grin', look: [0.4, -0.1], tilt: 0.08 }))] },
  s16a: { set: 'port', cam: C([0, 1.4, 4.0], [0, 1.25, 0], 0.07),
    cast: [card(CAST.hornigold, 'horn', -0.95, 0, 'full', 0.75, t => ({ ...life(t, 18), pose: poseAt(t, [[0, 'rest'], [0.5, 'present']]), brow: 'neutral', mouth: 'smile', look: [0.7, 0], turn: 0.25, tilt: tiltOf(t) })),
      card(CAST.teach, 'teachM', 0.95, 0.1, 'full', 0.75, t => ({ ...life(t, 19), pose: POSES.hips, brow: 'raised', mouth: 'smile', look: [-0.8, 0], turn: -0.25, flip: true, tilt: tiltOf(t, 0.05, 2) }))],
    label: { text: 'benjamin hornigold', at: 'horn', side: 'left', from: 0.6 } },
  s16b: { set: 'port', cam: C([2.5, 1.65, 3.6], [-0.9, 1.35, 0], 0.07, 36),
    cast: [card(CAST.hornigold, 'horn', -0.9, 0, 'full', 0.8, t => ({ ...life(t, 20), pose: poseAt(t, [[0, 'present'], [0.6, 'point']]), brow: at(t, [[0, 'neutral'], [0.6, 'smug']]), mouth: 'grin', look: [0.8, 0], turn: 0.3, tilt: tiltOf(t) })),
      card(CAST.teach, 'teachBk', 1.3, 0.7, 'full', 0.7, t => ({ ...life(t, 21), back: true, pose: POSES.hips }))] },
  s17: { set: 'sea', cam: C([-10, 5, 26], [6, 3, -8], 0.07, 38) },
  s18: { set: 'sea', cam: C([9.5, 2.4, 14], [0, 4.0, 0], 0.07, 40), label: { text: "queen anne's revenge", world: [-1, 9.5, 0], side: 'left', from: 0.5 } },
  s19: { set: 'sea', cam: C([5.5, 2.4, 9.5], [-0.5, 1.4, 0.5], 0.09, 36) },
  s21: { set: 'deckNight', cam: C([0.6, 1.55, 3.3], [0.6, 1.47, 0], 0.08),
    cast: [bb(0.6, 0, 'full', 1.05, t => ({ ...life(t, 22), pose: poseAt(t, [[0, 'chin'], [1.6, 'hips']]), brow: at(t, [[0, 'neutral'], [1.6, 'angry']]), mouth: at(t, [[0, 'flat'], [1.7, 'grin']]), look: at(t, [[0, [0.5, -0.5]], [1.6, [0, 0]]]), fuse: Math.min(1, Math.max(0, (t - 1.5) / 0.35)), tilt: tiltOf(t, 0.05) }))] },
  s22: { set: 'deckDay', cam: C([0, 1.35, 4.3], [0, 1.15, 0], 0.08),
    cast: [0, 1, 3].map((v, i) => card(M(v), 'm' + v, (i - 1) * 1.3, i === 1 ? -0.3 : 0.1, 'full', 0.6, t => ({ ...life(t, 23 + i), pose: poseAt(t, [[0, 'rest'], [0.25 + i * 0.14, 'handsUp']]), brow: 'worried', browAmt: 1.2, mouth: at(t, [[0, 'flat'], [0.3 + i * 0.14, 'o']]), look: [0, -0.3], flip: i === 2, lean: -0.03 }))) },
  s23: { set: 'deckNight', cam: C([0.9, 1.55, 3.4], [0.6, 1.47, 0], 0.07),
    cast: [bb(0.6, 0, 'full', 0.95, t => ({ ...life(t, 26), pose: poseAt(t, [[0, 'hips'], [1.0, 'ok']]), brow: 'smug', mouth: 'smile', look: [0.3, 0], turn: 0.1, fuse: 1, tilt: 0.06 + tiltOf(t, 0.03) }))],
    label: { text: 'his reputation', at: 'bbHat', side: 'right', from: 0.6 } },
  s24: { set: 'map', camFn: (k) => { const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; return { p: lerp3([0, 3.1, 2.9], [CH[0], 0.28, CH[1] + 0.2], e), l: lerp3([0, 0, 0.2], [CH[0], 0, CH[1]], e), fov: 36 }; } },
  s25: { set: 'harbor', cam: C([0, 2.9, 10], [0, 1.6, -20], 0.06, 40) },
  s26: { set: 'harbor', cam: C([-0.3, 1.42, 2.8], [-0.5, 1.3, 0], 0.08),
    cast: [card(CAST.official, 'off', -0.5, 0, 'full', 0.9, t => ({ ...life(t, 27), pose: POSES.hold, prop: 'scroll', brow: at(t, [[0, 'neutral'], [1.2, 'worried']]), mouth: at(t, [[0, 'flat'], [1.2, 'frown']]), look: [0, 0.3], tilt: -0.04 + tiltOf(t, 0.03) }))] },
  s27: { set: 'harbor', cam: C([-0.5, 1.42, 1.6], [-0.5, 1.38, 0], 0.06),
    cast: [card(CAST.official, 'offB', -0.5, 0, 'bust', 1.6, t => ({ ...life(t, 28), pose: poseAt(t, [[0, 'rest'], [0.2, 'recoil']]), brow: 'shock', browAmt: 1.2, mouth: 'o', look: [0.3, 0], lean: -0.05, tilt: 0.06 }))] },
  s28: { set: 'harbor', cam: C([0.6, 1.35, 4.6], [0.6, 0.6, 1.6], 0.08), fx: 'medicine', label: { text: 'medicine', world: [0.6, 1.05, 1.6], side: 'left', from: 0.3 } },
  s29: { set: 'harbor', cam: C([0, 1.4, 4.6], [0, 1.15, 0], 0.07), fx: 'medicineHeld',
    cast: [card(CAST.official, 'off', -1.5, 0, 'full', 0.6, t => ({ ...life(t, 29), pose: poseAt(t, [[0, 'rest'], [0.3, 'present']]), brow: 'sad', mouth: 'flat', look: [0.7, 0], turn: 0.2 })),
      card(M(1), 'm1', 0.6, 0.2, 'full', 0.6, t => ({ ...life(t, 30), pose: poseAt(t, [[0, 'rest'], [0.6, 'handsUp']]), brow: 'raised', mouth: 'grin', look: [0, -0.2] })),
      card(M(2), 'm2', 1.8, 0, 'full', 0.6, t => ({ ...life(t, 31), pose: poseAt(t, [[0, 'rest'], [0.8, 'wave']]), brow: 'raised', mouth: 'smile', look: [-0.4, 0], flip: true }))] },
  s30: { set: 'deckNight', cam: C([0.6, 1.62, 2.35], [0.6, 1.6, 0], 0.07),
    cast: [bb(0.6, 0, 'bust', 1.6, t => ({ ...life(t, 32), pose: poseAt(t, [[0, 'rest'], [0.4, 'ok']]), turn: 0.15, brow: 'smug', mouth: 'grin', look: [0.2, 0], tilt: 0.06 + tiltOf(t, 0.03), fuse: 1 }))],
    label: { text: 'his reputation', at: 'bbHatClose', side: 'left', from: 0.45 } },
  s31: { set: 'deckNight', fx: 'navy', cam: C([1.9, 1.95, 2.8], [-0.6, 1.4, -14], 0.05, 38),
    cast: [bb(0.9, 0.3, 'full', 0.85, t => ({ ...life(t, 33), back: true, pose: POSES.rest, fuse: 1 }))] },
  s32a: { set: 'deckNight', fx: 'navy', cam: C([0.6, 1.62, 2.3], [0.6, 1.6, 0], 0.07),
    cast: [bb(0.6, 0, 'bust', 1.6, t => ({ ...life(t, 34), pose: POSES.rest, turn: -0.3, look: [-0.9, 0], brow: 'worried', mouth: 'flat', fuse: 1, tilt: -0.04 }))] },
  s32b: { set: 'deckNight', fx: 'navy', cam: C([0.6, 1.7, 1.75], [0.6, 1.68, 0], 0.08, 32),
    cast: [bb(0.6, 0, 'face', 2.1, t => ({ ...life(t, 35), turn: -0.1, look: [-0.3, 0], brow: at(t, [[0, 'worried'], [0.5, 'angry']]), mouth: at(t, [[0, 'flat'], [0.5, 'clench']]), fuse: 1, tilt: tiltOf(t, 0.02) }))] },
};
