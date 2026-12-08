// shared helpers for "The Town That Couldn't Stop Dancing (1518)". Underscore = not auto-loaded; shot files import it.
import { E, wordTime, text, ease, prog, clamp, FONTS } from '/engine/core.js';
import { THREE, toonStage } from '/kits/toon3d/toon.js';
import { bean, POSE, walk, mixPose, addPose, idle } from '/kits/toon3d/rig.js';
import { sunnySky } from '/kits/toon3d/sky.js';
import { SETS } from '/kits/toon3d/sets.js';
import { MP, timeOfDay } from '/kits/toon3d/medieval.js';   // registers SETS.medievalSquare / councilRoom / countryRoad
import { drawInsert, INK } from '/kits/toon3d/insert.js';
export { THREE, MP, timeOfDay };

// local time (s into the shot) when `word` is spoken
export const at = (info, word, fb = 0, nth = 1) => { let after = info.shot.start - 0.1, g = null; for (let i = 0; i < nth; i++) { g = wordTime(word, after); if (g == null) return fb; after = g + 0.05; } return g - info.shot.start; };

// ---------- cast (original designs) ----------
const SK = ['fair', 'light', 'tan', 'olive', 'fair', 'brown', 'light'];
const HAIRC = ['#3a2618', '#6a4428', '#8a5a2a', '#2a1a12', '#b08a50', '#5a3a22'];
// the first dancer: dusty-red dress (robe), cream linen hood
export const dancer = (o = {}) => bean({ name: 'Dancer', outfit: 'robe', colors: { main: '#b04a36', trim: '#8a3628', legs: '#5a3226', feet: '#4a2c1c' }, skin: 'fair', hair: 'bun', hairColor: '#6a4428', head: 'hood', headColor: '#efe4cc', seed: 21, ...o });
const DRESS = ['#3f6a8a', '#6a7a3a', '#8a5a7a', '#b5843a', '#5a6a8a', '#7a4a3a', '#4a7a6a', '#9a6a4a'];
// townsfolk i: alternating men (tunic + dark hose) and women (dress + hood)
export function folk(i, o = {}) {
  const woman = i % 2 === 1, c = DRESS[i % DRESS.length];
  if (woman) return bean({ name: 'Townswoman', outfit: 'robe', colors: { main: c, trim: shade(c, -0.12), legs: shade(c, -0.3), feet: '#4a2c1c' }, skin: SK[i % SK.length], hair: i % 4 === 1 ? 'bun' : 'long', hairColor: HAIRC[i % HAIRC.length], head: i % 3 === 0 ? 'none' : 'hood', headColor: ['#efe4cc', '#d8c8a8', '#e8dcc0'][i % 3], seed: 40 + i, ...o });
  return bean({ name: 'Townsman', outfit: 'tunic', colors: { main: c, legs: ['#4a3a2e', '#3a3a4a', '#5a4632'][i % 3], feet: '#3a2618', belt: '#3a2618' }, skin: SK[i % SK.length], hair: ['bowl', 'curly', 'messy', 'horseshoe', 'swoop'][i % 5], hairColor: HAIRC[(i + 2) % HAIRC.length], beard: i % 4 === 2, beardColor: HAIRC[(i + 2) % HAIRC.length], head: i % 6 === 4 ? 'cap' : 'none', headColor: '#6a3a2a', seed: 60 + i, ...o });
}
export const councillor = (i = 0, o = {}) => bean({ name: 'Councillor', outfit: 'robe', colors: { main: ['#2e3f5e', '#3e5a3a', '#6a2a32'][i % 3], trim: '#c9a14a', legs: '#2a2226', feet: '#2a1a12' }, skin: ['light', 'fair', 'tan'][i % 3], hair: ['horseshoe', 'bald', 'swoop'][i % 3], hairColor: ['#9a948c', '#5a3a22', '#3a2618'][i % 3], beard: i === 1, beardColor: '#8a7a6a', seed: 90 + i, ...o });
export const musician = (i = 0, o = {}) => bean({ name: 'Musician', outfit: 'tunic', colors: { main: ['#d9a21b', '#3f8a6a'][i % 2], legs: ['#a3352b', '#3a3a4a'][i % 2], feet: '#3a2618' }, skin: ['olive', 'fair'][i % 2], hair: ['curly', 'bowl'][i % 2], hairColor: '#3a2618', head: 'cap', headColor: ['#a3352b', '#d9a21b'][i % 2], seed: 120 + i, ...o });
export const crier = (o = {}) => bean({ name: 'Crier', outfit: 'tunic', colors: { main: '#a3352b', legs: '#f0e4c8', feet: '#3a2618', belt: '#d4a73a' }, skin: 'light', hair: 'swoop', hairColor: '#5a3a22', head: 'cap', headColor: '#2e3f5e', seed: 130, ...o });
function shade(hex, k) { const c = new THREE.Color(hex); c.lerp(new THREE.Color(k < 0 ? 0 : 0xffffff), Math.abs(k)); return '#' + c.getHexString(); }

// ---------- dance: stepping in place at double walk speed, arms up and swaying ----------
// dance(t, { speed, amp, arms 0..1 (0 = walk arms, 1 = up), seed, tired 0..1 })
export function dance(t, o = {}) {
  const { speed = 3.2, amp = 1, arms = 1, seed = 0, tired = 0 } = o; const ph = t * speed * Math.PI * 2 + seed;
  const p = walk(t + seed * 0.37, { speed, amp: 0.85 * amp });
  p.legL = [p.legL[0] * 0.5, 0.08]; p.legR = [p.legR[0] * 0.5, 0.08]; p.lean = 0.02 + tired * 0.18;
  const s = Math.sin(ph), c = Math.cos(ph * 0.5);
  const up = { armL: [0.25 + 0.25 * s, 2.3 + 0.35 * c, 0.2], armR: [0.25 - 0.25 * s, 2.3 - 0.35 * c, 0.2], elbowL: 0.5 + 0.3 * s, elbowR: 0.5 - 0.3 * s };
  const tiredArms = { armL: [0.15, 0.35, 0], armR: [0.15, 0.35, 0], elbowL: 0.3, elbowR: 0.3 };
  const k = arms * (1 - tired);
  for (const key of ['armL', 'armR']) p[key] = p[key].map((v, i) => v * (1 - k) * (1 - tired) + up[key][i] * k + tiredArms[key][i] * tired * (1 - k));
  p.elbowL = p.elbowL * (1 - k) + up.elbowL * k; p.elbowR = p.elbowR * (1 - k) + up.elbowR * k;
  p.twist = Math.sin(ph * 0.5) * 0.22 * amp; p.side = Math.sin(ph * 0.5) * 0.06 * amp; p.headTilt = Math.sin(ph * 0.5 + 1) * 0.14 * amp; p.headNod = -0.05 + tired * 0.35;
  p.bob = Math.abs(Math.sin(ph)) * 0.07 * amp - 0.02 - tired * 0.03;
  return p;
}
// sitting on the ground (legs straight out): pose + root height
export const SIT_GROUND = { pose: { ...POSE.stand, legL: [1.5, 0.18], legR: [1.45, 0.12], kneeL: 0.05, kneeR: 0.2, armL: [0.3, 0.35, 0], armR: [0.3, 0.35, 0], elbowL: 0.3, elbowR: 0.3, lean: 0.15, headNod: 0.3 }, y: -0.78 };

// ---------- the square (day, sunny sky) ----------
export function square(T, o = {}) {
  const st = toonStage(T, { light: o.light || 'sunny', fov: 40, shadowSize: o.shadowSize || 11, target: o.target || [0, 0, -2], ...(o.stage || {}) });
  const sky = o.noSky ? null : sunnySky(st, { clouds: 8, seed: o.seed || 3 });
  const set = SETS.medievalSquare(st, o.set || {});
  return { stage: st, sky, set };
}
// a ring of townsfolk around a point, facing it
export function crowd(st, n, o = {}) {
  const { c = [0, 0], r0 = 2.2, r1 = 5.5, a0 = -0.15, a1 = Math.PI + 0.15, seed = 5, i0 = 0, back = false } = o; let s = seed * 9301 + 49297; const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const out = [];
  for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i + R() * 0.6) / n, rr = r0 + R() * (r1 - r0); const b = folk(i0 + i, { shadowBlob: true, ...(o.bean || {}) }); const x = c[0] + Math.cos(a) * rr, z = c[1] - Math.sin(a) * rr * (back ? -1 : 1); b.position.set(x, 0, z); b.rotation.y = Math.atan2(c[0] - x, c[1] - z); b.ph = R() * 3; b.join = R(); st.add(b); out.push(b); }
  return out;
}

// ---------- 2D overlay bits ----------
// the frame-1 hook caption: big, two lines, gold + white, top third
export function hook(g, t, a = 1) {
  if (a <= 0) return; g.save(); g.globalAlpha = a; const y0 = E.H * 0.17; const wob = Math.sin(t * 6) * 0.015;
  g.translate(E.W / 2, y0); g.rotate(wob);
  g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 24; g.shadowOffsetY = 8;
  text(g, "THEY COULDN'T", 0, 0, { size: 118, color: '#ffffff', stroke: 26, strokeColor: '#141014', weight: 700 });
  text(g, 'STOP', 0, 150, { size: 190, color: '#ffd25a', stroke: 34, strokeColor: '#141014', weight: 700 }); g.restore();
  g.restore();
}
// pill tag at the top ("DAY 2")
export function tag(g, str, k = 1, y = 0.13, color = '#ffd25a') { if (k <= 0) return; g.save(); const s = 0.8 + 0.2 * ease.outBack(clamp(k)); g.translate(E.W / 2, E.H * y); g.scale(s, s); g.globalAlpha = clamp(k * 1.5); g.font = `700 64px "${FONTS.title}"`; const w = g.measureText(str).width + 84; g.fillStyle = 'rgba(20,14,18,.82)'; g.beginPath(); g.roundRect(-w / 2, -50, w, 100, 50); g.fill(); text(g, str, 0, 2, { size: 64, color, weight: 700 }); g.restore(); }
// an insert card scaled/moved so it never collides with the captions (lower-middle) or the bottom UI zone
export function card(g, ins, age, sc = 0.8, cy = 0.40) { g.save(); g.translate(E.W / 2, E.H * cy); g.scale(sc, sc); g.translate(-E.W / 2, -E.H * 0.44); drawInsert(g, ins, age); g.restore(); }
export { INK };
