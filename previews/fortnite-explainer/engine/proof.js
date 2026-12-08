// proof.js — 30 s SILENT VISUAL PROOF at 30 fps (900 frames). Every value is a function of time t (seconds).
// Six compositions: bus over the island, storm closing, black hole, live-event crowd, two-character reaction, Dec 5 tease.
import { clamp, hash, resetUid } from './core.js';
import { expr, EXPRESSIONS, POSES, VISEMES } from './rig.js';
import { actor, glider } from './cast.js';
import { K, E, blinkT, darts, exprT, poseT, follow } from './anim.js';

export const FPS = 30, DURATION = 30;
export const TEASE = { big: 'DEC 5', small: 'out of time: the end of an era' };   // verified: Epic's "Out of Time Chapter Finale Event", Dec 5 2026 (see research.md)
const U = 1.95 / 310;                     // world metres per rig unit (adult ~1.9 m)
const REG = { full: [-200, -420, 200, 20], bust: [-150, -330, 150, -95], llama: [-180, -380, 200, 20], glider: [-170, -560, 170, 20] };
function A(key, name, st, o = {}) { const region = REG[o.reg || (name === 'llama' ? 'llama' : 'full')]; const r = o.svg ? { svg: o.svg } : actor(name, st);
  return { key, region, height: (region[3] - region[1]) * U, res: o.res ?? 2, svg: r.svg, anchors: r.anchors, x: o.x || 0, y: o.y || 0, z: o.z || 0, scale: o.scale || 1, flip: o.flip, shadowW: o.shadowW, shadow: o.shadow, face: o.face, roll: o.roll }; }
const breath = (t, s = 0) => Math.sin(t * 1.75 + s * 1.7);
const lerp3 = (a, b, e) => a.map((x, i) => x + (b[i] - x) * e);
const cam = (t, t0, t1, p0, p1, l0, l1, fov = 35, ease = 'io3') => { const e = E[ease](clamp((t - t0) / (t1 - t0))); return { p: lerp3(p0, p1, e), l: lerp3(l0, l1, e), fov }; };
const chatter = (t, seed, on = true) => { if (!on) return 'closed'; const seq = ['AI', 'E', 'O', 'MBP', 'AI', 'L', 'E', 'U', 'rest', 'FV']; return VISEMES[seq[Math.floor(hash(Math.floor(t * 10) * 7 + seed) * seq.length)]]; };

// ---------------------------------------------------------------- label overlays (screen space). Font: Lilita One / Nunito (OFL substitutes)
function pill(ctx, text, x, y, tx, ty, a = 1, W = 1920) { if (a <= 0) return; const s = W / 1920; ctx.save(); ctx.globalAlpha = a; ctx.font = `${52 * s}px Lilita`; const w = ctx.measureText(text).width + 70 * s;
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.roundRect(x - w / 2 + 4 * s, y - 40 * s + 6 * s, w, 80 * s, 18 * s); ctx.fill(); ctx.fillStyle = '#FFF6E6'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 40 * s, w, 80 * s, 18 * s); ctx.fill();
  ctx.fillStyle = '#E0463A'; ctx.beginPath(); ctx.arc(x - w / 2 + 30 * s, y, 8 * s, 0, 7); ctx.fill(); ctx.fillStyle = '#2A2028'; ctx.textBaseline = 'middle'; ctx.fillText(text, x - w / 2 + 48 * s, y + 3 * s);
  ctx.strokeStyle = '#FFF6E6'; ctx.lineWidth = 6 * s; ctx.lineCap = 'round'; ctx.beginPath(); const sx = x, sy = y + 40 * s; ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + (tx - sx) * 0.1, ty - 10, tx, ty); ctx.stroke(); const an = Math.atan2(ty - (ty - 10), tx - (sx + (tx - sx) * 0.1)); ctx.beginPath(); ctx.moveTo(tx - Math.cos(an - 0.5) * 22 * s, ty - Math.sin(an - 0.5) * 22 * s); ctx.lineTo(tx, ty); ctx.lineTo(tx - Math.cos(an + 0.5) * 22 * s, ty - Math.sin(an + 0.5) * 22 * s); ctx.stroke(); ctx.restore(); }
function badge(ctx, label, f, W, H) { const s = W / 1920; ctx.save(); ctx.fillStyle = 'rgba(16,20,24,.72)'; ctx.beginPath(); ctx.roundRect(28 * s, 26 * s, 404 * s, 56 * s, 12 * s); ctx.fill(); ctx.fillStyle = '#E0463A'; ctx.beginPath(); ctx.arc(58 * s, 54 * s, 9 * s, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `${30 * s}px Lbl`; ctx.textBaseline = 'middle'; ctx.fillText('SILENT VISUAL PROOF', 78 * s, 56 * s);
  ctx.fillStyle = 'rgba(16,20,24,.6)'; ctx.beginPath(); ctx.roundRect(W - 452 * s, H - 66 * s, 424 * s, 42 * s, 10 * s); ctx.fill(); ctx.fillStyle = '#E8E8E8'; ctx.font = `${22 * s}px Lbl`; ctx.fillText(label, W - 440 * s, H - 44 * s); ctx.textAlign = 'right'; ctx.fillStyle = '#A8B0B8'; ctx.fillText(`f${String(f).padStart(3, '0')}/${DURATION * FPS}`, W - 40 * s, H - 44 * s); ctx.restore(); }

// ---------------------------------------------------------------- shots
const SHOTS = [
  { id: 'F1', t0: 0, t1: 5, label: '01 bus over the island', fn: F1 }, { id: 'F2', t0: 5, t1: 10, label: '02 the storm closes', fn: F2 },
  { id: 'F3', t0: 10, t1: 15, label: '03 the black hole', fn: F3 }, { id: 'F4', t0: 15, t1: 20, label: '04 live-event crowd', fn: F4 },
  { id: 'F5', t0: 20, t1: 25, label: '05 two-character reaction', fn: F5 }, { id: 'F6', t0: 25, t1: 30, label: '06 the Dec 5 tease', fn: F6 },
];
function F1(t) { // flying bus crosses the island; three recruits jump with gliders
  const bx = K(t, [[0, -34], [5, 30]], 'sine'), by = 34 + Math.sin(t * 0.9) * 0.6, bz = -6;
  const c = cam(t, 0, 5, [-50, 54, 38], [6, 56, 34], [-26, 24, -10], [24, 22, -12], 42, 'io');
  const actors = []; [[1.0, 'recruitA', ['#F2D23C', '#3A7AD8']], [1.8, 'recruitB', ['#FF4FA8', '#5AD0C8']], [2.6, 'banana', ['#8AFF6A', '#3A7AD8']]].forEach(([tj, n, cols], i) => { if (t < tj) return; const d = t - tj; const x0 = -34 + (tj / 5) * 64 - 3.4;
    actors.push(A('gl' + i, n, null, { svg: glider(n, { face: expr(i === 2 ? 'shock' : 'warm_smile'), blink: blinkT(t, 20 + i), look: darts(t, 3 + i), sway: Math.sin(t * 2.4 + i) * 8, canopy: cols, breath: breath(t, i) }).svg, reg: 'glider', x: x0 - d * 1.2, y: by - 1 - d * (3.2 - Math.min(1, d) * 1.6), z: bz + 2 + d * 1.5, res: 1.6, shadow: false })); });
  return { set: 'islandDay', cam: c, actors, setState: { bus: { p: [bx, by, bz], ry: 0 } }, overlay: (ctx, W, H) => pill(ctx, 'the bus', W * 0.3, H * 0.2, W * 0.45, H * 0.34, K(t, [[0.4, 0], [0.8, 1], [3.6, 1], [4.0, 0]]), W) };
}
function F2(t) { const tt = t - 5; // ground level: storm wall closes in behind two survivors
  const c = cam(tt, 0, 5, [0.4, 1.7, 11], [0, 1.45, 8.4], [0, 2.0, -10], [0, 2.4, -10], 38);
  const R = K(tt, [[0, 46], [5, 15]], 'in2');
  const aFace = exprT(tt, [[0, 'neutral'], [1.6, expr('half_lidded_dry', { browRY: 0 })], [2.4, 'shock'], [3.8, 'teeth_grit']]);
  const aArms = poseT(tt, [[0, 'idle'], [2.3, 'idle'], [2.6, [{ a: 6, b: -4, hand: 'open' }, { a: 2, b: -12, hand: 'fist' }]], [3.0, 'point', 'back'], [5, 'point']]);
  const a = A('ra', 'recruitA', { face: aFace, arms: aArms, blink: blinkT(tt, 31), look: tt < 2.3 ? [-0.2, -0.3] : [0.9, 0], turn: K(tt, [[0, -0.5], [2.2, -0.5], [2.6, 0.3, 'back']]), tilt: K(tt, [[2.2, 0], [2.6, -6, 'back'], [3, 0]]), breath: breath(tt * 1.6, 1) }, { x: -1.1, z: 4, res: 2.4 });
  const jit = tt > 1.8 ? Math.sin(tt * 40) * 2 : 0;
  const bFace = exprT(tt, [[0, 'warm_smile'], [1.7, 'shock']]); const bArms = poseT(tt, [[0, 'explain_one_hand'], [1.6, 'explain_one_hand'], [2.0, 'hands_up_shock', 'back'], [5, 'hands_up_shock']]);
  const b = A('bn', 'banana', { face: bFace, mouth: tt > 1.8 ? (Math.floor(tt * 8) % 2 ? 'wide_open' : 'round_o') : chatter(tt, 4, tt < 1.6), arms: bArms, blink: tt > 1.7 ? 0 : blinkT(tt, 32), look: [-0.7, 0.1], turn: -0.35, headX: jit, sway: follow(x => (x > 1.8 ? Math.sin(x * 9) * 9 : Math.sin(x * 1.3) * 3), tt), breath: breath(tt * 2, 2) }, { x: 1.3, z: 3.5, res: 2.4 });
  return { set: 'islandDay', cam: c, actors: [a, b], setState: { storm: { r: R, c: [0, 2], wind: K(tt, [[0, 0.2], [5, 1]]) } }, flash: ['#3a0a6a', K(tt, [[1.5, 0], [5, 0.22]])] };
}
function F3(t) { const tt = t - 10; // the black hole swallows everything (a llama piñata tumbles toward it)
  const c = cam(tt, 0, 5, [2, 7, 26], [0, 5, 6], [0, 4, -30], [0, 4, -30], 42, 'io3'); c.roll = Math.sin(tt * 0.6) * 0.03;
  const k = E.in2(clamp(tt / 5)); const lx = -7 + 6 * k, ly = 5.4 - 1.2 * k + Math.sin(tt * 2) * 0.3, lz = 2 - 24 * k;
  const l = A('ll', 'llama', { bob: 0, spin: tt * 70, tassel: tt * 6, blink: blinkT(tt, 41), look: [0.6, 0.2] }, { x: lx, y: ly, z: lz, scale: 0.9, res: 1.8, shadow: false });
  return { set: 'blackhole', cam: c, actors: [l], flash: tt > 4.5 ? ['#FFF6E6', K(tt, [[4.5, 0], [5, 0.85]], 'in2')] : null, glows: [{ p: [lx, ly + 1.2, lz], color: '#ffb070', size: 3, opacity: 0.25 }] };
}
function F4(t) { const tt = t - 15; // giant DJ live event; crowd bounces on the beat (120 bpm), beams sweep, camera cranes up
  const c = cam(tt, 0, 5, [-3, 2.4, 22], [5, 8.5, 17], [0, 4.5, -10], [0, 7, -14], 40, 'io');
  const beat = (x, ph) => Math.abs(Math.sin((x * 2 + ph) * Math.PI)) * 0.28;
  const names = ['recruitA', 'recruitB', 'banana', 'knight', 'llama', 'recruitB', 'recruitA', 'knight', 'banana', 'recruitA', 'llama', 'recruitB', 'knight', 'banana', 'recruitA', 'recruitB'];
  const crowd = names.map((n, i) => { const row = Math.floor(i / 6), x = -9 + (i % 6) * 3.6 + (row % 2) * 1.8, z = 1 + row * 3.0; const st = n === 'llama' ? { bob: 0 } : { face: expr(i % 3 ? 'warm_smile' : 'shock', { mouth: i % 2 ? 'grin' : 'wide_open' }), arms: i % 2 ? POSES.hands_up_shock : POSES.raised_power_hand, turn: (i % 3 - 1) * 0.2, look: [0, -0.6] };
    return A('cr' + i, n, st, { x, y: beat(tt, i * 0.13), z, res: 0.9, scale: n === 'llama' ? 0.8 : 1, face: Math.PI }); });
  crowd.forEach(a => { a.face = 0; });
  const djFace = exprT(tt, [[0, 'warm_smile'], [2.6, 'eyes_closed'], [3.4, expr('warm_smile', { mouth: 'grin' })]]);
  const djArms = poseT(tt, [[0, 'palms_up'], [1.0, 'palms_up'], [1.4, 'hands_up_shock', 'back'], [2.6, 'hands_up_shock'], [3.0, 'point', 'back'], [5, 'point']]);
  const dj = A('dj', 'dj', { face: djFace, arms: djArms, blink: blinkT(tt, 51), glow: 0.6 + 0.4 * Math.abs(Math.sin(tt * Math.PI * 2)), headY: -Math.abs(Math.sin(tt * Math.PI * 2)) * 6, breath: breath(tt * 2, 3), lean: Math.sin(tt * Math.PI) * 6 }, { x: 0, y: 1.6, z: -15.5, scale: 5.6, res: 1.4, shadowW: 0.4 });
  return { set: 'concert', cam: c, actors: [dj, ...crowd], overlay: (ctx, W, H) => pill(ctx, 'live event', W * 0.76, H * 0.16, W * 0.62, H * 0.3, K(tt, [[0.5, 0], [0.9, 1], [3.4, 1], [3.8, 0]]), W) };
}
function F5(t) { const tt = t - 20; // knight explains, banana reacts: alternating attention (two-shot -> reaction close-up -> two-shot payoff)
  const kFace = exprT(tt, [[0, 'half_lidded_dry'], [1.7, expr('angry', { browA: 14, mouth: 'closed' })], [3.3, 'teeth_grit']]);
  const kArms = poseT(tt, [[0, 'folded_arms'], [0.6, 'folded_arms'], [1.0, 'explain_one_hand', 'back'], [3.2, 'explain_one_hand'], [3.36, [{ a: 8, b: -6, hand: 'open' }, { a: 30, b: -40, hand: 'fist' }]], [3.7, 'point', 'back'], [5, 'point']]);
  const kn = A('kn', 'knight', { face: kFace, arms: kArms, mouth: tt > 1 && tt < 3.2 ? chatter(tt, 9) : kFace.mouth, blink: blinkT(tt, 61), look: [0.85 + darts(tt, 5, 0.1)[0], darts(tt, 5, 0.1)[1]], turn: 0.4, plume: follow(x => K(x, [[3.3, 0], [3.7, 14, 'back']]) + Math.sin(x * 1.4) * 3, tt), lean: K(tt, [[3.3, 0], [3.7, 8, 'back']]), breath: breath(tt, 4) }, { x: -1.25, z: 6, res: 2.6 });
  const bFace = exprT(tt, [[0, 'neutral'], [1.4, 'half_lidded_dry'], [2.4, 'sad'], [3.75, 'shock']]);
  const bArms = poseT(tt, [[0, 'idle'], [1.3, 'idle'], [1.7, 'hand_to_chin'], [3.6, 'hand_to_chin'], [3.9, 'hands_up_shock', 'back'], [5, 'hands_up_shock']]);
  const close = tt >= 1.8 && tt < 3.3;
  const bn = A('bn5', 'banana', { face: bFace, arms: bArms, blink: tt > 3.7 ? 0 : blinkT(tt, 62), look: [-0.8 + darts(tt, 6, 0.12)[0], darts(tt, 6)[1] * 0.5], turn: -0.4, lean: K(tt, [[3.75, 0], [3.95, -12, 'back']]), sway: follow(x => K(x, [[3.75, 0], [3.95, -14, 'back']]) + Math.sin(x * 1.2) * 3, tt), breath: breath(tt, 5) }, { x: 1.25, z: 6, res: close ? 6 : 2.6, reg: close ? 'bust' : 'full' });
  let c; if (tt < 1.8) c = cam(tt, 0, 1.8, [-0.3, 1.55, 11.6], [-0.5, 1.55, 11.0], [-0.4, 1.35, 6], [-0.6, 1.35, 6], 32);
  else if (close) c = cam(tt, 1.8, 3.3, [1.9, 1.62, 9.0], [1.8, 1.6, 8.7], [1.2, 1.6, 6], [1.2, 1.62, 6], 30);
  else c = cam(tt, 3.3, 5, [0.2, 1.5, 11.2], [0.1, 1.55, 11.6], [0, 1.25, 6], [0, 1.3, 6], 34, 'out3');
  return { set: 'islandDay', cam: c, actors: close ? [bn] : [kn, bn], dof: close ? 5 : 0 };
}
function F6(t) { const tt = t - 25; // dusk: the bus parked on the plaza, a rift tears open in the sky, a recruit looks up
  const c = cam(tt, 0, 5, [6.5, 1.2, 15.5], [5.4, 1.35, 13.4], [-4, 6.5, -60], [-8, 10, -80], 40, 'io');
  const face = exprT(tt, [[0, 'neutral'], [1.8, 'shock'], [3.6, expr('half_lidded_dry', { browRY: -6, mouth: 'flat' })]]);
  const r = A('rb', 'recruitB', { face, arms: poseT(tt, [[0, 'idle'], [1.8, 'idle'], [2.2, 'hand_to_chest', 'back'], [5, 'hand_to_chest']]), blink: tt > 1.8 && tt < 3 ? 0 : blinkT(tt, 71), look: [-0.6, -0.9], turn: -0.45, tilt: K(tt, [[1.6, 0], [2.2, -8, 'back']]), breath: breath(tt, 6) }, { x: 3.4, z: 5.2, res: 2.4 });
  const rift = K(tt, [[0.6, 0], [3.4, 1]], 'io');
  return { set: 'islandDusk', cam: c, actors: [r], setState: { busParked: [-7, 0, -4], rift }, flash: null,
    overlay: (ctx, W, H) => { const a = K(tt, [[3.0, 0], [3.5, 1]]); if (a <= 0) return; const s = W / 1920; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.font = `${170 * s * (0.9 + 0.1 * E.back(clamp((tt - 3) / 0.5)))}px Lilita`; ctx.lineWidth = 16 * s; ctx.strokeStyle = '#1A1020'; ctx.strokeText(TEASE.big, W * 0.5, H * 0.42); ctx.fillStyle = '#FFD93A'; ctx.fillText(TEASE.big, W * 0.5, H * 0.42);
      ctx.font = `${64 * s}px Lilita`; ctx.lineWidth = 10 * s; ctx.strokeText(TEASE.small, W * 0.5, H * 0.53); ctx.fillStyle = '#FFFFFF'; ctx.fillText(TEASE.small, W * 0.5, H * 0.53); ctx.restore(); } };
}
export function frameAt(T, opts = {}) {
  resetUid(); const sh = SHOTS.find(s => T >= s.t0 && T < s.t1) || SHOTS[SHOTS.length - 1]; const r = sh.fn(T); const f = Math.round(T * FPS);
  const ov = r.overlay; return { ...r, glows: r.glows || [], overlay: (ctx, W, H) => { if (ov) ov(ctx, W, H); badge(ctx, sh.label, f, W, H); } };
}
export const SHOT_LIST = SHOTS.map(({ id, t0, t1, label }) => ({ id, t0, t1, label }));
