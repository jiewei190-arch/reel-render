// shared helpers for the Frank Hayes Short (underscore = not auto-loaded). Sets, horse and silks live in the kit (kits/toon3d).
import { wordTime, E, clamp, ease, prog, lerp, text, alpha } from '/engine/core.js';
import { toonStage } from '/kits/toon3d/toon.js';
import { bean, POSE, EXPR, addPose, mixPose } from '/kits/toon3d/rig.js';
import { horse } from '/kits/toon3d/animals.js';
import { SETS } from '/kits/toon3d/sets.js';
import { sunnySky } from '/kits/toon3d/sky.js';

// shot-local time of a spoken word (first match at/after the shot start); fb if not found
export const at = (info, word, fb = 0) => { const g = wordTime(word, info.shot.start - 0.1); return g == null ? fb : g - info.shot.start; };

// FRANK: an original bean. Racing silks (red with a gold band + diamonds) and a red/gold jockey cap; work clothes in the stable.
export const SILK = { main: '#c8322a', stripe: '#f2c230' };
export const frank = (o = {}) => bean({ name: 'Frank', outfit: 'silks', colors: { ...SILK }, head: 'jockey', headColor: SILK.main, headColor2: SILK.stripe, skin: 'fair', hair: 'bowl', hairColor: '#5a3a22', seed: 41, scale: 0.8, ...o });
export const frankWork = (o = {}) => bean({ name: 'Frank', outfit: 'tee', colors: { main: '#8a9aa6', legsTop: '#6a5a48' }, head: 'flatcap', headColor: '#7a6a58', skin: 'fair', hair: 'bowl', hairColor: '#5a3a22', seed: 41, scale: 0.86, ...o });
const RIVAL = [{ main: '#2f5fa8', stripe: '#f4f0e6' }, { main: '#3f7a4a', stripe: '#f4f0e6' }, { main: '#6a3a7a', stripe: '#f2c230' }];
export const rival = (i = 0, o = {}) => bean({ name: 'Rival', outfit: 'silks', colors: RIVAL[i % 3], head: 'jockey', headColor: RIVAL[i % 3].main, headColor2: RIVAL[i % 3].stripe, skin: ['tan', 'light', 'olive'][i % 3], hair: 'bowl', hairColor: '#2a1a12', seed: 60 + i, scale: 0.8, ...o });
export const official = (i = 0, o = {}) => bean({ name: 'Official', outfit: 'uniform', colors: { main: ['#3a3a44', '#4a3e36'][i % 2], legsTop: '#2e2e36', trim: '#d8b04a' }, head: 'bowler', headColor: '#2a2428', skin: ['light', 'tan'][i % 2], hair: 'bald', moustache: i === 0 ? '#5a4a3a' : false, seed: 80 + i, ...o });
export const trainer = (i = 0, o = {}) => bean({ name: 'Trainer', outfit: 'tee', colors: { main: ['#a8643a', '#4a6a8a'][i % 2], legsTop: '#4a4038' }, head: 'flatcap', headColor: ['#5a4a3a', '#3a3a3a'][i % 2], skin: ['tan', 'brown'][i % 2], hair: 'bald', seed: 90 + i, ...o });

// SWEET KISS: a chestnut mare with a white blaze, red saddle cloth (number 4). Rivals: bay / dark / grey.
export const sweetKiss = (o = {}) => horse({ seed: 3, coat: '#9a5a30', mane: '#3a2216', saddle: true, cloth: SILK.main, clothTrim: SILK.stripe, number: '4', scale: 1.12, ...o });
const RH = [{ coat: '#5a3424', mane: '#1e1412', socks: [0, 0, 1, 0], blaze: false }, { coat: '#3a302e', mane: '#1a1414', socks: [0, 1, 0, 0], blaze: true }, { coat: '#a8a49c', mane: '#5a5650', socks: [0, 0, 0, 0], blaze: false }];
export const rivalHorse = (i = 0, o = {}) => horse({ seed: 10 + i, ...RH[i % 3], saddle: true, cloth: RIVAL[i % 3].main, clothTrim: RIVAL[i % 3].stripe, number: String([7, 2, 9][i % 3]), scale: 1.12, ...o });
// mount a jockey on a horse (the bean rides the saddle's gallop bob)
export function mount(h, rider) { h.seat.add(rider); rider.position.set(0, 0, 0); rider.children.forEach(c => { if (c.geometry?.type === 'PlaneGeometry') c.visible = false; }); return rider; }
// riding pose: crouch + a bounce in time with the gallop; k = 0 alert .. 1 slumped (limp, eyes shut)
export function ridePose(t, gallop = 1, k = 0, speed = 2.1) { const w = t * speed * Math.PI * 2; const b = Math.sin(w * 1 + 1.2) * 0.05 * gallop;
  return addPose(mixPose(POSE.ride, POSE.slumped, k), { bob: b, lean: Math.sin(w + 0.4) * 0.05 * gallop * (1 - k * 0.5), headNod: Math.sin(w + 0.9) * 0.08 * gallop, armL: [Math.sin(w) * 0.12 * gallop * (1 - k), 0, 0], armR: [Math.sin(w) * 0.12 * gallop * (1 - k), 0, 0] }); }

// the sunny course: stage + racetrack set + sky dome. o: { fov, finishX, jumps, nearRail, circle, board, target, shadowSize }
export function course(T, o = {}) { const st = toonStage(T, { light: 'sunny', fov: o.fov || 40, shadowSize: o.shadowSize || 10, target: o.target || [0, 0, 0], shadowMap: 2048 });
  const set = SETS.racetrack(st, { finishX: o.finishX ?? 0, jumps: o.jumps || [], nearRail: o.nearRail ?? true, circle: o.circle || null, board: o.board || null, standX: o.standX ?? o.finishX ?? 0, stand: o.stand ?? true });
  const sky = sunnySky(st, { clouds: 10, seed: o.seed || 4 }); return { stage: st, set, sky }; }
// keep the key light's shadow box centred on the action as the camera tracks (horses travel far)
export function followLight(st, x, z = 0) { const k = st.key, tg = k.target.position; const dx = x - tg.x, dz = z - tg.z; tg.x += dx; tg.z += dz; k.position.x += dx; k.position.z += dz; }

// the hook title (frame 1): two lines, big, upper third, readable on a phone
export function hookTitle(g, gt, o = {}) { const a = o.a ?? 1; if (a <= 0) return; const L = ['WON THE RACE.', 'ALREADY DEAD.']; g.save(); g.globalAlpha = a;
  L.forEach((l, i) => { const y = E.H * (0.155 + i * 0.075); g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 24; g.shadowOffsetY = 8; text(g, l, E.W / 2, y, { size: 118, color: '#000', stroke: 26, strokeColor: '#141014', weight: 700 }); g.restore();
    text(g, l, E.W / 2, y, { size: 118, color: i === 1 ? '#ffd25a' : '#ffffff', stroke: 26, strokeColor: '#141014', weight: 700 }); }); g.restore(); }
