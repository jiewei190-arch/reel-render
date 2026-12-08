// episode.js — the long-form / Shorts timeline, driven by shot_manifest.json (timed to the real narration) and
// audio/build/words_final.json (Whisper word timings). Everything is a pure function of absolute time A (seconds).
//   player.html?timeline=engine/episode.js                 -> long-form 16:9
//   player.html?timeline=engine/episode.js&vertical=1&short=S01  -> Short S01 (9:16, hook on frame 1, yellow captions)
import { clamp, hash, resetUid } from './core.js';
import { expr, EXPRESSIONS, POSES, VISEMES } from './rig.js';
import { actor2, glider } from './cast.js';
import { K, E, blinkT, darts, exprT, poseT, follow } from './anim.js';
import { makeColdOpen, COLD_END } from './coldopen.js';

const q = new URLSearchParams(location.search);
const MAN = await (await fetch('shot_manifest.json')).json();
const WORDS = await (await fetch('audio/build/words_final.json')).json();
const SHORTS = await (await fetch('shorts.json')).json().catch(() => []);
const PART = q.get('part') ? (await (await fetch('tiktok.json')).json()).find(p => p.id === q.get('part')) : null;
const SHORT = q.get('short') ? SHORTS.find(s => s.id === q.get('short')) : PART;
const SHOTS = MAN.shots;
const PARTS = await (await fetch('tiktok_parts.json')).json().catch(() => []);
// long-form hook v2: chapter cards (0.8 s) at each chapter start after the cold open, and the first shot of a chapter is always an action shot
const CH_FIRST = new Set(SHOTS.map((s, i) => (i > 0 && s.chapter !== SHOTS[i - 1].chapter ? i : -1)).filter(i => i > 0));
const CARDS = SHOTS.filter((s, i) => CH_FIRST.has(i)).map(s => ({ ch: s.chapter, t: Math.max(s.start_s, COLD_END), n: +s.chapter.slice(2), title: (PARTS.find(p => p.ch === s.chapter) || {}).title || '' }));
export const FPS = 30;
export const TOTAL = SHOTS[SHOTS.length - 1].end_s + 0.6;
export const DURATION = SHORT ? SHORT.t1 - SHORT.t0 : TOTAL;
const U = 1.95 / 310;
const REG = { full: [-200, -420, 200, 20], bust: [-150, -330, 150, -95], llama: [-180, -380, 200, 20], glider: [-170, -560, 170, 20], blocky: [-140, -440, 140, 20] };
const NAME = { recruit_a: 'recruitA', recruit_b: 'recruitB', banana: 'banana', knight: 'knight', dj: 'dj', llama: 'llama', host: 'host', agents: 'agent', blocky: 'blocky', crowd: 'recruitB', giant_silhouette: 'dj' };
const FACE = (f) => (EXPRESSIONS[f] ? f : 'neutral');
const POSE = { idle: 'idle', explain_one_hand: 'explain_one_hand', palms_up: 'palms_up', point: 'point', folded_arms: 'folded_arms', hand_to_chest: 'hand_to_chest', hand_to_chin: 'hand_to_chin', raised_power_hand: 'raised_power_hand', seated: 'idle', back_view: 'idle', reaction: 'idle' };
const lerp3 = (a, b, e) => a.map((x, i) => x + (b[i] - x) * e);
const camL = (k, p0, p1, l0, l1, fov = 35, ease = 'io3') => { const e = E[ease](clamp(k)); return { p: lerp3(p0, p1, e), l: lerp3(l0, l1, e), fov }; };
function A(key, name, st, o = {}) { const reg = o.reg || (name === 'llama' ? 'llama' : name === 'blocky' ? 'blocky' : 'full'); const region = REG[reg]; const r = o.svg ? { svg: o.svg } : actor2(name, st);
  return { key, region, height: (region[3] - region[1]) * U, res: o.res ?? 2, svg: r.svg, anchors: r.anchors, x: o.x || 0, y: o.y || 0, z: o.z || 0, scale: o.scale || 1, flip: o.flip, shadowW: o.shadowW, shadow: o.shadow, face: o.face, roll: o.roll, tint: o.tint }; }
// ---------------------------------------------------------------- lip sync from Whisper words (host only)
function wordAt(t) { let lo = 0, hi = WORDS.length - 1; while (lo <= hi) { const m = (lo + hi) >> 1; if (WORDS[m].e < t) lo = m + 1; else if (WORDS[m].s > t) hi = m - 1; else return WORDS[m]; } return null; }
function viseme(t) { const w = wordAt(t); if (!w) return 'closed'; const s = w.w.toLowerCase().replace(/[^a-z]/g, '') || 'a'; const k = clamp((t - w.s) / Math.max(0.05, w.e - w.s)); const ch = s[Math.min(s.length - 1, Math.floor(k * s.length))];
  return VISEMES[{ a: 'AI', e: 'E', i: 'E', y: 'E', o: 'O', u: 'U', w: 'WQ', m: 'MBP', b: 'MBP', p: 'MBP', f: 'FV', v: 'FV', l: 'L', t: 'L', d: 'L', n: 'L', s: 'E', r: 'U' }[ch] || 'L']; }
// ---------------------------------------------------------------- acting for one actor in a shot
function act(name, i, shot, lt, d, A0, extra = {}) {
  const meta = shot.actors[i] || {}; const tgt = FACE(meta.face || 'neutral'); const pose = POSE[meta.pose] || 'idle'; const seed = hash(shot.id.length * 31 + i, A0 | 0) * 1000 | 0;
  const react = 0.18 + hash(seed, 3) * 0.35;   // each actor reacts on its own beat (no synchronised bobbing)
  const face = exprT(lt, [[0, tgt === 'shock' ? 'neutral' : tgt], [react, tgt]], 0.14);
  const pre = POSES[pose] ? [{ ...POSES[pose][0], a: POSES[pose][0].a * 0.6 }, { ...POSES[pose][1], a: POSES[pose][1].a * 0.6, b: (POSES[pose][1].b || 0) - 18 }] : POSES.idle;
  const arms = poseT(lt, [[0, i % 2 ? pose : 'idle'], [react, pre], [react + 0.3, pose, 'back'], [d + 1, pose]]);
  const talking = name === 'host' || extra.talk; const mouth = name === 'host' ? viseme(A0 + lt) : extra.talk ? (Math.floor((A0 + lt) * 9) % 3 ? 'small_open' : 'closed') : undefined;
  const look = extra.look || [0, 0]; const dv = darts(A0 + lt, seed % 97 + 1, 0.12);
  return { face, arms, mouth, blink: blinkT(A0 + lt, seed % 89 + 2), look: [look[0] + dv[0], look[1] + dv[1]], turn: extra.turn ?? 0, breath: Math.sin((A0 + lt) * 1.75 + seed), tilt: Math.sin((A0 + lt) * 0.9 + seed) * 2 + (talking ? Math.sin((A0 + lt) * 3.1) * 1.5 : 0),
    sway: follow(x => Math.sin(x * 1.3 + seed) * 4, A0 + lt), plume: follow(x => Math.sin(x * 1.4 + seed) * 6, A0 + lt), glow: 0.7 + 0.3 * Math.sin((A0 + lt) * 6), bob: Math.abs(Math.sin((A0 + lt) * 3)) * 6, spin: Math.sin((A0 + lt) * 1.2) * 6, tassel: (A0 + lt) * 5, wave: Math.max(0, Math.sin((A0 + lt) * 4)) * (i ? 0.6 : 1), ...extra.st };
}
const names = (shot, fallback) => { const ns = shot.actors.map(a => NAME[a.id]).filter(Boolean); return ns.length ? ns : fallback; };
// ---------------------------------------------------------------- templates
const T = {
  aerial(sh, lt, d, A0, V, sd) { const dir = hash(sd, 1) > 0.5 ? 1 : -1; const k = lt / d; const bx = dir * (-30 + 60 * k), dusk = sh._set === 'island_dusk';
    const c = camL(k, [dir * -48 + (hash(sd, 2) - 0.5) * 20, 52, 36], [dir * 8, 56, 32], [dir * -24, 22, -10], [dir * 22, 20, -12], 42, 'io');
    const gl = []; if (sh.props.includes('glider')) [0.25, 0.5].forEach((tj, i) => { if (k < tj) return; const dd = (k - tj) * d; gl.push(A('gl' + i, 'recruitA', null, { svg: glider(i ? 'banana' : 'recruitA', { face: expr('warm_smile'), sway: Math.sin((A0 + lt) * 2 + i) * 8 }).svg, reg: 'glider', x: bx - dir * (3 + dd * 1.2), y: 33 - dd * 2.4, z: -4 + dd, res: 1.4, shadow: false })); });
    return { set: dusk ? 'islandDusk' : 'islandDay', cam: c, actors: gl, setState: { bus: { p: [bx, 34 + Math.sin(lt) * 0.6, -6], ry: dir > 0 ? 0 : Math.PI }, rift: dusk && sh.fx.includes('rift_crack') ? clamp(k * 1.5) : 0 } }; },
  storm(sh, lt, d, A0, V, sd) { const ns = names(sh, ['recruitA', 'banana']).slice(0, 2); const k = lt / d; const c = camL(k, [0.4, 1.7, 11], [0, 1.5, 8.8], [0, 2.0, -10], [0, 2.4, -10], 38);
    const acts = ns.map((n, i) => A('st' + i, n, act(n, i, sh, lt, d, A0, { look: [i ? -0.7 : 0.8, -0.1], turn: i ? -0.35 : 0.3 }), { x: (i ? 1.3 : -1.1) * (V ? 0.55 : 1) * (ns.length > 1 ? 1 : 0), z: 4 - i * 0.4, res: 2.4 }));
    return { set: 'islandDay', cam: c, actors: acts, setState: { storm: { r: 40 - 22 * k, c: [0, 2], wind: 0.8 } }, flash: ['#3a0a6a', 0.12] }; },
  two(sh, lt, d, A0, V, sd) { const ns = names(sh, ['recruitA', 'recruitB']).slice(0, 2); if (ns.length < 2) ns.push(ns[0] === 'banana' ? 'knight' : 'banana'); const k = lt / d, sx = V ? 0.6 : 1; const dusk = sh._set === 'island_dusk';
    const v = hash(sd, 4); const c = v < 0.33 ? camL(k, [-0.3, 1.55, 11.6], [-0.4, 1.55, 10.6], [-0.2, 1.35, 6], [-0.3, 1.38, 6], 32) : v < 0.66 ? camL(k, [2.6, 1.7, 11], [1.6, 1.6, 10.8], [0, 1.4, 6], [0, 1.4, 6], 33, 'sine') : camL(k, [-2.2, 1.2, 10.8], [-1.4, 1.35, 11.2], [0, 1.6, 6], [0, 1.5, 6], 34, 'sine');
    const talker = Math.floor(lt / 1.6) % 2;
    const acts = ns.map((n, i) => A('tw' + i, n, act(n, i, sh, lt, d, A0, { look: [i ? -0.85 : 0.85, 0], turn: i ? -0.4 : 0.4, talk: i === talker && n !== 'host' && !['shock', 'eyes_closed'].includes(sh.actors[i]?.face) }), { x: (i ? 1.25 : -1.25) * sx, z: 6, res: 2.6 }));
    return { set: dusk ? 'islandDusk' : 'islandDay', cam: c, actors: acts, setState: { rift: dusk ? 0.6 : 0, busParked: dusk ? [-7, 0, -4] : null } }; },
  single(sh, lt, d, A0, V, sd) { const n = names(sh, ['recruitA'])[0]; const k = lt / d; const dusk = sh._set === 'island_dusk'; const side = hash(sd, 5) > 0.5 ? 1 : -1;
    const c = camL(k, [side * 0.8, 1.5, 10.2], [side * 0.3, 1.55, 9.0], [0, 1.4, 6], [0, 1.45, 6], 30, 'io');
    const extra = sh.props.includes('cube') ? { cube: [side * -3, 6, -2] } : {};
    return { set: dusk ? 'islandDusk' : 'islandDay', cam: c, actors: [A('sg', n, act(n, 0, sh, lt, d, A0, { look: [0, 0], turn: -side * 0.2 }), { x: 0, z: 6, res: 2.8 })], setState: { ...extra, rift: dusk ? 0.5 : 0, busParked: dusk ? [-7, 0, -4] : null } }; },
  close(sh, lt, d, A0, V, sd) { const n = names(sh, ['recruitA'])[0]; const k = lt / d; const dusk = sh._set === 'island_dusk'; const side = hash(sd, 6) > 0.5 ? 1 : -1;
    const c = camL(k, [side * 0.55, 1.64, 8.9], [side * 0.45, 1.62, 8.55], [0, 1.6, 6], [0, 1.62, 6], 30);
    return { set: dusk ? 'islandDusk' : 'islandDay', cam: c, actors: [A('cl', n, act(n, 0, sh, lt, d, A0, { look: [-side * 0.4, 0], turn: -side * 0.15 }), { x: 0, z: 6, res: 6.5, reg: 'bust' })], dof: 5 }; },
  prop(sh, lt, d, A0, V, sd) { const k = lt / d; const rocket = sh.props.includes('rocket') || sh._set === 'rocket_launch'; const n = names(sh, ['recruitB'])[0]; const a0 = hash(sd, 7) * 6;
    const ang = a0 + k * 0.5, R = 14; const c = { p: [Math.sin(ang) * R, 2.2 + k * 1.5, Math.cos(ang) * R], l: [0, rocket ? 6 + k * 10 : 6, -2], fov: 40 };
    const st = rocket ? { rocket: { p: [0, Math.max(0, (k - 0.25) * 30 * (k - 0.25)), -2], fire: k > 0.15 } } : { cube: [0, 6 + Math.sin(lt) * 0.3, -2] };
    const ax = Math.sin(ang) * 6, az = Math.cos(ang) * 6;
    return { set: sh._set === 'island_dusk' ? 'islandDusk' : 'islandDay', cam: c, actors: [A('pr', n, act(n, 0, sh, lt, d, A0, { look: [0, -0.9], st: { face: expr('shock') } }), { x: ax, z: az, res: 2.4 })], setState: st, flash: rocket && k > 0.15 ? ['#fff0d0', 0.08 * Math.sin(lt * 20) ** 2] : null }; },
  blackhole(sh, lt, d, A0, V, sd) { const k = lt / d; const c = camL(k, [2 + hash(sd, 8) * 4 - 2, 7, 26], [0, 5, 12], [0, 4, -30], [0, 4, -30], 42); c.roll = Math.sin(lt * 0.6) * 0.03;
    const n = names(sh, ['llama'])[0]; const kk = E.in2(clamp(k)); const x = -7 + 6 * kk, y = 5.4 - 1.2 * kk, z = 2 - 18 * kk;
    return { set: 'blackhole', cam: c, actors: [A('bh', n, { ...act(n, 0, sh, lt, d, A0, { st: { face: expr('shock') } }), spin: lt * 70 }, { x, y, z, scale: 0.9, res: 1.8, shadow: false, roll: n === 'llama' ? 0 : lt * 0.8 })], setState: {} }; },
  concert(sh, lt, d, A0, V, sd) { const k = lt / d; const giant = sh.actors.some(a => a.id === 'giant_silhouette'); const c = camL(k, [-3 + hash(sd, 9) * 6, 2.4, 22], [2, 8, 17], [0, 4.5, -10], [0, 7, -14], 40, 'io');
    const beat = (x, ph) => Math.abs(Math.sin((x * 2 + ph) * Math.PI)) * 0.28; const ns = ['recruitA', 'recruitB', 'banana', 'knight', 'llama', 'recruitB', 'recruitA', 'knight', 'banana', 'recruitA', 'llama', 'recruitB'];
    const crowd = ns.map((n, i) => { const row = Math.floor(i / 6), x = -9 + (i % 6) * 3.6 + (row % 2) * 1.8, z = 1 + row * 3; return A('cr' + i, n, n === 'llama' ? {} : { face: expr(i % 3 ? 'warm_smile' : 'shock', { mouth: i % 2 ? 'grin' : 'wide_open' }), arms: i % 2 ? POSES.hands_up_shock : POSES.raised_power_hand, look: [0, -0.6] }, { x: x * (V ? 0.6 : 1), y: beat(A0 + lt, i * 0.13), z, res: 0.9, scale: n === 'llama' ? 0.8 : 1 }); });
    const dj = A('dj', 'dj', { ...act('dj', 0, sh, lt, d, A0, { st: { face: expr(giant ? 'half_lidded_dry' : 'warm_smile', { mouth: 'grin' }) } }), arms: poseT(lt, [[0, 'palms_up'], [0.8, 'hands_up_shock', 'back'], [d, 'hands_up_shock']]), headY: -Math.abs(Math.sin((A0 + lt) * Math.PI * 2)) * 6 }, { x: 0, y: 1.6, z: -15.5, scale: giant ? 7.5 : 5.6, res: 1.4, tint: giant ? '#6a5aa8' : '#ffffff' });
    return { set: 'concert', cam: c, actors: [dj, ...crowd] }; },
  space(sh, lt, d, A0, V, sd) { const k = lt / d; const c = camL(k, [0, 3, 30], [3, 5, 22], [0, 10, -30], [0, 12, -30], 44, 'io');
    const g = A('gi', 'dj', { ...act('dj', 0, sh, lt, d, A0, { st: { face: expr('angry') } }), glow: 1 }, { x: 0, y: -6, z: -34, scale: 9, res: 1.2, tint: '#7a5ad8', shadow: false });
    const ns = names(sh, ['recruitA', 'banana']).filter(n => n !== 'dj').slice(0, 2); const fl = ns.map((n, i) => A('sp' + i, n, act(n, i, sh, lt, d, A0, { st: { face: expr('shock') }, look: [0, -0.8] }), { x: (i ? 2 : -2) * (V ? 0.6 : 1), y: 4 + Math.sin(lt + i) * 0.4, z: 6, res: 2, shadow: false, roll: Math.sin(lt + i) * 0.1 }));
    return { set: 'blackhole', cam: c, actors: [g, ...fl], setState: { hole: false } }; },
  studio(sh, lt, d, A0, V, sd) { const k = lt / d; const ns = names(sh, ['host']); const guest = ns.find(n => n !== 'host'); const v = hash(sd, 10);
    const c = v < 0.5 ? camL(k, [0.4, 1.6, 8.6], [0.1, 1.58, 7.6], [guest ? 0.6 : 0, 1.45, 0], [guest ? 0.6 : 0, 1.48, 0], 32) : camL(k, [-1.6, 1.4, 7.4], [-1.2, 1.45, 7.0], [0, 1.6, 0], [0, 1.6, 0], 30, 'sine');
    const acts = [A('ho', 'host', act('host', 0, { ...sh, actors: [{ face: 'warm_smile', pose: sh.actors[0]?.pose || 'explain_one_hand' }] }, lt, d, A0, { look: [0.1, 0], turn: guest ? 0.25 : 0 }), { x: guest ? -0.4 * (V ? 0.6 : 1) : 0, z: 0, res: 2.6 })];
    if (guest) acts.push(A('gu', guest, act(guest, 1, sh, lt, d, A0, { look: [-0.8, 0], turn: -0.4 }), { x: 1.6 * (V ? 0.6 : 1), z: -0.6, res: 2.6 }));
    return { set: 'studio', cam: c, actors: acts }; },
  fort(sh, lt, d, A0, V, sd) { const k = lt / d; const c = camL(k, [3, 2.2, 13], [1.5, 2.0, 11], [0, 1.6, 0], [0, 1.7, 0], 38);
    const ns = names(sh, ['recruitA', 'recruitB']).slice(0, 2); const acts = ns.map((n, i) => A('fo' + i, n, act(n, i, sh, lt, d, A0, { look: [0, -0.2], turn: i ? -0.3 : 0.3, st: { arms: POSES.raised_power_hand } }), { x: (i ? 1.2 : -1.2) * (V ? 0.6 : 1), z: 4, res: 2.4 }));
    for (let i = 0; i < 4; i++) acts.push(A('hk' + i, 'husk', { face: expr('half_lidded_dry', { mouth: 'small_open' }), arms: [{ a: 80, b: 0, hand: 'open' }, { a: 75, b: 6, hand: 'open' }], blink: blinkT(A0 + lt, 90 + i), headX: Math.sin((A0 + lt) * 2 + i) * 6 }, { x: -6 + i * 4, z: -9 + Math.sin(i) + k * 1.2, res: 1.2 }));
    return { set: 'islandDusk', cam: c, actors: acts, setState: { fort: true } }; },
};
// variety: never hold the same template for 3 shots in a row — rotate to a motivated alternate composition
const ALT = { blackhole: ['close', 'studio', 'blackhole', 'two'], aerial: ['single', 'aerial', 'two'], concert: ['two', 'concert', 'close'], space: ['close', 'space', 'studio'], studio: ['close', 'studio', 'two'], two: ['close', 'two', 'single'], single: ['two', 'close', 'single'], close: ['two', 'single'], storm: ['close', 'storm'], prop: ['single', 'prop'], fort: ['close', 'fort'] };
const STATIC = ['single', 'close', 'two', 'studio'];
const TPL = []; function tplFor(i) { if (TPL[i]) return TPL[i]; let t = template(SHOTS[i]); if (!SHORT && CH_FIRST.has(i) && STATIC.includes(t)) { SHOTS[i]._set = SHOTS[i]._set === 'island_dusk' ? 'island_dusk' : 'island_day'; t = 'aerial'; } if (i >= 2 && tplFor(i - 1) === t && tplFor(i - 2) === t) { const alts = ALT[t] || ['two']; t = alts[i % alts.length]; if (t === tplFor(i - 1)) t = alts[(i + 1) % alts.length]; } return (TPL[i] = t); }
function template(sh) {
  const s = sh.set.id, fr = sh.camera.framing, n = sh.actors.length; sh._set = s;
  if (s === 'black_hole') return 'blackhole'; if (s === 'concert_stage') return 'concert'; if (s === 'cosmos') return 'space';
  if (['lobby_hangar', 'office_studio', 'store_courtroom'].includes(s)) return 'studio'; if (s === 'save_the_world_fort') return 'fort'; if (s === 'rocket_launch') return 'prop';
  if (sh.props.includes('storm_wall') && fr !== 'close_up') return 'storm'; if ((sh.props.includes('cube') || sh.props.includes('rocket')) && fr !== 'close_up') return 'prop';
  if (sh.props.includes('flying_bus') || fr === 'wide_establish' || n === 0) return n === 0 && fr === 'close_up' ? 'studio' : 'aerial';
  if (fr === 'close_up' || fr === 'reaction_close') return 'close'; if (n >= 2 || fr === 'medium_two_shot') return 'two'; return 'single';
}
// ---------------------------------------------------------------- overlays
const YEARS = { seventeen: 2017, eighteen: 2018, nineteen: 2019, twenty: 2020, 'twenty one': 2021, 'twenty two': 2022, 'twenty three': 2023, 'twenty four': 2024, 'twenty five': 2025, 'twenty six': 2026 };
function yearIn(text) { const m = text.toLowerCase().match(/twenty (twenty (one|two|three|four|five|six)|twenty|seventeen|eighteen|nineteen)/); if (!m) return null; return YEARS[m[1].replace(/^twenty /, '')] || (m[1] === 'twenty' ? 2020 : null); }
function pill(ctx, text, x, y, a, W) { if (a <= 0) return; const s = W / 1920 * (W < 1200 ? 1.6 : 1); ctx.save(); ctx.globalAlpha = a; ctx.font = `${56 * s}px Lilita`; const w = ctx.measureText(text).width + 70 * s; ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.roundRect(x - w / 2 + 5 * s, y - 40 * s + 7 * s, w, 84 * s, 18 * s); ctx.fill(); ctx.fillStyle = '#FFF6E6'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 40 * s, w, 84 * s, 18 * s); ctx.fill(); ctx.fillStyle = '#E0463A'; ctx.beginPath(); ctx.arc(x - w / 2 + 30 * s, y + 2 * s, 8 * s, 0, 7); ctx.fill(); ctx.fillStyle = '#2A2028'; ctx.textBaseline = 'middle'; ctx.fillText(text, x - w / 2 + 48 * s, y + 4 * s); ctx.restore(); }
function wrap(ctx, text, maxW) { const ws = text.split(' '), lines = []; let cur = ''; for (const w of ws) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; } if (cur) lines.push(cur); return lines; }
function captions(ctx, A0, W, H, t0, t1) {   // yellow word captions (Shorts), 1–3 words per group, inside the 9:16 safe zone
  const ws = []; for (const w of WORDS) { if (w.s < t0 - 0.01 || w.e > t1 + 0.3) continue; if (ws.length && /^[^A-Za-z0-9]/.test(w.w)) { const p = ws[ws.length - 1]; ws[ws.length - 1] = { ...p, w: p.w + w.w, e: w.e }; } else ws.push({ ...w }); } const groups = []; let g = [];
  for (const w of ws) { g.push(w); if (g.length >= 3 || /[.,?!;:]$/.test(w.w)) { groups.push(g); g = []; } } if (g.length) groups.push(g);
  const i = groups.findIndex((gr, k) => A0 >= gr[0].s - 0.05 && A0 < (groups[k + 1] ? groups[k + 1][0].s - 0.05 : gr[gr.length - 1].e + 0.4)); if (i < 0) return;
  const gr = groups[i], txt = gr.map(w => w.w).join(' ').toUpperCase().replace(/[.,;:]$/, ''); const pop = 1 + 0.12 * (1 - E.out3(clamp((A0 - gr[0].s + 0.05) / 0.12)));
  const s = W / 1080; ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.font = `${96 * s * pop}px Lilita`; const lines = wrap(ctx, txt, W * 0.84);
  lines.forEach((ln, k) => { const y = H * 0.64 + (k - (lines.length - 1) / 2) * 104 * s; ctx.lineWidth = 18 * s; ctx.strokeStyle = '#140A1A'; ctx.strokeText(ln, W / 2, y); ctx.fillStyle = '#FFD93A'; ctx.fillText(ln, W / 2, y); }); ctx.restore(); }
function hook(ctx, text, a, W, H) { if (a <= 0) return; const s = W / 1080; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `${92 * s}px Lilita`; const lines = wrap(ctx, text, W * 0.82); const lh = 104 * s, h = lines.length * lh + 60 * s, y0 = H * 0.22 - h / 2;
  ctx.fillStyle = 'rgba(20,10,26,.78)'; ctx.beginPath(); ctx.roundRect(W * 0.06, y0, W * 0.88, h, 28 * s); ctx.fill(); ctx.fillStyle = '#FFD93A'; ctx.fillRect(W * 0.06, y0, 14 * s, h);
  lines.forEach((ln, k) => { ctx.fillStyle = '#FFFFFF'; ctx.fillText(ln, W / 2, y0 + 30 * s + lh * (k + 0.5)); }); ctx.restore(); }
function partTag(ctx, n, W, H, a = 1) { const s = W / 1080; ctx.save(); ctx.globalAlpha = a; ctx.font = `${58 * s}px Lilita`; const t = `PART ${n}`; const w = ctx.measureText(t).width + 56 * s; ctx.fillStyle = '#FFD93A'; ctx.beginPath(); ctx.roundRect(W - w - 40 * s, 120 * s, w, 84 * s, 18 * s); ctx.fill(); ctx.fillStyle = '#140A1A'; ctx.textBaseline = 'middle'; ctx.fillText(t, W - w - 12 * s, 164 * s); ctx.restore(); }
function endCard(ctx, a, W, H, next) { if (a <= 0) return; const s = W / 1080; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(14,8,22,.86)'; ctx.fillRect(0, 0, W, H); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FFD93A'; ctx.font = `${110 * s}px Lilita`; ctx.fillText(next ? 'PART ' + next + ' NEXT' : 'THE END?', W / 2, H * 0.42); ctx.fillStyle = '#FFFFFF'; ctx.font = `${60 * s}px Lilita`; ctx.fillText(next ? 'follow for the next drop' : 'thanks for watching', W / 2, H * 0.52); ctx.restore(); }
function chapterCard(ctx, W, H, c, lt) { const s = W / 1920, a = K(lt, [[0, 0], [0.1, 1], [0.68, 1], [0.8, 0]]); if (a <= 0) return; const slide = (1 - E.out3(clamp(lt / 0.16))) * -W * 0.6 + E.in2(clamp((lt - 0.66) / 0.14)) * W * 0.6;
  ctx.save(); ctx.translate(slide, 0); ctx.globalAlpha = a; const y = H * 0.66, h = 170 * s; ctx.fillStyle = 'rgba(20,10,26,.86)'; ctx.beginPath(); ctx.moveTo(0, y - h / 2); ctx.lineTo(W * 0.74, y - h / 2); ctx.lineTo(W * 0.7, y + h / 2); ctx.lineTo(0, y + h / 2); ctx.fill();
  ctx.fillStyle = '#FFD93A'; ctx.fillRect(0, y - h / 2, W * 0.012, h); ctx.textBaseline = 'middle'; ctx.font = `${150 * s}px Lilita`; ctx.fillStyle = '#FFD93A'; ctx.fillText(String(c.n).padStart(2, '0'), 70 * s, y + 8 * s);
  ctx.font = `${72 * s}px Lilita`; ctx.fillStyle = '#FFFFFF'; ctx.fillText(c.title, 300 * s, y + 4 * s); ctx.restore(); }
const CO = makeColdOpen({ A, act, camL, T });
// ---------------------------------------------------------------- main entry
export function frameAt(Tloc, { V } = {}) {
  resetUid(); const A0abs = SHORT ? SHORT.t0 + Tloc : Tloc; if (!SHORT && A0abs < COLD_END) return CO.frame(A0abs, V); let i = SHOTS.findIndex(s => A0abs >= s.start_s && A0abs < s.end_s); if (i < 0) i = A0abs < SHOTS[0].start_s ? 0 : SHOTS.length - 1;
  const sh = SHOTS[i]; const lt = A0abs - sh.start_s, d = Math.max(0.5, sh.end_s - sh.start_s); const tp = tplFor(i); const r = T[tp](sh, lt, d, sh.start_s, V, i * 7 + 3);
  const yr = yearIn(sh.narration); const W = V ? 1080 : 1920;
  return { ...r, glows: r.glows || [], overlay: (ctx, W, H) => {
    if (!SHORT) { const c = CARDS.find(c => A0abs >= c.t && A0abs < c.t + 0.8); if (c) chapterCard(ctx, W, H, c, A0abs - c.t); }
    if (yr) pill(ctx, String(yr), V ? W / 2 : W * 0.14, V ? H * 0.12 : H * 0.12, K(lt, [[0.1, 0], [0.35, 1], [Math.max(0.4, d - 0.3), 1], [d, 0]]), W);
    if (SHORT && V) { captions(ctx, A0abs, W, H, SHORT.t0, SHORT.t1); if (SHORT.hook) hook(ctx, SHORT.hook, Tloc < 2.2 ? 1 : K(Tloc, [[2.2, 1], [2.5, 0]]), W, H); if (SHORT.part) { partTag(ctx, SHORT.part, W, H); endCard(ctx, K(Tloc, [[DURATION - 1.6, 0], [DURATION - 1.3, 1]]), W, H, SHORT.next); } }
  } };
}
export const PLAN = () => SHOTS.map((s, i) => ({ id: s.id, t0: s.start_s, t1: s.end_s, tpl: tplFor(i) }));
