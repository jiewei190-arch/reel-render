// kits/animstyles/rig.js — the shared performance every style draws: "runs in, slips on a banana peel, flies up, lands,
// sits up dazed with stars, says '...I'm okay', flops back". One keyframed 2D skeleton (side view, facing right),
// timing written with animation principles: anticipation before the sit-up, stretch on take-off/fall, squash +
// elastic overshoot on landing, follow-through on limbs, eased moves and held poses. Styles sample pose(t) (optionally
// time-quantized: on twos, 12 fps, sprite frames) and draw it however they like.
export const DUR = 5.6, GROUND = 1460, SCALE = 1.32;
export const LEN = { torso: 150, headR: 92, neck: 24, upperArm: 82, foreArm: 78, thigh: 92, shin: 92, foot: 46, hipH: 184 };
export const T = { slip: 1.32, air: 1.45, apex: 1.84, land: 2.22, sitA: 2.92, sit: 3.0, talk: 3.75, flop: 5.12, peelLand: 2.58 };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const prog = (t, a, b) => clamp((t - a) / (b - a));
export const E = {
  io: k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2,
  out: k => 1 - Math.pow(1 - k, 3), in: k => k * k * k,
  back: k => { const c = 2.2; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); },
  elastic: k => k === 0 || k === 1 ? k : Math.pow(2, -9 * k) * Math.sin((k * 10 - 0.75) * (2 * Math.PI) / 3) + 1,
};
const BASE = { x: 0, y: LEN.hipH, rot: 0, sx: 1, sy: 1, torso: 0, head: 0, aFs: 12, aFe: 15, aBs: -12, aBe: 15, lFh: 0, lFk: 0, lBh: 0, lBk: 0,
  eyeOpen: 1, eyeWide: 0, dizzy: 0, browRaise: 0, browTilt: 0, mouthOpen: 0, mouthRound: 0, smile: 0.2, lookX: 0.3, lookY: 0, thumb: 0, squint: 0 };
// keyed tracks: [t, value, ease] ; value eased from previous key
function track(t, keys, def) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [t0, v0] = keys[i - 1], [t1, v1, e = E.io] = keys[i]; return lerp(v0, v1, e(prog(t, t0, t1))); }
  return keys[keys.length - 1][1];
}
let VOICE = null; export const setVoice = v => { VOICE = v; };
export function voiceAt(t) {   // -> { open 0..1, round 0..1, wide 0..1 } from the TTS envelope + word segments
  if (!VOICE) return { open: 0, round: 0, wide: 0 };
  const lt = t - T.talk; if (lt < 0 || lt > VOICE.dur) return { open: 0, round: 0, wide: 0 };
  const i = Math.floor(lt * VOICE.rate), e = VOICE.env[Math.min(i, VOICE.env.length - 1)] || 0;
  const seg = VOICE.segs.findIndex(s => lt >= s[0] - 0.02 && lt <= s[1] + 0.03);
  const open = clamp((e - 0.06) * 1.5);
  return { open, round: seg === 1 ? 1 : 0, wide: seg === 0 || seg === 2 ? 1 : 0 };
}
export function pose(t) {
  const P = { ...BASE };
  // ---- x travel
  P.x = track(t, [[0, -300], [T.slip, 445, k => k], [T.land, 700, k => k], [T.sit, 700], [3.3, 640, E.out]]);
  // ---- run cycle (0 .. slip)
  if (t < T.slip + 0.02) {
    const ph = t * Math.PI * 2 * 2.5, s = Math.sin(ph), cB = Math.sin(ph + Math.PI);
    P.lFh = 48 * s; P.lFk = 20 + 70 * clamp(-Math.cos(ph)); P.lBh = 48 * cB; P.lBk = 20 + 70 * clamp(Math.cos(ph));
    P.aFs = -55 * s; P.aFe = 85; P.aBs = 55 * s; P.aBe = 85;
    P.torso = 16; P.head = -8; P.y = LEN.hipH - 12 + 22 * Math.abs(Math.cos(ph));
    P.sy = 1 + 0.05 * Math.cos(2 * ph); P.sx = 2 - P.sy;
    P.smile = 0.7; P.mouthOpen = 0.25; P.browRaise = -0.4; P.lookX = 0.6;
  }
  // ---- slip: foot shoots out, body tips back, arms fly up (no anticipation: it's a surprise)
  const sl = E.out(prog(t, T.slip, T.air));
  if (t >= T.slip && t < T.air) {
    P.lFh = lerp(P.lFh, 115, sl); P.lFk = lerp(P.lFk, 0, sl); P.lBh = lerp(P.lBh, -25, sl); P.lBk = lerp(P.lBk, 40, sl);
    P.aFs = lerp(P.aFs, 165, sl); P.aFe = lerp(P.aFe, 25, sl); P.aBs = lerp(P.aBs, 200, sl); P.aBe = lerp(P.aBe, 30, sl);
    P.torso = lerp(16, -10, sl); P.y = lerp(P.y, 165, sl); P.rot = lerp(0, 40, sl); P.sy = lerp(1, 1.08, sl); P.sx = 2 - P.sy;
    P.eyeWide = sl; P.browRaise = lerp(-0.4, 1, sl); P.mouthOpen = lerp(0.25, 0.9, sl); P.mouthRound = sl; P.smile = lerp(0.7, -0.3, sl); P.lookX = 0.1; P.lookY = -0.5 * sl;
  }
  // ---- airborne: ballistic arc, rotates onto his back, limbs flail, stretch on rise/fall, hang at apex
  if (t >= T.air && t < T.land) {
    const a = T.air, m = T.apex, b = T.land, ya = 165, ym = 640, yb = 62;   // Lagrange parabola through 3 points
    P.y = ya * ((t - m) * (t - b)) / ((a - m) * (a - b)) + ym * ((t - a) * (t - b)) / ((m - a) * (m - b)) + yb * ((t - a) * (t - m)) / ((b - a) * (b - m));
    const k = prog(t, a, b);
    P.rot = track(t, [[a, 40], [m, 100, E.out], [b, 92, E.in]]);
    const fl = Math.sin(t * 34), fl2 = Math.sin(t * 29 + 1);
    P.lFh = 115 - 30 * k + 14 * fl; P.lFk = 10 + 25 * k; P.lBh = lerp(-25, 75, E.out(k)) + 12 * fl2; P.lBk = 40 - 10 * k;
    P.aFs = 160 + 28 * fl; P.aFe = 30 + 20 * fl2; P.aBs = 205 - 25 * fl2; P.aBe = 30 + 15 * fl;
    P.torso = -10; P.head = -14 + 8 * fl2;
    const v = Math.abs(t - m) / (b - a) * 2;   // speed: stretch along the body when fast, round at the apex
    P.sy = 1 + 0.2 * v; P.sx = 1 - 0.12 * v;
    P.eyeWide = 1; P.browRaise = 1; P.mouthOpen = 1; P.mouthRound = 0.6; P.smile = -0.5; P.lookY = -0.6; P.lookX = -0.2;
  }
  // ---- landing on his back: squash, elastic overshoot, small bounce, limbs follow through
  if (t >= T.land && t < T.sit) {
    const k = prog(t, T.land, T.land + 0.45);
    P.rot = 92 - 2 * E.out(prog(t, T.land, 2.5));
    P.y = 62 + 34 * Math.sin(Math.PI * prog(t, T.land + 0.05, T.land + 0.3)) * (t < T.land + 0.3 ? 1 : 0);
    const sq = 1 - E.elastic(k); P.sy = 1 - 0.42 * sq; P.sx = 1 + 0.32 * sq;
    const ft = E.elastic(prog(t, T.land, T.land + 0.6));
    P.lFh = lerp(85, 18, ft); P.lFk = lerp(35, 8, ft); P.lBh = lerp(75, 10, ft); P.lBk = lerp(30, 12, ft);
    const at = E.elastic(prog(t, T.land + 0.06, T.land + 0.7));
    P.aFs = lerp(175, 120, at); P.aFe = lerp(30, 8, at); P.aBs = lerp(200, 150, at); P.aBe = lerp(30, 10, at);
    P.head = lerp(-14, 6, E.elastic(prog(t, T.land + 0.03, T.land + 0.5)));
    P.eyeOpen = t < T.land + 0.32 ? 0.05 : 1; P.squint = t < T.land + 0.32 ? 1 : 0;
    P.dizzy = clamp((t - T.land - 0.32) * 8); P.browRaise = t < T.land + 0.32 ? -0.6 : 0.3; P.browTilt = P.dizzy;
    P.mouthOpen = t < T.land + 0.32 ? 0.15 : 0.35; P.mouthRound = 0; P.smile = t < T.land + 0.32 ? -0.8 : -0.1;
    // anticipation: tuck & squash before sitting up
    const an = E.io(prog(t, T.sitA - 0.12, T.sitA + 0.06));
    P.sy *= 1 - 0.08 * an; P.sx *= 1 + 0.06 * an; P.head += 14 * an; P.rot += 4 * an; P.aBs = lerp(P.aBs, 200, an);
  }
  // ---- sit up (overshoot), dazed wobble, "...I'm okay" with a weak thumbs-up
  if (t >= T.sit && t < T.flop) {
    const k = prog(t, T.sit, T.sit + 0.42);
    P.rot = lerp(95, 0, E.back(k)); P.y = 44; P.lFh = lerp(18, 84, E.out(k)); P.lFk = lerp(8, 12, k); P.lBh = lerp(10, 80, E.out(k)); P.lBk = lerp(12, 22, k);
    P.aBs = lerp(200, -38, E.out(k)); P.aBe = lerp(10, -5, k); P.aFs = lerp(150, 25, E.out(k)); P.aFe = lerp(10, 25, k);
    P.sy = 1 + 0.08 * Math.sin(Math.PI * k); P.sx = 2 - P.sy;
    const w = prog(t, T.sit + 0.25, T.sit + 0.6);
    P.torso = 5 + 7 * Math.sin(t * 5.2) * w; P.head = 10 * Math.sin(t * 5.2 + 0.9) * w - 4;
    P.dizzy = 1 - prog(t, 3.55, 3.75); P.eyeOpen = lerp(1, 0.55, prog(t, 3.55, 3.75)); P.browTilt = 1; P.browRaise = 0.2;
    P.smile = lerp(-0.1, 0.35, prog(t, 4.5, 4.9)); P.lookX = 0.9; P.lookY = 0;
    const v = voiceAt(t); P.mouthOpen = 0.08 + v.open * 0.9; P.mouthRound = v.round; P.mouthWide = v.wide;
    // weak thumbs up on "okay" (anticipation dip, overshoot, trembling hold)
    const th = prog(t, 4.33, 4.62);
    if (t > 4.2) { const pre = E.io(prog(t, 4.2, 4.33)); P.aFs = lerp(P.aFs, 10, pre); P.aFe = lerp(P.aFe, 10, pre); }
    if (t > 4.33) { P.aFs = lerp(10, 82, E.back(th)) + 3 * Math.sin(t * 40) * th; P.aFe = lerp(10, 38, E.back(th)); P.thumb = th > 0.2 ? 1 : 0; }
  }
  // ---- passes out: flops back onto the ground (ease in = gravity), squash, thumb follows through then drops
  if (t >= T.flop) {
    const k = prog(t, T.flop, T.flop + 0.22), s = prog(t, T.flop + 0.22, T.flop + 0.55);
    P.rot = lerp(0, 93, E.in(k)); P.y = 44 + 14 * E.in(k); P.lFh = 84; P.lFk = 12; P.lBh = 80; P.lBk = 22;
    P.lFh = lerp(84, 30, E.elastic(s)); P.lBh = lerp(80, 24, E.elastic(s));
    P.aBs = lerp(-38, 160, E.in(k)); P.aFs = lerp(82, 90, k); P.aFe = lerp(38, 50, k); P.thumb = 1;
    if (s > 0) { P.aFs = lerp(90, 150, E.elastic(prog(t, T.flop + 0.3, T.flop + 0.48 + 0.3))); P.aFe = lerp(85, 15, s); }
    P.sy = 1 - 0.25 * (1 - E.elastic(s)) * (s > 0 ? 1 : 0); P.sx = 2 - P.sy;
    P.eyeOpen = lerp(0.55, 0.0, prog(t, T.flop - 0.05, T.flop + 0.1)); P.squint = 0; P.dizzy = 0; P.mouthOpen = 0.15; P.smile = 0.35; P.browTilt = 1;
    P.head = 6 * (1 - E.elastic(s));
  }
  return P;
}
// world-space joints (screen px, y down) for a pose; o = {scale, ground}
const R = d => d * Math.PI / 180, dir = a => [Math.sin(R(a)), -Math.cos(R(a))];
export function fk(P, o = {}) {
  const L = LEN, s = o.scale || SCALE, G = o.ground ?? GROUND;
  const rot = (v, a) => { const c = Math.cos(R(a)), n = Math.sin(R(a)); return [v[0] * c - v[1] * n, v[0] * n + v[1] * c]; };
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
  // local, y up, hip at 0
  const td = [Math.sin(R(P.torso)), Math.cos(R(P.torso))];
  const neck = add([0, 0], td, L.torso), sh = add([0, 0], td, L.torso - 18);
  const hd = rot(td, -P.head), head = add(neck, hd, L.headR + L.neck - 18);
  const arm = (as, ae) => { const u = rot(dir(as), -P.torso), e = add(sh, u, L.upperArm), f = rot(dir(as + ae), -P.torso), h = add(e, f, L.foreArm); return { sh, el: e, hand: h, ang: as + ae - P.torso }; };
  const leg = (h, k) => { const kn = add([0, 0], dir(h), L.thigh), ft = add(kn, dir(h - k), L.shin), fw = [Math.cos(R(h - k)), Math.sin(R(h - k))]; return { hip: [0, 0], knee: kn, foot: ft, toe: add(ft, fw, L.foot), ang: h - k }; };
  const J = { neck, head, headAng: -P.torso + P.head, armF: arm(P.aFs, P.aFe), armB: arm(P.aBs, P.aBe), legF: leg(P.lFh, P.lFk), legB: leg(P.lBh, P.lBk) };
  // squash in body frame, rotate by rot (CCW), place hip on screen
  const hipScreen = [P.x + (o.ox || 0), G - P.y * s];
  const toS = (p) => { const q = rot([p[0] * P.sx, p[1] * P.sy], P.rot); return [hipScreen[0] + q[0] * s, hipScreen[1] - q[1] * s]; };
  return { local: J, toS, hip: hipScreen, s };
}
// banana peel: sits on the ground, then flips through the air and lands
export function peel(t) {
  const x0 = 545;
  if (t < T.slip + 0.03) return { x: x0, y: GROUND - 12, rot: 0, k: 0 };
  const k = prog(t, T.slip + 0.03, T.peelLand), h = Math.sin(Math.PI * k) * 820;
  const land = t > T.peelLand ? Math.sin(Math.PI * prog(t, T.peelLand, T.peelLand + 0.25)) * 60 : 0;
  return { x: lerp(x0, 960, k), y: GROUND - 12 - h - land, rot: k * 1080 + (t > T.peelLand ? 0 : 0), k };
}
// event list (for FX + audio): footsteps, slip, takeoff, land, peel, voice, flop
export const EVENTS = (() => { const ev = []; for (let i = 0; i < 7; i++) ev.push(['step', 0.12 + i * 0.2]); ev.push(['slip', T.slip], ['air', T.air], ['land', T.land], ['peel', T.peelLand], ['stars', T.land + 0.3], ['sit', T.sit], ['voice', T.talk], ['thumb', 4.4], ['flop', T.flop]); return ev; })();
