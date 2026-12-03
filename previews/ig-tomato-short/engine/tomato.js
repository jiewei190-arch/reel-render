// tomato.js: the "Dull blade vs 24 tomatoes" Short. Vertical 1080x1920, 30 fps, 46 s, loop-clean.
// Everything is a pure function of time T (seconds). Beats:
// - hook 0–4
// - ritual 4–9
// - sharpening 9–26
// - paper test 26–33
// - payoff 33–42
// - bow 42–46
import { clamp, hash, resetUid } from './core.js';
import { expr, POSES } from './rig.js';
import { actor } from './cast.js';
import { K, E, blinkT, darts, exprT, poseT } from './anim.js';
import { BOARD, STONES, PAPER, TUBE } from './kitchen.js';

export const FPS = 30; export const DURATION = 46;
const U = 1.95 / 310; const REG = { full: [-200, -420, 200, 20], bust: [-150, -330, 150, -95] };
const lerp3 = (a, b, e) => a.map((x, i) => x + (b[i] - x) * e);
const cam = (k, p0, p1, l0, l1, fov = 30, ease = 'io3') => { const e = E[ease](clamp(k)); return { p: lerp3(p0, p1, e), l: lerp3(l0, l1, e), fov }; };
const shake = (c, a, t) => (a <= 0 ? c : { ...c, p: [c.p[0] + Math.sin(t * 61) * a * 0.02, c.p[1] + Math.sin(t * 47 + 1) * a * 0.015, c.p[2]], l: [c.l[0] + Math.sin(t * 53 + 2) * a * 0.012, c.l[1] + Math.sin(t * 43 + 3) * a * 0.012, c.l[2]] });
function A(key, name, st, o = {}) { const region = REG[o.reg || 'full']; const r = actor(name, st);
  return { key, region, height: (region[3] - region[1]) * U, res: o.res ?? 2.4, svg: r.svg, anchors: r.anchors, x: o.x || 0, y: o.y ?? (name === 'chef' ? 0.32 : 0.28), z: o.z || 0, scale: o.scale || 1, shadow: o.shadow, tint: o.tint, face: o.face }; }
function life(T, seed, o = {}) { return { blink: blinkT(T, seed), look: o.look ? [o.look[0] + darts(T, seed, 0.08)[0], o.look[1] + darts(T, seed, 0.08)[1]] : darts(T, seed, 0.1), breath: Math.sin(T * 1.8 + seed), tilt: Math.sin(T * 0.9 + seed) * 1.5, tassel: T * 4 }; }
// global continuous state
const edgeAt = (T) => K(T, [[0, 0.04], [9, 0.04], [14.6, 0.3], [20.2, 0.6], [25.5, 1.0], [46, 1.0]]);
const tasukiAt = (T) => (T < 46 - 0.01 ? clamp((T - 5.4) / 1.4) : 0);
const cutAt = (T) => (T < 35.9 ? undefined : T < 39 ? (T - 35.9) * 0.42 : 1.3 + (T - 39));
const CHEF_X = 0.35, CHEF_Z = -0.62, SEN = [-1.75, 0, -1.25];
function chef(T, o = {}) { const st = { ...life(T, 11, o), face: o.face || expr('half_lidded_dry'), arms: o.arms || POSES.hold_prop, tasuki: o.tasuki ?? tasukiAt(T), bite: o.bite, mouth: o.mouth, headY: o.headY, turn: o.turn };
  return A('chef' + (o.reg || ''), 'chef', st, { x: o.x ?? CHEF_X, z: o.z ?? CHEF_Z, reg: o.reg, res: o.res }); }
function sensei(T, o = {}) { const st = { ...life(T, 23, o), face: o.face || expr('half_lidded_dry'), arms: o.arms || POSES.folded_arms, headY: o.headY, mouth: o.mouth, turn: o.turn };
  return A('sen' + (o.reg || ''), 'sensei', st, { x: o.x ?? SEN[0], z: o.z ?? SEN[2], reg: o.reg, res: o.res }); }
// knife helpers (blade along +x from the handle; ry=PI points it -x)
const kOnStone = (i, T, edge) => { const s = STONES[i]; const ph = T * Math.PI * 2 * 1.35; return { p: [s.x + 0.24 + Math.sin(ph) * 0.07, 1.012, 0.1 + Math.cos(ph) * 0.015], r: [-Math.PI / 2 + 0.28, Math.PI, 0.02], edge, glint: edge * 0.25 * Math.max(0, Math.sin(ph * 0.5)) ** 8 }; };
const stoneState = (i, T, k, lab = true) => ({ slurry: STONES.map((_, j) => (j === i ? clamp(k * 3) : j < i ? 0.6 : 0)), sparkle: STONES.map((_, j) => (j === i ? 0.25 + 0.75 * (i / 2) : 0)), labels: STONES.map((_, j) => (j === i && lab ? 1 : 0)) });
// ------------------------------------------------------------------ shots [t0, t1, fn(lt, d, T)]
const SHOTS = [
  // 1 HOOK: the swipe bonks off
  [0, 1.55, (lt, d, T) => { const sw = clamp((T - 0.62) / 0.36); const hx = 1.35 - 0.9 * E.io(sw); const bonk = T > 0.98 ? Math.exp(-(T - 0.98) * 6) : 0;
    return { cam: shake(cam(lt / d, [0.4, 1.5, 2.55], [0.38, 1.46, 2.35], [0.35, 1.2, 0], [0.35, 1.18, 0], 32), bonk * 2, T), actors: [chef(T, { face: T < 1.0 ? expr('teeth_grit') : expr('shock', { mouth: 'round_o' }), arms: [POSES.idle[0], { a: 55 + 30 * (1 - sw), b: 40, hand: 'hold' }] })],
      setState: { knife: { p: [hx, 1.1 + 0.15 * (1 - sw) + bonk * 0.06 * Math.abs(Math.sin(T * 30)), 0.12], r: [0.1, Math.PI, 0.15 * (1 - sw) + bonk * 0.2 * Math.sin(T * 35)], edge: 0.04 }, bonk } }; }],
  [1.55, 2.75, (lt, d, T) => ({ cam: cam(lt / d, [BOARD.x + 0.05, 1.05, 0.95], [BOARD.x + 0.25, 1.05, 0.9], [BOARD.x + 0.1, 0.99, 0.0], [BOARD.x + 0.45, 0.99, 0.0], 24), actors: [], setState: { roll: E.out3(clamp((T - 1.6) / 1.1)), knife: { p: [BOARD.x + 0.75, 1.2, 0.45], r: [0.3, Math.PI, 0.2], edge: 0.04 } } })],
  [2.75, 4.0, (lt, d, T) => { const br = K(T, [[3.0, 0], [3.25, 1]]); return { cam: cam(lt / d, [SEN[0] + 0.05, 1.7, SEN[2] + 2.5], [SEN[0] + 0.02, 1.7, SEN[2] + 2.25], [SEN[0], 1.62, SEN[2]], [SEN[0], 1.63, SEN[2]], 26), dof: 4,
    actors: [sensei(T, { reg: 'bust', res: 5, face: expr('half_lidded_dry', { browRY: -16 * br, browLY: 2 * br }), look: [0.5, 0.1] })] }; }],
  // 2 RITUAL: bite the cord, cross the tasuki, hero pose
  [4.0, 5.4, (lt, d, T) => ({ cam: cam(lt / d, [CHEF_X + 0.1, 1.78, CHEF_Z + 2.5], [CHEF_X + 0.05, 1.78, CHEF_Z + 2.2], [CHEF_X, 1.7, CHEF_Z], [CHEF_X, 1.71, CHEF_Z], 26), dof: 5, speed: 0.6,
    actors: [chef(T, { reg: 'bust', res: 5, bite: 0.5 + 0.5 * Math.sin(T * 6), mouth: 'teeth', face: expr('teeth_grit'), arms: [{ a: 150, b: 40, hand: 'fist' }, { a: 40, b: -150, hand: 'fist' }], tasuki: 0 })] })],
  [5.4, 6.9, (lt, d, T) => ({ cam: cam(lt / d, [CHEF_X, 1.55, CHEF_Z + 3.3], [CHEF_X, 1.52, CHEF_Z + 3.0], [CHEF_X, 1.45, CHEF_Z], [CHEF_X, 1.45, CHEF_Z], 32), speed: 0.9,
    actors: [chef(T, { face: expr('teeth_grit'), bite: T < 6.2 ? 1 : 0, arms: poseT(lt, [[0, [{ a: 120, b: 30, hand: 'fist' }, { a: 20, b: -120, hand: 'fist' }]], [0.8, [{ a: 30, b: -110, hand: 'fist' }, { a: 120, b: 30, hand: 'fist' }]], [1.3, [{ a: 95, b: 0, hand: 'fist' }, { a: 95, b: 0, hand: 'fist' }]]]) })], flash: ['#ffffff', K(T, [[6.75, 0], [6.82, 0.5], [6.9, 0]])] })],
  [6.9, 9.0, (lt, d, T) => { const c = cam(lt / d, [CHEF_X + 0.35, 1.05, CHEF_Z + 3.0], [CHEF_X + 0.25, 1.1, CHEF_Z + 2.7], [CHEF_X, 1.6, CHEF_Z], [CHEF_X, 1.62, CHEF_Z], 34); const g = K(T, [[7.5, 0], [7.7, 1], [8.1, 0]]);
    const ch = chef(T, { face: expr('half_lidded_dry', { mouth: 'flat' }), arms: [POSES.idle[0], { a: 150, b: 10, hand: 'hold' }] }); const h = ch.anchors.handR;
    return { cam: c, actors: [ch, sensei(T, { look: [0.6, 0] })], setState: { knife: { p: [ch.x + h[0] * U, 0.32 - h[1] * U, ch.z + 0.08], r: [0, 0, Math.PI / 2 - 0.15], edge: 0.06, glint: g } } }; }],
  // 3 SHARPENING: 400 / 1000 / 6000. Wide, side and macro shots, with the edge brightening on each stone
  [9.0, 10.8, (lt, d, T) => ({ cam: cam(lt / d, [-0.5, 1.65, 2.6], [-0.6, 1.6, 2.35], [-0.65, 1.2, 0], [-0.7, 1.18, 0], 32), actors: [chef(T, { x: -0.75, face: expr('half_lidded_dry'), arms: [{ a: 40, b: 70, hand: 'palm' }, { a: 45, b: 60, hand: 'hold' }] }), sensei(T, { look: [0.7, 0.2] })], setState: { knife: kOnStone(0, T, edgeAt(T)), ...stoneState(0, T, lt / d) } })],
  [10.8, 12.6, (lt, d, T) => ({ cam: cam(lt / d, [STONES[0].x - 0.75, 1.15, 0.3], [STONES[0].x - 0.65, 1.12, 0.26], [STONES[0].x + 0.08, 0.99, 0.1], [STONES[0].x + 0.08, 0.99, 0.1], 24), actors: [], setState: { knife: kOnStone(0, T, edgeAt(T)), ...stoneState(0, T, 0.4 + lt / d) } })],
  [12.6, 14.6, (lt, d, T) => ({ cam: cam(lt / d, [STONES[0].x + 0.1, 1.25, 0.5], [STONES[0].x + 0.06, 1.22, 0.44], [STONES[0].x + 0.02, 0.99, 0.1], [STONES[0].x + 0.02, 0.99, 0.1], 22), actors: [], setState: { knife: kOnStone(0, T, edgeAt(T)), ...stoneState(0, T, 1, false) } })],
  [14.6, 16.4, (lt, d, T) => ({ cam: cam(lt / d, [STONES[1].x + 0.75, 1.15, 0.3], [STONES[1].x + 0.65, 1.12, 0.26], [STONES[1].x + 0.05, 0.99, 0.1], [STONES[1].x + 0.05, 0.99, 0.1], 24), actors: [], setState: { knife: kOnStone(1, T, edgeAt(T)), ...stoneState(1, T, lt / d) } })],
  [16.4, 18.4, (lt, d, T) => ({ cam: cam(lt / d, [STONES[1].x - 0.04, 1.25, 0.5], [STONES[1].x, 1.22, 0.44], [STONES[1].x + 0.03, 0.99, 0.1], [STONES[1].x + 0.03, 0.99, 0.1], 22), actors: [], setState: { knife: kOnStone(1, T, edgeAt(T)), ...stoneState(1, T, 1, false) } })],
  [18.4, 20.2, (lt, d, T) => ({ cam: cam(lt / d, [-1.1, 1.65, 1.6], [-1.2, 1.65, 1.4], [-1.45, 1.45, -0.8], [-1.5, 1.48, -0.9], 32), actors: [sensei(T, { look: [0.6, 0.3], face: expr('neutral', { browRY: -6 }), headY: Math.max(0, Math.sin((T - 18.9) * 5)) * 4 * (T > 18.9 && T < 19.6 ? 1 : 0) }), chef(T, { x: -0.72, arms: [{ a: 40, b: 70, hand: 'palm' }, { a: 45, b: 60, hand: 'hold' }] })], dof: 3, setState: { knife: kOnStone(1, T, edgeAt(T)), ...stoneState(1, T, 1) } })],
  [20.2, 22.2, (lt, d, T) => ({ cam: cam(lt / d, [STONES[2].x + 0.1, 1.25, 0.5], [STONES[2].x + 0.06, 1.22, 0.44], [STONES[2].x + 0.02, 0.99, 0.1], [STONES[2].x + 0.02, 0.99, 0.1], 22), actors: [], setState: { knife: kOnStone(2, T, edgeAt(T)), ...stoneState(2, T, lt / d, false) } })],
  [22.2, 24.0, (lt, d, T) => ({ cam: cam(lt / d, [STONES[2].x - 0.75, 1.15, 0.3], [STONES[2].x - 0.65, 1.12, 0.26], [STONES[2].x + 0.08, 0.99, 0.1], [STONES[2].x + 0.08, 0.99, 0.1], 24), actors: [], setState: { knife: kOnStone(2, T, edgeAt(T)), ...stoneState(2, T, 1) } })],
  [24.0, 26.0, (lt, d, T) => { const k = lt / d; const g = K(T, [[24.5, 0], [24.8, 1], [25.4, 0.3], [25.7, 1], [26, 0.2]]);
    return { cam: cam(k, [-0.3, 1.32, 1.0], [-0.3, 1.3, 0.85], [-0.3, 1.25, 0.1], [-0.3, 1.25, 0.1], 24), actors: [], setState: { knife: { p: [-0.55, 1.12 + 0.06 * E.out3(clamp(k * 2)), 0.12], r: [0.05, -0.3 + 0.35 * k, 0.35], edge: 1, glint: g }, ...stoneState(2, T, 1), labels: [0, 0, 0] }, flash: ['#fff6e0', g * 0.04] }; }],
  // 4 PAPER TEST: hanging sheet cut into drifting pieces, then the tube splits
  [26.0, 27.6, (lt, d, T) => ({ cam: cam(lt / d, [1.0, 1.55, 2.6], [1.05, 1.52, 2.35], [1.15, 1.35, 0], [1.2, 1.37, 0], 32), actors: [chef(T, { x: 0.9, arms: [POSES.idle[0], { a: 150, b: 10, hand: 'hold' }] })], setState: { knife: { p: [1.25, 1.95, 0.3], r: [0, 0, -2.4], edge: 1 } } })],
  [27.6, 29.6, (lt, d, T) => { const s = clamp((T - 27.82) / 0.16); return { cam: cam(lt / d, [PAPER.x + 0.15, 1.45, 1.05], [PAPER.x + 0.12, 1.43, 0.95], [PAPER.x, 1.4, 0.05], [PAPER.x, 1.4, 0.05], 26), actors: [],
    setState: { paperT: T < 27.9 ? undefined : (T - 27.9) * 0.55, knife: { p: [PAPER.x + 0.35 - 0.7 * s, 1.62 - 0.36 * s, 0.1], r: [0, Math.PI, -0.55], edge: 1, glint: s > 0 && s < 1 ? 1 : 0 } }, flash: ['#ffffff', K(T, [[27.88, 0], [27.92, 0.35], [28.05, 0]])] }; }],
  [29.6, 31.3, (lt, d, T) => { const c = clamp((T - 29.92) / 0.12); return { cam: shake(cam(lt / d, [TUBE.x + 0.08, 1.12, 1.05], [TUBE.x + 0.05, 1.1, 0.95], [TUBE.x, 1.08, 0.12], [TUBE.x, 1.08, 0.12], 26), T > 30.04 ? Math.exp(-(T - 30.04) * 8) * 3 : 0, T), actors: [],
    setState: { paperT: (T - 27.9) * 0.55, tubeT: T < 30.04 ? undefined : (T - 30.04) * 0.75, knife: { p: [TUBE.x - 0.25, 1.5 - 0.45 * E.in2(c), TUBE.z], r: [0, 0, 0], edge: 1 } } }; }],
  [31.3, 33.0, (lt, d, T) => ({ cam: cam(lt / d, [1.3, 1.5, 2.6], [1.25, 1.48, 2.4], [1.35, 1.3, -0.3], [1.35, 1.3, -0.3], 32), actors: [chef(T, { x: 0.95, face: expr('warm_smile', { mouth: 'flat' }) }), sensei(T, { x: 1.95, z: -1.0, face: expr('shock', { mouth: 'closed' }) })], setState: { paperT: (T - 27.9) * 0.55, tubeT: (T - 30.04) * 0.75 } })],
  // 5 PAYOFF: raise, one sweep, freeze, ripple of halves in slow-mo with juice, top-down hero
  [33.0, 34.3, (lt, d, T) => { const ch = chef(T, { face: expr('teeth_grit'), arms: [POSES.idle[0], { a: 150, b: 10, hand: 'hold' }] }); const h = ch.anchors.handR;
    return { cam: cam(lt / d, [BOARD.x, 1.7, 2.3], [BOARD.x, 1.66, 2.05], [BOARD.x, 1.2, 0], [BOARD.x, 1.24, 0], 32), actors: [ch], setState: { knife: { p: [ch.x + h[0] * U, 0.32 - h[1] * U, ch.z + 0.1], r: [0, 0, Math.PI / 2 - 0.2], edge: 1, glint: K(T, [[33.6, 0], [33.8, 1], [34.1, 0]]) } } }; }],
  [34.3, 34.95, (lt, d, T) => { const s = clamp((T - 34.42) / 0.3); return { cam: cam(lt / d, [BOARD.x + 1.0, 1.06, 0.62], [BOARD.x + 0.96, 1.06, 0.6], [BOARD.x - 0.25, 0.99, 0.1], [BOARD.x - 0.25, 0.99, 0.1], 26), actors: [],
    setState: { knife: { p: [BOARD.x + 1.0 - 1.4 * E.io(s), 1.0, 0.12], r: [0.02, Math.PI, 0], edge: 1, glint: s > 0 && s < 1 ? 0.8 : 0 } }, streak: s > 0.05 && s < 1 ? s : 0 }; }],
  [34.95, 35.9, (lt, d, T) => ({ cam: cam(lt / d, [BOARD.x, 1.45, 1.2], [BOARD.x, 1.42, 1.1], [BOARD.x, 0.97, 0.1], [BOARD.x, 0.97, 0.1], 28), actors: [], setState: {} })],
  [35.9, 39.0, (lt, d, T) => ({ cam: cam(lt / d, [BOARD.x - 0.55, 1.1, 0.75], [BOARD.x + 0.55, 1.12, 0.72], [BOARD.x - 0.3, 0.98, 0.08], [BOARD.x + 0.3, 0.98, 0.08], 26, 'sine'), actors: [], setState: { cutT: cutAt(T) } })],
  [39.0, 42.0, (lt, d, T) => { const a = -0.25 + 0.35 * (lt / d); return { cam: { p: [BOARD.x + Math.sin(a) * 0.75, 2.05, BOARD.z + Math.cos(a) * 0.75], l: [BOARD.x, 0.93, BOARD.z], fov: 30 }, actors: [], setState: { cutT: cutAt(T) } }; }],
  // 6 BOW + GLINT → loops to frame 1
  [42.0, 44.2, (lt, d, T) => { const bw = K(T, [[42.25, 0], [42.7, 1], [43.5, 1], [43.9, 0.2]]); return { cam: cam(lt / d, [SEN[0], 1.62, SEN[2] + 3.0], [SEN[0], 1.6, SEN[2] + 2.7], [SEN[0], 1.45, SEN[2]], [SEN[0], 1.46, SEN[2]], 28), dof: 3,
    actors: [sensei(T, { face: expr(bw > 0.3 ? 'eyes_closed' : 'warm_smile', { mouth: 'smile' }), arms: [{ a: 10, b: -132, hand: 'open' }, { a: 10, b: -132, hand: 'open' }], headY: 14 * bw })], setState: { cutT: cutAt(T) } }; }],
  [44.2, 46.0, (lt, d, T) => { const g = K(T, [[44.7, 0], [44.95, 1], [45.4, 0.15]]); const ch = chef(T, { face: expr('half_lidded_dry', { mouth: 'smile' }), arms: [POSES.idle[0], { a: 150, b: 10, hand: 'hold' }] }); const h = ch.anchors.handR;
    return { cam: cam(lt / d, [CHEF_X + 0.15, 1.72, CHEF_Z + 2.4], [CHEF_X + 0.12, 1.7, CHEF_Z + 2.6], [CHEF_X + 0.1, 1.68, CHEF_Z], [CHEF_X + 0.1, 1.64, CHEF_Z], 28), actors: [ch], dof: 4, setState: { cutT: cutAt(T), knife: { p: [ch.x + h[0] * U, 0.32 - h[1] * U, ch.z + 0.1], r: [0, 0, Math.PI / 2 - 0.15], edge: 1, glint: g } } }; }],
];
// ------------------------------------------------------------------ overlays
const CAPS = [[1.45, 3.9, "DOESN'T EVEN CUT."], [4.3, 7.2, 'RITUAL FIRST.'], [9.3, 14.4, 'COARSE…'], [14.8, 20.0, 'MEDIUM…'], [20.4, 25.6, 'MIRROR.'], [26.2, 28.8, 'THE PAPER TEST.'], [33.15, 35.0, 'ONE SWING.'], [42.3, 45.5, 'SENSEI APPROVES.']];
function wrap(ctx, text, maxW) { const ws = text.split(' '), lines = []; let cur = ''; for (const w of ws) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; } if (cur) lines.push(cur); return lines; }
function caption(ctx, W, H, T) { const c = CAPS.find(c => T >= c[0] && T < c[1]); if (!c) return; const u = T - c[0], s = W / 1080; const pop = 1 + 0.14 * (1 - E.out3(clamp(u / 0.14))); const a = clamp(u / 0.05) * (1 - clamp((T - c[1] + 0.12) / 0.12));
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.font = `${100 * s * pop}px Lilita`; const lines = wrap(ctx, c[2], W * 0.84);
  lines.forEach((ln, k) => { const y = H * 0.66 + (k - (lines.length - 1) / 2) * 108 * s; ctx.lineWidth = 20 * s; ctx.strokeStyle = '#140A1A'; ctx.strokeText(ln, W / 2, y); ctx.fillStyle = '#FFD93A'; ctx.fillText(ln, W / 2, y); }); ctx.restore(); }
function hookText(ctx, W, H, T) { const a = T < 2.6 ? 1 : 1 - clamp((T - 2.6) / 0.25); if (a <= 0) return; const s = W / 1080; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const y0 = H * 0.17; ctx.fillStyle = 'rgba(14,10,18,.82)'; ctx.beginPath(); ctx.roundRect(W * 0.05, y0 - 150 * s, W * 0.9, 300 * s, 30 * s); ctx.fill(); ctx.fillStyle = '#FFD93A'; ctx.fillRect(W * 0.05, y0 - 150 * s, 14 * s, 300 * s);
  ctx.font = `${116 * s}px Lilita`; ctx.fillStyle = '#FFFFFF'; ctx.fillText('DULL BLADE', W / 2, y0 - 62 * s); ctx.font = `${70 * s}px Lilita`; ctx.fillStyle = '#FFD93A'; ctx.fillText('vs', W / 2, y0 + 8 * s); ctx.font = `${116 * s}px Lilita`; ctx.fillStyle = '#FF5A3A'; ctx.fillText('24 TOMATOES', W / 2, y0 + 82 * s); ctx.restore(); }
function speedLines(ctx, W, H, T, amt) { if (amt <= 0) return; ctx.save(); for (let i = 0; i < 46; i++) { const an = hash(i, 31) * Math.PI * 2, r0 = W * (0.42 + 0.25 * hash(i, Math.floor(T * 15))), r1 = W * 1.3; ctx.strokeStyle = `rgba(255,255,255,${0.35 * amt * hash(i, 33)})`; ctx.lineWidth = (2 + 8 * hash(i, 34)) * W / 1080;
  ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(an) * r0, H / 2 + Math.sin(an) * r0 * 1.6); ctx.lineTo(W / 2 + Math.cos(an) * r1, H / 2 + Math.sin(an) * r1 * 1.6); ctx.stroke(); } ctx.restore(); }
function streak(ctx, W, H, s) { if (!s) return; ctx.save(); const y = H * 0.5, x1 = W * (1.1 - 1.2 * s); const g = ctx.createLinearGradient(x1, 0, W * 1.2, 0); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(x1, y - 5 * W / 1080, W * 1.2 - x1, 10 * W / 1080); ctx.restore(); }
// ------------------------------------------------------------------ main entry
export function frameAt(T) { resetUid(); let i = SHOTS.findIndex(s => T >= s[0] && T < s[1]); if (i < 0) i = SHOTS.length - 1; const [t0, t1, fn] = SHOTS[i]; const r = fn(T - t0, t1 - t0, T);
  const setState = { cutT: undefined, ...r.setState };
  return { set: 'kitchen', cam: r.cam, actors: r.actors || [], setState, dof: r.dof, flash: r.flash, glows: [], overlay: (ctx, W, H) => {
    speedLines(ctx, W, H, T, r.speed || 0); streak(ctx, W, H, r.streak); hookText(ctx, W, H, T); caption(ctx, W, H, T);
  } }; }
