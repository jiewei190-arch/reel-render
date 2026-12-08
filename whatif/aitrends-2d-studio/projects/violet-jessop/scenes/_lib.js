// shared helpers for "She Survived the Titanic and Both Its Sister Ships" (underscore = not auto-loaded)
import { E, wordTime, ease, prog, clamp } from '/engine/core.js';
import { THREE, toon, toonStage, rbox, cyl, ball, outline } from '/kits/toon3d/toon.js';
import { bean, POSE, mixPose, addPose } from '/kits/toon3d/rig.js';
import { sunnySky } from '/kits/toon3d/sky.js';
import { T as cardText, INK } from '/kits/toon3d/insert.js';
import * as SH from './_ships.js';
export { THREE, SH };

// local shot time when `word` is spoken (first match at/after the shot start)
export const at = (info, word, fb = 0) => { const g = wordTime(word, info.shot.start - 0.1); return g == null ? fb : g - info.shot.start; };

// ---------- cast ----------
// Violet: an original bean. 1910s stewardess: dark navy dress, white apron + collar, small white cap, hair in a bun.
// o.old = grey hair (years later); o.nurse = white nurse veil instead of the small cap; o.blanket = wrapped in a blanket (lifeboat)
export function violet(o = {}) {
  const b = bean({ name: 'Violet', outfit: 'uniform', skin: 'fair', hair: 'bun', hairColor: o.old ? '#d2cdc6' : '#5a3622', browColor: o.old ? '#9a948c' : '#3a2416',
    colors: { main: '#2b3048', legsTop: '#2b3048', belt: '#f4f1ea', trim: '#f4f1ea', legs: '#2b3048', feet: '#1a1618' }, seed: 41, ...(o.bean || {}) });
  const { rig, upper, head } = b.parts; const R = 0.48; const extra = new THREE.Group();
  // skirt (flared, hides the thighs), apron (front panel + bib), white collar
  const skirt = cyl(0.37, 0.5, 0.62, '#2b3048', 0, 0.62, 0, 24); rig.add(skirt); extra.add(skirt);
  const apron = rbox(0.38, 0.4, 0.035, '#f6f3ec', 0, 0.68, 0.45, 0.03); apron.rotation.x = -0.2; rig.add(apron);
  const bib = rbox(0.3, 0.3, 0.03, '#f6f3ec', 0, 0.42, 0.335, 0.015); bib.rotation.x = -0.12; upper.add(bib);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 8, 24), toon('#f6f3ec')); collar.rotation.x = Math.PI / 2; collar.position.y = 0.86; upper.add(collar);
  let cap;
  if (o.nurse) { cap = new THREE.Group(); const veil = new THREE.Mesh(new THREE.SphereGeometry(R * 1.06, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), toon('#fbfaf6')); veil.rotation.x = -1.35; veil.position.set(0, R * 0.1, -R * 0.08); veil.castShadow = true; cap.add(veil);
    const tail = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), toon('#fbfaf6')); tail.scale.set(R * 0.62, R * 0.55, R * 0.18); tail.position.set(0, -R * 0.25, -R * 0.95); cap.add(tail);
    const band = cyl(R * 0.42, R * 0.46, R * 0.14, '#fbfaf6', 0, R * 0.9, -R * 0.05, 24); band.rotation.x = -0.5; cap.add(band); head.add(cap); }
  else { cap = cyl(0.17, 0.2, 0.1, '#f6f3ec', 0, R * 0.98, R * 0.1, 20); cap.rotation.x = -0.25; head.add(cap); }
  for (const m of [skirt, apron, bib, collar, cap]) outline(m, { px: 3.2 });
  skirt.castShadow = apron.castShadow = true;
  if (o.blanket) { const bl = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), toon('#8a5a4a')); bl.scale.set(0.44, 0.5, 0.42); bl.position.set(0, 0.3, 0.02); upper.add(bl); outline(bl, { px: 3.2 }); b.blanket = bl; }
  return b;
}
// generic 1910s passengers (no real people): suits as dark 'uniform' jackets, dresses as long 'robe'
const PAX = [
  { outfit: 'uniform', colors: { main: '#5a4a3a', legs: '#3a3030', trim: '#3a3030', belt: '#5a4a3a' }, hair: 'bowl', hairColor: '#3a2618', head: 'none', skin: 'tan', moustache: true },
  { outfit: 'robe', colors: { main: '#7a4a6a', trim: '#e8dcc6', legs: '#7a4a6a', feet: '#3a2a22' }, hair: 'bob', hairColor: '#8a5a32', skin: 'light' },
  { outfit: 'uniform', colors: { main: '#3a4a5a', legs: '#2a3038', trim: '#c9a14a', belt: '#3a4a5a' }, hair: 'horseshoe', hairColor: '#8a8580', head: 'none', skin: 'fair' },
  { outfit: 'robe', colors: { main: '#3f6a5a', trim: '#e8dcc6', legs: '#3f6a5a', feet: '#3a2a22' }, hair: 'curly', hairColor: '#2a1a12', skin: 'brown' },
  { outfit: 'tee', colors: { main: '#8a6a4a', legs: '#5a4a3a' }, hair: 'spiky', hairColor: '#c9a060', skin: 'olive' },
];
export const passenger = (i = 0, o = {}) => bean({ name: 'Pax' + i, seed: 70 + i, ...PAX[i % PAX.length], ...o });

// ---------- poses ----------
export const PZ = {
  trayL: { armL: [0.95, 0.35, 0.3], elbowL: 1.55 },                                            // left hand flat under a tray
  pourR: { armR: [1.05, 0.15, 0.1], elbowR: 0.55 },                                            // right arm out, pouring
  salute: { armR: [1.05, 1.05, 1.2], elbowR: 2.35, headTilt: 0.03 },
  wave: (t) => ({ armR: [0.3, 2.55 + 0.2 * Math.sin(t * 9), 0], elbowR: 0.35 + 0.25 * Math.sin(t * 9) }),
  holdHead: { armR: [1.25, 0.35, 0.3], elbowR: 2.5, armL: [1.15, 0.35, 0.3], elbowL: 2.5, headNod: 0.1 },
};
export const withArms = (base, arms) => ({ ...base, ...arms });

// put a stage-level prop between/at a hand every frame
const _v = new THREE.Vector3(), _w = new THREE.Vector3();
export function atHand(b, obj, side = 'L', off = [0, 0.08, 0]) { b.updateMatrixWorld(true); b.hand[side].getWorldPosition(_v); obj.position.set(_v.x + off[0], _v.y + off[1], _v.z + off[2]); }
export function betweenHands(b, obj, off = [0, 0.05, 0.05]) { b.updateMatrixWorld(true); b.hand.L.getWorldPosition(_v); b.hand.R.getWorldPosition(_w); obj.position.set((_v.x + _w.x) / 2 + off[0], (_v.y + _w.y) / 2 + off[1], (_v.z + _w.z) / 2 + off[2]); }

// ---------- stages ----------
export function dayStage(T, o = {}) { const st = toonStage(T, { light: 'sunny', fov: o.fov || 38, shadowSize: o.shadowSize || 10, target: o.target || [0, 0, 0], fog: o.fog === false ? undefined : (o.fog || [70, 420, '#cfe3f2']) }); const sky = sunnySky(st, { clouds: o.clouds ?? 8, seed: o.seed || 5 }); return { st, sky }; }
export function nightStage(T, o = {}) { return toonStage(T, { light: 'night', fov: o.fov || 40, shadowSize: o.shadowSize || 12, target: o.target || [0, 0, 0], fog: [40, 260, '#1a2140'], bg: ['#070b1e', '#121a3a', '#26305a'] }); }

// ---------- 2D overlay text ----------
// the frame-1 hook: two big lines, full size from the very first frame, a soft settle afterwards
export function hookTitle(g, t, lines = ['3 DISASTERS.', '1 SURVIVOR.'], o = {}) {
  const y0 = E.H * (o.y ?? 0.2), k = o.alpha ?? 1; if (k <= 0) return;
  g.save(); g.globalAlpha = k; const sc = 1 + 0.03 * Math.sin(Math.min(t, 1.2) * 2.6) * Math.exp(-t * 1.5);
  g.translate(E.W / 2, y0); g.scale(sc, sc);
  g.fillStyle = 'rgba(14,16,30,.55)'; g.beginPath(); g.roundRect(-500, -150, 1000, 300, 46); g.fill();
  cardText(g, lines[0], 0, -62, 118, { color: '#ffffff', stroke: INK, maxW: 940 });
  cardText(g, lines[1], 0, 70, 118, { color: '#f2c230', stroke: INK, maxW: 940 });
  g.restore();
}
// small gold pill tag near the top ("1911", "YEARS LATER")
export function tag(g, str, k = 1, y = 0.13, size = 58) { if (k <= 0) return; g.save(); const s = 0.8 + 0.2 * ease.outBack(clamp(k)); g.translate(E.W / 2, E.H * y); g.scale(s, s); g.globalAlpha = clamp(k * 1.5);
  g.font = `900 ${size}px "Nunito"`; const w = g.measureText(str).width + 80; g.fillStyle = 'rgba(20,14,18,.84)'; g.beginPath(); g.roundRect(-w / 2, -size * 0.8, w, size * 1.6, size * 0.8); g.fill();
  cardText(g, str, 0, 2, size, { color: '#f2c230' }); g.restore(); }
// big stamped title (MISS UNSINKABLE)
export function stampTitle(g, t, lines, o = {}) { if (t < 0) return; const k = clamp(t / 0.28); const s = 1 + 0.9 * (1 - ease.outBack(k)); g.save(); g.translate(E.W / 2, E.H * (o.y ?? 0.2)); g.rotate(-0.06); g.scale(s, s); g.globalAlpha = clamp(k * 2);
  lines.forEach((l, i) => cardText(g, l, 0, (i - (lines.length - 1) / 2) * 150, o.size || 150, { color: i ? '#f2c230' : '#ffffff', stroke: INK, maxW: 980 })); g.restore(); }
