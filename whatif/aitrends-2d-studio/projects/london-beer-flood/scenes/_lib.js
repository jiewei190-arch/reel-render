// shared helpers for "The Day a Wave of Beer Hit London" (imported by the shot files; underscore = not auto-loaded)
import { E, wordTime, text, ease, prog, clamp, FONTS } from '/engine/core.js';
import { THREE, toonStage } from '/kits/toon3d/toon.js';
import { bean } from '/kits/toon3d/rig.js';
import { SETS } from '/kits/toon3d/sets.js';
import { sunnySky } from '/kits/toon3d/sky.js';
import * as LDN from '/kits/toon3d/london.js';
export { THREE, LDN };

// local time (seconds into the shot) when `word` is spoken (searching from the shot start)
export const at = (info, word, fb = 0) => { const g = wordTime(word, info.shot.start - 0.1); return g == null ? fb : g - info.shot.start; };

// gold pill tag near the top of the frame
export function tag(g, str, k = 1, y = 0.13, size = 52) { if (k <= 0) return; g.save(); const s = 0.8 + 0.2 * ease.outBack(clamp(k)); g.translate(E.W / 2, E.H * y); g.scale(s, s); g.globalAlpha = clamp(k * 1.5); g.font = `700 ${size}px "${FONTS.title}"`; const w = g.measureText(str).width + 70; g.fillStyle = 'rgba(20,14,18,.82)'; g.beginPath(); g.roundRect(-w / 2, -size * 0.8, w, size * 1.6, size * 0.8); g.fill(); text(g, str, 0, 2, { size, color: '#ffd25a', weight: 700 }); g.restore(); }

// the frame-1 hook title: big, fully visible on the very first frame (no pop-in), two lines, "OF BEER" in gold
export function hookTitle(g, t, a = 1) {
  if (a <= 0) return; g.save(); g.globalAlpha = clamp(a); const pulse = 1 + 0.025 * Math.sin(t * 5);
  g.translate(E.W / 2, E.H * 0.2); g.scale(pulse, pulse);
  g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 30; g.shadowOffsetY = 10;
  text(g, 'A TSUNAMI', 0, -78, { size: 150, color: '#ffffff', stroke: 30, strokeColor: '#141014', weight: 700 });
  text(g, 'OF BEER', 0, 82, { size: 176, color: '#ffc63a', stroke: 32, strokeColor: '#141014', weight: 700 }); g.restore();
  g.restore();
}

// ---------- cast: Londoners, 1814 (original designs; muted period colours) ----------
const SK = ['fair', 'light', 'tan', 'olive', 'brown'];
export const CAST = {
  // Molly: laundress, green-grey dress, cream shawl, bun
  molly: () => bean({ name: 'Molly', outfit: 'tunic', colors: { main: '#5e7060', belt: '#3a3430', legs: '#4a3a30' }, skin: 'fair', hair: 'bun', hairColor: '#6a3e22', scarf: '#d8c8a4', seed: 21 }),
  // Ned: porter's coat, bowler hat
  ned: () => { const b = bean({ name: 'Ned', outfit: 'uniform', colors: { main: '#6a5040', legs: '#3a3430', belt: '#2a2220' }, skin: 'tan', hair: 'messy', hairColor: '#2a1a12', seed: 22 }); LDN.wearHat(b, LDN.bowler({ color: '#3a2e26' })); return b; },
  worker: (i = 0) => bean({ name: 'Worker', outfit: 'labcoat', colors: { main: ['#8a6a4a', '#7a5e44'][i % 2], legs: '#3a3430', feet: '#2a2220' }, skin: SK[(i + 2) % 5], hair: ['bowl', 'curly', 'spiky'][i % 3], hairColor: ['#3a2618', '#5a3a22', '#1e1612'][i % 3], seed: 30 + i }),
  judge: () => bean({ name: 'Coroner', outfit: 'robe', colors: { main: '#7a2424', trim: '#efe6d4', legs: '#2a2220' }, skin: 'light', hair: 'curly', hairColor: '#f2efe8', seed: 41 }),
  juror: (i = 0) => { const b = bean({ name: 'Juror', outfit: 'uniform', colors: { main: ['#5a4a3a', '#3a4a5a', '#5a5040', '#4a3a3a'][i % 4], legs: '#3a3430', belt: '#2a2220' }, skin: SK[i % 5], hair: ['horseshoe', 'swoop', 'bowl', 'curly'][i % 4], hairColor: ['#8a8580', '#3a2618', '#6a4428', '#2a1a12'][i % 4], seed: 50 + i }); if (i % 2) LDN.wearHat(b, i % 4 === 1 ? LDN.topHat({}) : LDN.bowler({}), { scale: 0.95 }); return b; },
  brewer: () => { const b = bean({ name: 'Brewer', outfit: 'uniform', colors: { main: '#2f4a3a', trim: '#d8b04a', legs: '#2a2a2a', belt: '#1e1a18' }, skin: 'light', hair: 'horseshoe', hairColor: '#7a6a5a', moustache: '#6a4a2a', seed: 61 }); LDN.wearHat(b, LDN.topHat({ band: '#2f4a3a' })); return b; },
  clerk: () => bean({ name: 'Clerk', outfit: 'uniform', colors: { main: '#3a3a4a', legs: '#2a2a30', belt: '#1e1a18' }, skin: 'olive', hair: 'swoop', hairColor: '#2a1a12', glasses: true, seed: 62 }),
  neighbour: (i = 0) => { const b = bean({ name: 'Neighbour', outfit: i % 2 ? 'tunic' : 'uniform', colors: { main: ['#5a4a3a', '#6a5a6a', '#4a5a4a', '#5a4038'][i % 4], legs: '#3a3430', belt: '#2a2220' }, skin: SK[(i + 1) % 5], hair: i % 2 ? 'bun' : 'messy', hairColor: ['#3a2618', '#5a3a22', '#2a1a12'][i % 3], scarf: i % 2 ? '#8a7a6a' : null, seed: 70 + i }); return b; },
  runner: (i = 0) => bean({ name: 'Runner', outfit: 'uniform', silhouette: true, silhouetteColor: '#1d1416', hair: ['messy', 'bun', 'bowl'][i % 3], seed: 80 + i, shadowBlob: false }),
};

// ---------- locations ----------
// St Giles street, grey-sunny (seed fixed so every shot sees the same street). o.z0 moves the near end of the street.
export function street(T, o = {}) {
  const st = toonStage(T, { light: 'sunny', fov: 50, shadowSize: o.shadowSize || 14, target: o.target || [0, 0, -4], key: ['#fff0d8', 2.5, [-7, 12, 6]], ...(o.stage || {}) });
  const sky = sunnySky(st, { top: '#5f86ad', mid: '#9fb8cc', horizon: '#e4dccb', clouds: 11, cloudColor: '#f2f2f0', seed: 4, height: [0.1, 0.3] });
  const set = SETS.georgianStreet(st, { seed: 2, z0: o.z0 ?? 8, len: o.len ?? 46 });
  return { stage: st, sky, set };
}
export function streetDusk(T, o = {}) {
  const st = toonStage(T, { light: 'dusk', fov: 46, shadowSize: 12, target: [0, 0, 0], bg: ['#2a2c4a', '#6a5068', '#d8906a'], key: ['#ffb27a', 1.7, [-8, 6, 5]], ambient: 0.9 });
  const set = SETS.georgianStreet(st, { seed: 2, dusk: true, lit: true, z0: 8, len: 46 });
  return { stage: st, set };
}
export function hall(T, o = {}) {
  const st = toonStage(T, { light: 'warm', fov: 50, shadowSize: 14, target: o.target || [0, 0, -1], key: ['#ffe6c4', 2.4, [-6, 14, 8]], bg: ['#2a1e18', '#3a2a20'] });
  const set = SETS.brewery(st, {});
  return { stage: st, set };
}
export function yard(T, o = {}) {
  const st = toonStage(T, { light: 'sunny', fov: 44, shadowSize: 12, target: o.target || [0, 0, 2], key: ['#fff0d8', 2.6, [-7, 12, 7]] });
  const sky = sunnySky(st, { top: '#5f86ad', mid: '#9fb8cc', horizon: '#e4dccb', clouds: 9, cloudColor: '#f2f2f0', seed: 6 });
  const set = SETS.breweryYard(st, {});
  return { stage: st, sky, set };
}
export function room(T, kind) {
  const st = toonStage(T, { light: 'warm', fov: 40, shadowSize: 8, target: [0, 0, -1.5], key: ['#ffefd8', 2.3, [-5, 10, 7]] });
  const set = SETS.woodRoom(st, { kind });
  return { stage: st, set };
}
