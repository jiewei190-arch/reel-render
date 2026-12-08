// proof.js — 30 s SILENT VISUAL PROOF (720 frames @ 24 fps). Original shot arrangement; every value is a function of frame f.
// Shot timings here are NEW proposals, not source timings.
import { FPS, kf, blink, breath, clamp, inv, ease, hash, resetUid, fmt } from './core.js';
import { doom, human, CAST, villager, EXPRESSIONS, expr, blendExpr, POSES, blendPose, VISEMES } from './rig.js';
import { cosmos, village, tent, throneHall, throne, lab, balcony } from './sets.js';
import { compose, place, shadow, shake, nameLabel, proofBadge } from './stage.js';
import { greenMagic, globe, flash, glow } from './fx.js';

export const TOTAL = 720;
export const SHOTS = [
  { id: 'P1', from: 0, to: 96, label: '01 cosmic wide', set: 'cosmos' },
  { id: 'P2', from: 96, to: 216, label: '02 village / back view', set: 'village' },
  { id: 'P3', from: 216, to: 312, label: '03 face close-up', set: 'tent' },
  { id: 'P4', from: 312, to: 432, label: '04 throne medium', set: 'throne_hall' },
  { id: 'P5', from: 432, to: 600, label: '05 lab / portal', set: 'origin_lab' },
  { id: 'P6', from: 600, to: 720, label: '06 two-character reaction', set: 'balcony' },
];
// expression track helper: keys [[f, 'name' | obj], ...] blended over `blend` frames before each key
function exprTrack(f, keys, blendF = 5) {
  let cur = keys[0][1]; for (let i = 1; i < keys.length; i++) { const [k, v] = keys[i]; if (f >= k) cur = v; else if (f > k - blendF) return blendExpr(cur, v, ease.io((f - (k - blendF)) / blendF)); }
  return typeof cur === 'string' ? EXPRESSIONS[cur] : cur;
}
// pose track: [[f, poseName|pose], ...]; anticipation is built in by the keys themselves
function poseTrack(f, keys) {
  let a = keys[0]; for (let i = 1; i < keys.length; i++) { const k = keys[i]; if (f < k[0]) { const t = (f - a[0]) / (k[0] - a[0]); return blendPose(a[1], k[1], ease[k[2] || 'io'](clamp(t))); } a = k; }
  return blendPose(a[1], a[1], 0);
}
// deterministic "talking" mouth (silent proof: chatter only, no real audio)
const chatter = (f, seed, on = true) => { if (!on) return 'closed'; const seq = ['AI', 'E', 'O', 'MBP', 'AI', 'L', 'E', 'U', 'rest', 'FV']; return VISEMES[seq[Math.floor(hash(Math.floor(f / 3) * 7 + seed) * seq.length)]]; };

// ------------------------------------------------------------------ P1 cosmic wide
function P1(f) {
  const t = f; const cam = { x: kf(t, [[0, -40], [96, 30]]), y: kf(t, [[0, 10], [96, -10]]), z: kf(t, [[0, 1.0], [96, 1.07]]) };
  const set = cosmos(f, { rockX: 520, rockY: 860 });
  const arms = poseTrack(t, [[0, 'idle'], [26, [{ a: 6, b: -4, hand: 'open' }, { a: 4, b: -10, hand: 'fist' }]], [30, [{ a: 6, b: -4, hand: 'open' }, { a: 2, b: -14, hand: 'fist' }]], [42, [{ a: 8, b: -6, hand: 'open' }, { a: 128, b: 24, w: 0, hand: 'palm' }], 'back'], [96, [{ a: 8, b: -6, hand: 'open' }, { a: 124, b: 26, hand: 'palm' }]]]);
  const face = exprTrack(t, [[0, 'neutral'], [32, expr('angry', { browA: 14 })], [70, expr('half_lidded_dry', { browRY: 0 })]]);
  const d = doom({ arms, face, blink: blink(f, 3), look: [kf(t, [[0, 0.2], [20, 0.9]]), -0.5], turn: 0.45, breath: breath(f, 1), cloakSway: Math.sin(f * 0.08) * 6, tilt: -4 });
  const S = 0.92, X = 520, Y = 860 - 22; const hand = d.anchors.handR; const p = kf(t, [[30, 0], [44, 1, 'back'], [96, 1.15]]);
  const actors = shadow(X, Y, 70) + place(d.svg, X, Y, S) + greenMagic(X + hand[0] * S, Y + hand[1] * S - 14, f, p * 0.9, 1);
  return { set, cam, actors };
}
// ------------------------------------------------------------------ P2 village, back view, crowd reacts
function P2(f) {
  const t = f - 96; const cam = { x: kf(t, [[0, 0], [120, 20]]), y: kf(t, [[0, 0], [120, -10]]), z: kf(t, [[0, 1.0], [120, 1.05]]) };
  const set = village(f, { base: 760 });
  const crowd = [{ i: 1, x: 470, react: 44, kind: 'shock' }, { i: 2, x: 640, react: 48, kind: 'sad', child: true }, { i: 0, x: 1230, react: 40, kind: 'shock' }, { i: 3, x: 1400, react: 52, kind: 'bow' }, { i: 5, x: 1560, react: 46, kind: 'angry' }, { i: 6, x: 300, react: 56, kind: 'bow' }];
  let back = '';
  for (const c of crowd) { const sp = villager(c.i); const r = t - c.react; const on = r > 0;
    const face = on ? (c.kind === 'bow' ? expr('eyes_closed', { mouth: 'closed' }) : c.kind === 'angry' ? expr('teeth_grit') : c.kind === 'sad' ? expr('sad', { mouth: 'small_o' }) : expr('shock')) : expr('neutral');
    const lk = [(960 - c.x) / 900, -0.55];
    const arms = c.kind === 'shock' && on ? blendPose('idle', 'hands_up_shock', ease.back(clamp(r / 8))) : c.kind === 'bow' && on ? blendPose('idle', 'hand_to_chest', ease.io(clamp(r / 10))) : c.kind === 'angry' && on ? blendPose('idle', 'folded_arms', ease.io(clamp(r / 10))) : POSES.idle;
    const bowY = c.kind === 'bow' && on ? 8 * ease.io(clamp(r / 10)) : 0; const jump = c.kind === 'shock' ? -10 * Math.sin(Math.PI * clamp(r / 8)) : 0;
    const v = human(sp, { face, arms, look: lk, blink: blink(f, 10 + c.i), breath: breath(f, c.i), headY: bowY, tilt: c.kind === 'bow' && on ? 6 : 0, turn: clamp((960 - c.x) / 1400, -0.4, 0.4), armsBehindHead: c.kind === 'bow' });
    back += shadow(c.x, 800, 52) + place(v.svg, c.x, 800 + jump, 0.82);
    if (c.child) { const ch = { ...villager(4), H: 170, headW: 96, headH: 94, legL: 34, torsoL: 44, torsoW: 46, hipW: 42, legW: 13, armU: 28, armF: 26, handR: 8, armW: 10 }; const hide = on ? ease.io(clamp(r / 12)) : 0;
      back = shadow(c.x + 70 - hide * 30, 802, 34) + place(human(ch, { face: on ? expr('shock', { mouth: 'small_o' }) : expr('neutral'), look: [0.6, -0.4], blink: blink(f, 40), breath: breath(f, 7), arms: on ? POSES.hand_to_chest : POSES.idle }).svg, c.x + 70 - hide * 30, 802, 0.82) + back; }
  }
  // Doom back view: one restrained hand raise
  const raise = kf(t, [[24, 0], [28, -0.08], [40, 1, 'back'], [120, 1]]);
  const backArm = { a: 14 + 96 * raise, b: 10 + 34 * raise, w: 10, hand: 'palm' };
  const d = doom({ back: true, backArm, breath: breath(f, 2), cloakSway: Math.sin(f * 0.07) * 5 + raise * 4, tilt: kf(t, [[0, 0], [60, -3], [120, 2]]) });
  const actors = shadow(960, 1035, 120, 0.25) + place(d.svg, 960, 1035, 1.42);
  return { set, cam, actorsBack: back, actors };
}
// ------------------------------------------------------------------ P3 face close-up (young Victor, tent)
function P3(f) {
  const t = f - 216; const cam = { x: kf(t, [[0, 30], [96, 0]]), y: 0, z: kf(t, [[0, 1.03], [96, 1.0]]) };
  const set = tent(f, { openX: 360, rugX: 640, shelfX: 1500, lampX: 1250, fgX: 1820 });
  const face = exprTrack(t, [[0, 'neutral'], [20, 'half_lidded_dry'], [50, 'shock'], [74, expr('teeth_grit', { mouth: 'grin', lower: 0.3 })]], 4);
  const look = kf(t, [[0, [-0.9, 0.1]], [14, [-0.9, 0.1]], [18, [0.1, 0]], [46, [0.1, 0]], [50, [0.55, 0.35]], [70, [0.55, 0.35]], [74, [0, 0]]], 'io');
  const arms = poseTrack(t, [[0, 'idle'], [22, 'hand_to_chin'], [44, 'hand_to_chin'], [48, [{ a: 12, b: -122, hand: 'fist' }, { a: 0, b: -150, hand: 'fist' }]], [56, [{ a: 10, b: -40, hand: 'open' }, { a: 40, b: 72, w: -20, hand: 'palm' }], 'back'], [96, [{ a: 10, b: -40, hand: 'open' }, { a: 42, b: 76, w: -20, hand: 'palm' }]]]);
  const v = human(CAST.victor, { face, look, arms, blink: t > 46 && t < 60 ? 0 : blink(f, 21, -10), breath: breath(f, 5), tilt: kf(t, [[0, 2], [20, -4], [50, 3], [74, -2]]), headY: kf(t, [[48, 0], [52, -6], [58, 0]]), turn: kf(t, [[0, -0.3], [18, 0], [96, 0.05]]) });
  const X = 1090, Y = 1530, S = 5.6; const h = v.anchors.handR; const p = kf(t, [[50, 0], [60, 1, 'back'], [96, 1.1]]);
  const actors = place(v.svg, X, Y, S) + greenMagic(X + h[0] * S, Y + h[1] * S - 30, f, p * 1.25, 4);
  const overlay = nameLabel('victor', 560, 240, 760, 330, kf(t, [[4, 0], [12, 1], [86, 1], [94, 0]]));
  return { set, cam, actors, overlay };
}
// ------------------------------------------------------------------ P4 throne, seated, globe in hand
function P4(f) {
  const t = f - 312; const cam = { x: kf(t, [[0, 20], [120, -10]]), y: kf(t, [[0, 170], [120, 175]]), z: kf(t, [[0, 2.05], [120, 2.2]]) };
  const set = throneHall(f, { base: 800 }); const th = throne(960, 800, f);
  const arms = poseTrack(t, [[0, [{ a: 75, b: -30, w: 20, hand: 'open' }, { a: 28, b: 64, hand: 'hold' }]], [56, [{ a: 75, b: -30, w: 20, hand: 'open' }, { a: 28, b: 64, hand: 'hold' }]], [60, [{ a: 75, b: -30, w: 20, hand: 'open' }, { a: 24, b: 60, hand: 'hold' }]], [74, [{ a: 75, b: -30, w: 20, hand: 'fist' }, { a: 52, b: 82, hand: 'hold' }], 'back'], [120, [{ a: 75, b: -30, w: 20, hand: 'fist' }, { a: 50, b: 84, hand: 'hold' }]]]);
  const face = exprTrack(t, [[0, expr('neutral', { lid: 0.3 })], [40, 'half_lidded_dry'], [84, expr('angry', { browA: 18, mouth: 'closed' })]]);
  const look = kf(t, [[0, [0.8, 0.3]], [36, [0.8, 0.3]], [42, [0, 0]], [80, [0, 0]], [86, [0.7, 0.1]]]);
  const S = 1.18, X = 960, Y = 800 - 4;
  const d = doom({ seated: true, seatH: 78, arms, face, look, blink: blink(f, 31), breath: breath(f, 3), turn: kf(t, [[0, 0.2], [40, 0], [86, 0.15]]), tilt: kf(t, [[0, 3], [40, 0], [86, -2]]), armsFront: [false, true] });
  const h = d.anchors.handR; const gx = X + h[0] * S, gy = Y + h[1] * S - 54;
  const actors = th.back + place(d.svg, X, Y, S) + th.front + globe(gx, gy, 48, f, 1);
  return { set, cam, actors };
}
// ------------------------------------------------------------------ P5 lab / portal (Victor at university)
function P5(f) {
  const t = f - 432; const sh = shake(f, t > 122 && t < 150 ? 12 * (1 - (t - 122) / 28) : 0, 5);
  const cam = { x: kf(t, [[0, -120], [100, 40], [168, 60]]) + sh[0], y: kf(t, [[0, 0], [168, -10]]) + sh[1], z: kf(t, [[0, 1.0], [120, 1.06], [168, 1.08]]) };
  const power = kf(t, [[0, 0.3], [100, 0.95], [124, 1.0], [150, 0.65], [168, 0.55]]);
  const set = lab(f, { power, demon: kf(t, [[60, 0], [100, 0.9], [168, 1]]) });
  const face = exprTrack(t, [[0, expr('angry', { browA: 12, mouth: 'closed' })], [40, 'teeth_grit'], [92, 'shock'], [128, 'eyes_closed'], [150, expr('shock', { mouth: 'round_o' })]], 4);
  const arms = poseTrack(t, [[0, [{ a: 12, b: -20, hand: 'fist' }, { a: 20, b: -30, hand: 'open' }]], [30, [{ a: 12, b: -20, hand: 'fist' }, { a: 16, b: -36, hand: 'open' }]], [34, [{ a: 12, b: -24, hand: 'fist' }, { a: 12, b: -40, hand: 'fist' }]], [46, [{ a: 14, b: -30, hand: 'fist' }, { a: 86, b: 8, hand: 'palm' }], 'back'], [92, [{ a: 14, b: -30, hand: 'fist' }, { a: 90, b: 6, hand: 'palm' }]], [100, 'hands_up_shock', 'back'], [128, [{ a: 60, b: 100, hand: 'fist' }, { a: 60, b: 100, hand: 'fist' }]], [168, [{ a: 40, b: 70, hand: 'palm' }, { a: 30, b: 50, hand: 'palm' }]]]);
  const look = kf(t, [[0, [0.9, -0.2]], [92, [0.9, -0.3]], [100, [0.7, -0.5]]]);
  const v = human(CAST.victor_college, { face, arms, look, blink: blink(f, 51), breath: breath(f, 4), turn: 0.45, lean: kf(t, [[92, 0], [104, -14], [168, -10]]), tilt: kf(t, [[0, 0], [92, 2], [104, -6]]) });
  const X = 600, Y = 830, S = 1.3; const h = v.anchors.handR; const mp = kf(t, [[40, 0], [50, 1, 'back'], [92, 1.2], [100, 0]]);
  const actors = shadow(X, Y, 62) + place(v.svg, X, Y, S) + greenMagic(X + h[0] * S + 8, Y + h[1] * S, f, mp, 6);
  const post = flash(kf(t, [[118, 0], [124, 0.75], [140, 0.0]]), '#E8FFD8');
  return { set, cam, actors, post };
}
// ------------------------------------------------------------------ P6 balcony: Doom vs Reed, alternating attention
function P6(f) {
  const t = f - 600; const cam = { x: kf(t, [[0, 140], [44, 120], [60, -110], [86, -90], [100, 0], [120, 0]]), y: 0, z: kf(t, [[0, 1.08], [86, 1.08], [100, 1.0], [120, 1.02]]) };
  const set = balcony(f, { base: 860 });
  // Reed talks (chatter), palms up, then recoils
  const rArms = poseTrack(t, [[0, 'explain_one_hand'], [24, 'explain_one_hand'], [32, 'shrug'], [64, 'shrug'], [70, 'idle'], [76, 'hands_up_shock', 'back'], [120, 'hands_up_shock']]);
  const rFace = exprTrack(t, [[0, 'warm_smile'], [30, 'half_lidded_dry'], [74, 'shock']]);
  const r = human(CAST.reed, { face: rFace, arms: rArms, mouth: t < 66 ? chatter(f, 3) : t < 74 ? 'closed' : 'wide_open', look: [kf(t, [[0, -0.8], [64, -0.8]]), 0], blink: blink(f, 61), breath: breath(f, 6), turn: -0.4, lean: kf(t, [[72, 0], [80, 14, 'back'], [120, 12]]), tilt: kf(t, [[0, -3], [32, 4], [74, 6]]) });
  // Doom: folded arms, eye-roll aside, then points
  const dArms = poseTrack(t, [[0, 'folded_arms'], [58, 'folded_arms'], [62, [{ a: 14, b: -128, hand: 'fist' }, { a: 30, b: -60, hand: 'fist' }]], [70, [{ a: 10, b: -8, hand: 'fist' }, { a: 86, b: 4, hand: 'point' }], 'back'], [120, [{ a: 10, b: -8, hand: 'fist' }, { a: 84, b: 6, hand: 'point' }]]]);
  const dFace = exprTrack(t, [[0, expr('half_lidded_dry', { browRY: -6 })], [44, expr('eyes_closed', { browA: 4 })], [56, expr('angry', { browA: 26 })], [70, expr('teeth_grit')]]);
  const dLook = kf(t, [[0, [0.85, 0]], [36, [0.85, 0]], [40, [0, -0.7]], [44, [0, -0.7]], [56, [0.85, 0]]]);
  const d = doom({ arms: dArms, face: dFace, look: dLook, blink: t > 40 && t < 58 ? 0 : blink(f, 62), breath: breath(f, 2), turn: kf(t, [[0, 0.4], [36, 0.4], [40, 0.05], [54, 0.05], [58, 0.45]]), armsFront: [true, kf(t, [[0, 1], [62, 1], [63, 0]]) > 0.5], lean: kf(t, [[62, 0], [70, 10, 'back']]), cloakSway: Math.sin(f * 0.06) * 4 });
  const actors = shadow(660, 1010, 120) + place(d.svg, 660, 1010, 1.62) + shadow(1300, 1010, 84) + place(r.svg, 1300, 1010, 1.5);
  const overlay = nameLabel('reed richards', 1560, 440, 1290, 560, kf(t, [[2, 0], [10, 1], [40, 1], [48, 0]]), 50);
  return { set, cam, actors, overlay };
}
const SHOT_FN = { P1, P2, P3, P4, P5, P6 };
export function renderProof(f) {
  resetUid(); const shot = SHOTS.find(s => f >= s.from && f < s.to) || SHOTS[SHOTS.length - 1];
  const sc = SHOT_FN[shot.id](f);
  return compose({ ...sc, overlay: (sc.overlay || '') + proofBadge(shot.label, f, TOTAL) });
}
