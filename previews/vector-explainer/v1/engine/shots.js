// engine/shots.js — the shot list. One entry per narration line (ids match audio/script.json).
// set: which set; cam: [from position, from look-at, to position, to look-at, fov] eased across the shot (slow push / pull);
// cast: puppets with placement, framing region, resolution and a state function of local time t (0..d);
// label: our name tag + arrow, anchored to a puppet part or a world point; fx: per-shot set tweaks.
import { poseAt, blinkAt, POSES, CAST } from './puppet.js';
import { mapXY } from './sets.js';
const BB = CAST.blackbeard, M = CAST.merchant;
const REG = { full: [-470, -1440, 470, 40], bust: [-470, -1440, 470, -420], face: [-400, -1430, 400, -700] };
const life = (t, seed) => ({ blink: blinkAt(t, seed), t });
const C = (p, l, p2, l2, fov = 35) => ({ p, l, p2: p2 || p, l2: l2 || l, fov });
const bb = (x, z, reg, res, st) => ({ spec: BB, x, z, reg, res, st, key: 'bb' + reg });
const OC = mapXY(-76.0, 35.1), NA = mapXY(-77.35, 25.06), CH = mapXY(-79.93, 32.78);

export const SHOTS = {
  s01: { set: 'deckNight', cam: C([1.5, 2.4, 11], [0.4, 1.7, -2], [1.2, 2.2, 8.6], [0.4, 1.6, -2], 38),
    cast: [bb(0.6, -0.6, 'full', 0.45, t => ({ ...life(t, 1), pose: POSES.hips, turn: 0.4, look: [0.9, -0.1], brow: 'neutral', mouth: 'flat', fuse: 1 }))] },
  s02: { set: 'deckNight', cam: C([0.6, 1.45, 3.7], [0.6, 1.3, 0], [0.6, 1.45, 3.0], [0.6, 1.35, 0], 34),
    cast: [bb(0.6, 0, 'full', 0.8, t => ({ ...life(t, 2), pose: poseAt(t, [[0, 'rest'], [0.9, 'hips']]), turn: 0.15, look: [0.2, 0], brow: t > 1.6 ? 'smug' : 'neutral', mouth: t > 1.6 ? 'smile' : 'flat', fuse: 1, tilt: Math.sin(t) * 0.03 }))] },
  s03: { set: 'deckNight', cam: C([0.6, 1.62, 1.95], [0.6, 1.54, 0.0], [0.6, 1.60, 1.6], [0.6, 1.54, 0], 34),
    cast: [bb(0.6, 0, 'face', 1.9, t => ({ ...life(t, 3), turn: -0.1, look: [0, 0.05], brow: 'smug', mouth: 'smile', fuse: 1, tilt: 0.04 }))],
    label: { text: 'blackbeard', at: 'bb', side: 'left', from: 0.4 } },
  s04: { set: 'deckNight', cam: C([1.25, 1.62, 1.45], [0.78, 1.5, 0], [1.15, 1.58, 1.2], [0.75, 1.46, 0], 32),
    cast: [bb(0.6, 0, 'face', 2.2, t => ({ ...life(t, 4), turn: 0.3, look: [-0.6, 0], brow: 'angry', mouth: 'flat', fuse: 1 }))] },
  s05: { set: 'deckDay', cam: C([0, 1.45, 5.2], [0, 1.15, 0], [0, 1.45, 4.4], [0, 1.18, 0], 34),
    cast: [{ spec: M(0), x: -1.4, z: 0.2, reg: 'full', res: 0.6, key: 'm0', st: t => ({ ...life(t, 5), pose: poseAt(t, [[0, 'rest'], [0.5, 'cover']]), brow: 'worried', mouth: 'clench', look: [0.6, 0], turn: 0.2 }) },
      { spec: M(1), x: 0, z: -0.3, reg: 'full', res: 0.6, key: 'm1', st: t => ({ ...life(t, 6), pose: poseAt(t, [[0, 'rest'], [0.3, 'handsUp']]), brow: 'worried', browAmt: 1.3, mouth: 'o', look: [0, -0.2] }) },
      { spec: M(2), x: 1.4, z: 0.1, reg: 'full', res: 0.6, key: 'm2', st: t => ({ ...life(t, 7), pose: poseAt(t, [[0, 'rest'], [0.7, 'hold']]), brow: 'worried', mouth: 'frown', look: [-0.7, 0], turn: -0.2, flip: true }) }] },
  s06: { set: 'deckNight', cam: C([0.6, 1.59, 1.75], [0.6, 1.54, 0.0], [0.6, 1.57, 1.95], [0.6, 1.54, 0.0], 34),
    cast: [bb(0.6, 0, 'face', 1.9, t => ({ ...life(t, 8), turn: 0, look: [0, 0], brow: t > 0.5 ? 'raised' : 'neutral', mouth: 'flat', tilt: t > 0.5 ? -0.07 : 0, fuse: 1 }))] },
  s07: { set: 'map', cam: C([-1.2, 1.3, 2.7], [-1.55, 0, 1.25], [-1.35, 0.9, 2.15], [-1.55, 0, 1.25], 36) },
  s08: { set: 'deckNight', cam: C([1.3, 0.75, 3.9], [0.6, 1.4, 0], [1.15, 0.8, 3.3], [0.6, 1.42, 0], 36),
    cast: [bb(0.6, 0, 'full', 0.8, t => ({ ...life(t, 9), pose: poseAt(t, [[0, 'hips'], [1.3, 'fist']]), turn: -0.2, look: [-0.3, 0], brow: 'angry', browAmt: 1.2, mouth: t > 1.3 ? 'clench' : 'smile', fuse: 1 }))] },
  s09: { set: 'deckDay', cam: C([0.0, 1.49, 1.9], [0.0, 1.44, 0.0], [0.0, 1.47, 1.55], [0.0, 1.44, 0.0], 34),
    cast: [{ spec: M(0), x: 0, z: 0, reg: 'face', res: 1.9, key: 'm0f', st: t => ({ ...life(t, 10), brow: 'worried', browAmt: 1.3, mouth: t > 1.0 ? 'clench' : 'o', look: [Math.sin(t * 3) * 0.6, 0], tilt: Math.sin(t * 7) * 0.015 }) }] },
  s10: { set: 'map', camFn: (k) => { // pull back from Ocracoke, then dive toward Nassau
    const a = Math.min(1, k / 0.62), b = Math.max(0, (k - 0.62) / 0.38);
    const ea = 1 - Math.pow(1 - a, 3), eb = b * b * b;
    const p0 = [OC[0], 0.55, OC[1] + 0.35], p1 = [0, 3.1, 2.9], p2 = [NA[0], 0.25, NA[1] + 0.15];
    const lerp3 = (u, v, k) => u.map((x, i) => x + (v[i] - x) * k);
    const pA = lerp3(p0, p1, ea), lA = lerp3([OC[0], 0, OC[1]], [0, 0, 0.2], ea);
    return { p: lerp3(pA, p2, eb), l: lerp3(lA, [NA[0], 0, NA[1]], eb), fov: 36 }; } },
  s11: { set: 'port', cam: C([-0.6, 2.3, 10.5], [0, 1.6, -3], [-0.4, 2.1, 8.6], [0, 1.5, -3], 38),
    cast: [{ spec: CAST.teach, x: 0.4, z: 0.8, reg: 'full', res: 0.5, key: 'teach', st: t => ({ ...life(t, 11), pose: poseAt(t, [[0, 'rest'], [1.6, 'shrug']]), brow: t > 1.6 ? 'worried' : 'neutral', mouth: 'flat', look: [0, -0.1] }) }],
    label: { text: 'teach? thatch?', at: 'teach', side: 'right', from: 1.7 } },
  s13: { set: 'port', cam: C([0.3, 1.4, 3.4], [0.1, 1.25, 0], [0.3, 1.4, 2.9], [0.1, 1.28, 0], 34),
    cast: [{ spec: CAST.teach, x: 0.1, z: 0, reg: 'full', res: 0.85, key: 'teachM', st: t => ({ ...life(t, 12), pose: POSES.hold, prop: 'scroll', brow: 'smug', mouth: t > 2.0 ? 'grin' : 'smile', look: [0.3, -0.1], tilt: Math.sin(t * 1.5) * 0.04 }) }] },
  s14: { set: 'port', cam: C([0.1, 1.5, 2.5], [0.1, 1.4, 0], [0.1, 1.5, 2.8], [0.1, 1.4, 0], 34),
    cast: [{ spec: CAST.teach, x: 0.1, z: 0, reg: 'full', res: 0.9, key: 'teachM', st: t => ({ ...life(t, 13), pose: poseAt(t, [[0, 'rest'], [0.9, 'shrug']]), brow: 'worried', mouth: t > 0.9 ? 'frown' : 'flat', look: [0, 0.2], tilt: -0.05 }) }] },
  s15: { set: 'port', cam: C([0.1, 1.5, 2.4], [0.1, 1.42, 0], [0.1, 1.5, 2.0], [0.1, 1.45, 0], 34),
    cast: [{ spec: CAST.teach, x: 0.1, z: 0, reg: 'full', res: 1.0, key: 'teachM', st: t => ({ ...life(t, 14), pose: poseAt(t, [[0, 'shrug'], [0.15, 'hips']], 0.2), brow: 'smug', mouth: 'grin', look: [0.4, -0.1], tilt: 0.06 }) }] },
  s16: { set: 'port', cam: C([0, 1.45, 4.3], [0, 1.25, 0], [0, 1.45, 3.7], [0, 1.28, 0], 34),
    cast: [{ spec: CAST.hornigold, x: -0.95, z: 0, reg: 'full', res: 0.7, key: 'horn', st: t => ({ ...life(t, 15), pose: poseAt(t, [[0, 'rest'], [1.2, 'present']]), brow: 'neutral', mouth: 'smile', look: [0.7, 0], turn: 0.25 }) },
      { spec: CAST.teach, x: 0.95, z: 0.1, reg: 'full', res: 0.7, key: 'teachM', st: t => ({ ...life(t, 16), pose: POSES.hips, brow: 'raised', mouth: 'smile', look: [-0.8, 0], turn: -0.25, flip: true }) }],
    label: { text: 'benjamin hornigold', at: 'horn', side: 'left', from: 1.6 } },
  s17: { set: 'sea', cam: C([-10, 5, 26], [6, 3, -8], [-6, 4.6, 24], [8, 3, -9], 38) },
  s18: { set: 'sea', cam: C([10, 3.2, 15], [0, 3.6, 0], [8, 3.0, 12.5], [0, 3.4, 0], 38), label: { text: "queen anne's revenge", world: [-1, 9.5, 0], side: 'left', from: 0.6 } },
  s19: { set: 'sea', cam: C([5.5, 2.4, 9.5], [-0.5, 1.4, 0.5], [4.4, 2.2, 8.0], [-0.8, 1.4, 0.5], 36) },
  s21: { set: 'deckNight', cam: C([0.6, 1.5, 2.8], [0.6, 1.4, 0], [0.6, 1.5, 2.35], [0.6, 1.45, 0], 34),
    cast: [bb(0.6, 0, 'full', 1.05, t => ({ ...life(t, 17), pose: poseAt(t, [[0, 'chin'], [1.6, 'hips']]), brow: t > 1.6 ? 'angry' : 'neutral', mouth: t > 1.6 ? 'smile' : 'flat', look: [0, 0], fuse: Math.min(1, Math.max(0, (t - 1.5) / 0.4)) }))] },
  s22: { set: 'deckDay', cam: C([0, 1.4, 4.6], [0, 1.15, 0], [0, 1.4, 4.0], [0, 1.2, 0], 34),
    cast: [0, 1, 3].map((v, i) => ({ spec: M(v), x: (i - 1) * 1.35, z: i === 1 ? -0.3 : 0.1, reg: 'full', res: 0.6, key: 'm' + v, st: t => ({ ...life(t, 20 + i), pose: poseAt(t, [[0, 'rest'], [0.3 + i * 0.12, 'handsUp']]), brow: 'worried', mouth: 'o', look: [0, -0.3], flip: i === 2 }) })) },
  s23: { set: 'deckNight', cam: C([0.8, 1.5, 3.4], [0.6, 1.38, 0], [0.7, 1.5, 2.9], [0.6, 1.4, 0], 34),
    cast: [bb(0.6, 0, 'full', 0.9, t => ({ ...life(t, 23), pose: POSES.hips, brow: 'smug', mouth: 'smile', look: [0.3, 0], turn: 0.1, fuse: 1, tilt: 0.05 }))],
    label: { text: 'his reputation', at: 'bbHat', side: 'right', from: 0.7 } },
  s24: { set: 'map', camFn: (k) => { const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; const p0 = [0, 3.1, 2.9], p1 = [CH[0], 0.3, CH[1] + 0.2]; return { p: p0.map((x, i) => x + (p1[i] - x) * e), l: [0, 0, 0.2].map((x, i) => x + ([CH[0], 0, CH[1]][i] - x) * e), fov: 36 }; } },
  s25: { set: 'harbor', cam: C([0, 3.2, 11], [0, 1.6, -20], [0, 2.9, 9], [0, 1.6, -20], 40) },
  s26: { set: 'harbor', cam: C([-0.3, 1.45, 3.7], [-0.5, 1.28, 0], [-0.3, 1.45, 3.1], [-0.5, 1.3, 0], 34),
    cast: [{ spec: CAST.official, x: -0.5, z: 0, reg: 'full', res: 0.85, key: 'off', st: t => ({ ...life(t, 26), pose: POSES.hold, prop: 'scroll', brow: 'worried', mouth: t > 1.3 ? 'frown' : 'flat', look: [0, 0.25], tilt: -0.04 }) }] },
  s27: { set: 'harbor', cam: C([-0.5, 1.52, 1.8], [-0.5, 1.47, 0.0], [-0.5, 1.52, 1.55], [-0.5, 1.47, 0.0], 34),
    cast: [{ spec: CAST.official, x: -0.5, z: 0, reg: 'face', res: 1.9, key: 'offF', st: t => ({ ...life(t, 27), brow: 'raised', browAmt: 1.2, mouth: t > 0.7 ? 'o' : 'flat', look: [0.3, 0.1], tilt: t > 0.7 ? 0.06 : 0 }) }] },
  s28: { set: 'harbor', cam: C([0.6, 1.4, 4.9], [0.6, 0.6, 1.6], [0.6, 1.3, 4.3], [0.6, 0.6, 1.6], 34), fx: 'medicine', label: { text: 'medicine', world: [0.6, 1.05, 1.6], side: 'left', from: 0.35 } },
  s29: { set: 'harbor', cam: C([0, 1.45, 5.2], [0, 1.15, 0], [0, 1.45, 4.6], [0, 1.18, 0], 34), fx: 'medicineHeld',
    cast: [{ spec: CAST.official, x: -1.5, z: 0, reg: 'full', res: 0.6, key: 'off', st: t => ({ ...life(t, 29), pose: POSES.present, brow: 'sad', mouth: 'flat', look: [0.7, 0], turn: 0.2 }) },
      { spec: M(1), x: 0.6, z: 0.2, reg: 'full', res: 0.6, key: 'm1', st: t => ({ ...life(t, 30), pose: poseAt(t, [[0, 'rest'], [0.6, 'handsUp']]), brow: 'raised', mouth: 'grin', look: [0, -0.2] }) },
      { spec: M(2), x: 1.8, z: 0, reg: 'full', res: 0.6, key: 'm2', st: t => ({ ...life(t, 31), pose: poseAt(t, [[0, 'rest'], [0.8, 'present']]), brow: 'raised', mouth: 'smile', look: [-0.4, 0], flip: true }) }] },
  s30: { set: 'deckNight', cam: C([0.6, 1.59, 1.95], [0.6, 1.54, 0.0], [0.6, 1.66, 1.7], [0.6, 1.61, 0.0], 34),
    cast: [bb(0.6, 0, 'face', 1.9, t => ({ ...life(t, 32), turn: 0.15, brow: 'smug', mouth: 'grin', look: [0.2, 0], tilt: 0.06, fuse: 1 }))],
    label: { text: 'his reputation', at: 'bbHatClose', side: 'left', from: 0.4 } },
  s31: { set: 'deckNight', fx: 'navy', cam: C([2.3, 1.75, 2.4], [-0.6, 1.3, -12], [2.1, 1.7, 1.8], [-0.6, 1.3, -12], 40),
    cast: [bb(0.7, -2.2, 'full', 0.6, t => ({ ...life(t, 33), pose: POSES.rest, turn: -0.4, look: [-0.9, -0.2], brow: 'neutral', mouth: 'flat', fuse: 1, flip: true }))] },
  s32: { set: 'deckNight', fx: 'navy', cam: C([0.6, 1.57, 2.1], [0.6, 1.53, 0.0], [0.6, 1.56, 1.55], [0.6, 1.53, 0.0], 34),
    cast: [bb(0.6, 0, 'face', 1.9, t => ({ ...life(t, 34), turn: t > 1.0 ? -0.3 : 0, look: t > 1.0 ? [-0.9, 0] : [0, 0], brow: t > 2.2 ? 'angry' : 'worried', mouth: t > 2.2 ? 'clench' : 'flat', fuse: 1 }))] },
};
export { REG };
