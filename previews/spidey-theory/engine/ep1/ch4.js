// Episode 1 · CHAPTER 4 "five years and a field trip" (ids = episode1/shotlist.md ch4-001…036). Same contract as coldopen.js.
// Section-local FX, all inside this file (the player is shared and unchanged):
//  - every shot is wrapped by S(): its camFn records the active shot + shot time, so cast getters (x / y) and the hooks below can animate;
//  - a Scene.onBeforeRender hook (runs right before each set render) toggles set refs (europeStreet drones / green smoke, gym
//    particles, canyon window glow) and shows this section's own props (chapter / film cards, calendar, phone, map, pins, treaty…);
//  - a Card.draw hook adds per-card alpha (fade in / vanish) and puppet-space overlays (sunglasses, hearts).
// Everything is re-applied from the shot state on every frame, so chunks render identically in any order (resumable workers).
import { poseAt, POSES, CAST, at } from '../puppet.js';
import { SHOTS as P, C, card, life, tilt } from '../shots.js';
import { THREE, Card, hash } from '../world.js';
export { REG, U } from '../shots.js';

const Q = new URLSearchParams(location.search), VERT = Q.has('vertical');
const TL = await (await fetch(`${Q.get('build') || 'build'}/tl.json`)).json();
const DUR = Object.fromEntries(TL.shots.map(s => [s.id, s.end - s.start]));
const PE = CAST.peter, NE = CAST.ned, MJ = CAST.mj, BE = CAST.betty, IL = CAST.illusionist;
// background classmates: recoloured kids (original)
const KID1 = { ...CAST.mj, hair: '#8a4a2a', hairHi: '#a8623a', coat: '#5a7ab8', coat2: '#46609a', trim: '#5a7ab8', skin: '#e8b48c' };
const KID2 = { ...CAST.betty, hair: '#3a2418', hairHi: '#5a3a28', coat: '#7ab88a', coat2: '#5e9a6e', trim: '#7ab88a', headband: '#e8463a', skin: '#b87a52' };
const KID3 = { ...CAST.peter, hair: '#1e1612', hairHi: '#3a2a22', coat: '#e8b84a', coat2: '#c89a2a', trim: '#e8b84a', sneakers: '#2a2a32', skin: '#8a5a3a', logo: null };

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = k => k * k * (3 - 2 * k);
const pop = k => { k = clamp(k); return k <= 0 ? 0.001 : 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2); };
let CUR = null;   // { id, def, t, k, done }
const T = () => (CUR ? CUR.t : 0);
function S(id, def) {
  const d = DUR[id] || 2;
  return { ...def, camFn: (k) => { CUR = { id, def, t: k * d, k, done: false }; const c = (VERT && def.vcam) || def.cam, e = sm(k);
    return { p: c.p.map((x, j) => x + (c.p2[j] - x) * e), l: c.l.map((x, j) => x + (c.l2[j] - x) * e), fov: c.fov }; } };
}
// invisible framing anchor for the 9:16 cut (the player centres the first cast member): parked far below the floor
const mid = (x, z) => card(NE, 'zmid', x, z, 'full', 0.05, t => ({ t }), { y: -80 });

// ---------- card hook: alpha + puppet-space overlays ----------
const origDraw = Card.prototype.draw;
Card.prototype.draw = function (st) {
  origDraw.call(this, st);
  if (!st.over && (st.alpha == null || st.alpha >= 1)) return;
  const c = this.cv.getContext('2d'), [x0, y0] = this.region;
  if (st.over) { c.save(); c.setTransform(this.res * (st.flip ? -1 : 1), 0, 0, this.res, -x0 * this.res, -y0 * this.res); for (const f of [].concat(st.over)) { c.save(); f(c, this.spec, st); c.restore(); } c.restore(); }
  if (st.alpha != null && st.alpha < 1) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-in'; c.fillStyle = `rgba(0,0,0,${clamp(st.alpha)})`; c.fillRect(0, 0, this.cv.width, this.cv.height); c.restore(); }
  this.tex.needsUpdate = true;
};
// head space (approximation of drawPuppet's transforms: scale, body sway about the hip, neck + breath, tilt, head centre)
function headSpace(c, S, st) {
  const t = st.t || 0, tl = S.tall || 1; c.scale(tl, tl);
  const sway = Math.sin(t * 0.9 + 1.3) * 0.022 + (st.lean || 0); c.translate(0, -300); c.rotate(sway); c.translate(0, 300);
  c.translate(0, -600 + Math.sin(t * 2.0 + (S.seed || 0)) * 2); c.rotate(st.tilt || 0); c.translate(0, -150); if (S.headW) c.scale(S.headW, S.headH || 1);
}
const shades = (col = '#1a1a24') => (c, S, st) => { headSpace(c, S, st); const tx = (st.turn || 0) * 22;
  c.fillStyle = col; c.strokeStyle = '#0c0c12'; c.lineWidth = 7;
  for (const d of [-1, 1]) { c.beginPath(); c.roundRect(d * 56 + tx - 60, -96, 120, 92, [18, 18, 40, 40]); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(d * 56 + tx - 22, -70, 18, 9, -0.5, 0, 7); c.fill(); c.fillStyle = col; }
  c.lineWidth = 9; c.beginPath(); c.moveTo(-6 + tx, -78); c.quadraticCurveTo(tx, -90, 6 + tx, -78); c.stroke(); };
function heartPath(c, x, y, s) { c.beginPath(); c.moveTo(x, y + s * 0.35); c.bezierCurveTo(x - s * 1.1, y - s * 0.35, x - s * 0.5, y - s * 1.05, x, y - s * 0.5); c.bezierCurveTo(x + s * 0.5, y - s * 1.05, x + s * 1.1, y - s * 0.35, x, y + s * 0.35); c.closePath(); }
const hearts = (t0, n = 3, col = '#e8465a') => (c, S, st) => { const t = st.t || 0; headSpace(c, S, st);
  for (let i = 0; i < n; i++) { const k = (t - t0 - i * 0.3); if (k <= 0) continue; const s = 46 * pop(k / 0.3), x = (i - (n - 1) / 2) * 120 + Math.sin(t * 2 + i) * 10, y = -230 - Math.min(k, 3) * 40 - (i % 2) * 40;
    c.fillStyle = col; c.strokeStyle = '#7a1a2a'; c.lineWidth = 7; heartPath(c, x, y, s); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x - s * 0.4, y - s * 0.45, s * 0.16, s * 0.1, -0.6, 0, 7); c.fill(); } };

// ---------- set hook: refs + section props ----------
const SETFX = new WeakMap();
function tex(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const k = cv.getContext('2d'); draw(k, w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { cv, k }; return t; }
function quad(t, w, h, { basic = false, double = false } = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic ? new THREE.MeshBasicMaterial({ map: t, transparent: true, side: double ? THREE.DoubleSide : THREE.FrontSide }) : new THREE.MeshLambertMaterial({ map: t, transparent: true, side: double ? THREE.DoubleSide : THREE.FrontSide })); m.castShadow = false; m.receiveShadow = false; return m; }
const INK = '#3a1a12', CREAM = '#fbf0d8', LIP = '#e8d6b0', RED = '#c8322e';
function tagTex(lines, w, h, { size = 120, sub = null } = {}) { return tex(w, h, (k, W, H) => {
  k.fillStyle = 'rgba(30,14,10,.0)'; k.clearRect(0, 0, W, H); const r = Math.min(W, H) * 0.12;
  k.fillStyle = CREAM; k.beginPath(); k.roundRect(8, 8, W - 16, H - 16, r); k.fill(); k.fillStyle = LIP; k.beginPath(); k.roundRect(8, H - 8 - H * 0.1, W - 16, H * 0.1, [0, 0, r, r]); k.fill();
  k.fillStyle = RED; k.beginPath(); k.arc(8 + size * 0.5, 8 + size * 0.5, size * 0.13, 0, 7); k.fill();
  k.fillStyle = INK; k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = `${size}px Lilita`;
  const lh = size * 1.08, y0 = H * 0.46 - (lines.length - 1) * lh / 2 - (sub ? size * 0.25 : 0);
  lines.forEach((s, i) => { let fs = size; k.font = `${fs}px Lilita`; while (k.measureText(s).width > W * 0.86 && fs > 20) { fs -= 4; k.font = `${fs}px Lilita`; } k.fillText(s, W / 2, y0 + i * lh); });
  if (sub) { k.font = `${size * 0.42}px Lilita`; k.fillStyle = RED; k.fillText(sub, W / 2, y0 + lines.length * lh - size * 0.15); } }); }
function flakesGroup(n = 60, cols = ['#d8783a', '#8a4a2a', '#3a2a22', '#e8b05a']) { const g = new THREE.Group(); const ms = cols.map(c => new THREE.MeshBasicMaterial({ color: c, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.05), ms[i % ms.length]); g.add(m); } g.userData.ms = ms; return g; }
// dust drifting up and away from a body (x, y0..y1, z) from time t0
function flakes(g, t, t0, x, z, { y0 = 0.3, y1 = 1.9, w = 0.5, dur = 1.6, wind = 0.6 } = {}) { const k = t - t0; g.visible = k > -0.4;
  g.children.forEach((m, i) => { const ph = clamp((k - hash(i, 3) * 0.6) / dur, 0, 1), d = Math.max(0, k - hash(i, 3) * 0.6); m.position.set(x + (hash(i, 1) - 0.5) * w + d * wind * (0.4 + hash(i, 4)), y0 + hash(i, 2) * (y1 - y0) + d * 0.5, z + (hash(i, 5) - 0.5) * 0.3); m.rotation.set(t * 3 + i, t * 2 + i * 2, 0); m.scale.setScalar(ph > 0 && ph < 1 ? 1 - ph * 0.6 : 0.001); });
  g.userData.ms.forEach(m => m.opacity = 0.9); }

function refsOf(scene) {
  let R = SETFX.get(scene); if (R) return R;
  R = { scene, fx: new THREE.Group(), props: {}, lights: [], emi: [] }; SETFX.set(scene, R); scene.add(R.fx);
  const seen = new Set();
  scene.traverse(o => {
    if (o.isGroup && o.parent === scene && o.children.length === 18 && !o.visible) R.drones = o;                   // europeStreet drones (hidden)
    if (o.isGroup && o.parent === scene && o.children.length === 30 && o.children[0].isGroup) R.drones = o;        // bridgeNight drones
    if (o.isMesh && o.geometry && o.geometry.type === 'IcosahedronGeometry' && o.material.color && o.material.color.getHexString() === '6ad49a') (R.smoke ||= []).push(o);
    if (o.isPoints && o.material.opacity === 0) R.parts = o;                                                         // gym blip particles
    if (o.isLight) R.lights.push([o, o.intensity]);
    if (o.isMesh && o.material && !Array.isArray(o.material) && o.material.emissiveIntensity > 0 && o.material.emissiveMap !== undefined && !seen.has(o.material)) { seen.add(o.material); R.emi.push([o.material, o.material.emissiveIntensity]); }
  });
  return R;
}
const prop = (R, name, make) => { let o = R.props[name]; if (!o) { o = R.props[name] = make(); R.fx.add(o); } o.visible = true; return o; };
THREE.Scene.prototype.onBeforeRender = function () {
  if (!CUR || CUR.done || !this.fog) return;   // only the set scene (the puppet overlay scene has no fog), once per frame
  CUR.done = true; const R = refsOf(this);
  R.fx.children.forEach(c => c.visible = false);
  if (R.drones && !R.drones.children[0].children.some(c => c.isSprite)) R.drones.visible = false;   // europeStreet drones default hidden (bridge drones keep their glow sprites, always on)
  R.lights.forEach(([l, i]) => l.intensity = i); R.emi.forEach(([m, i]) => m.emissiveIntensity = i);
  if (CUR.def.fx) CUR.def.fx(R, CUR.t, CUR.k);
  this.updateMatrixWorld();   // three updates world matrices before onBeforeRender: refresh so this frame's prop positions are used
};

// ---------- props ----------
function chapterCard(R, t, lines, sub, key) {
  const g = prop(R, key, () => { const g = new THREE.Group(); const m = VERT ? quad(tagTex(lines.v, 900, 700, { size: 150, sub }), 1.6, 1.25) : quad(tagTex(lines.h, 1600, 560, { size: 150, sub }), 4.3, 1.5); m.position.y = 0; g.add(m); g.userData.m = m; return g; });
  g.position.set(0, VERT ? (key === 'ch' ? 1.95 : 1.7) : 1.5, 0); const b = pop((t + 0.35) / 0.35); g.scale.setScalar(b); g.rotation.z = -0.03 + Math.sin(t * 1.3) * 0.01;
}
function paperPlane(R, t, { x0 = -4.5, x1 = 4.5, dur = 2.4, y = 2.4, z = 0.6, t0 = 0 } = {}) {
  const g = prop(R, 'plane', () => { const g = new THREE.Group(); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([0.22, 0, 0, -0.16, 0, 0.13, -0.12, 0.02, 0, 0.22, 0, 0, -0.12, 0.02, 0, -0.16, 0, -0.13, 0.22, 0, 0, -0.12, 0.02, 0, -0.14, -0.06, 0], 3)); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: '#fbf6ea', side: THREE.DoubleSide })); m.castShadow = true; g.add(m); g.scale.setScalar(1.6); return g; });
  const u = clamp((t - t0) / dur); g.visible = u > 0 && u < 1; g.position.set(x0 + (x1 - x0) * u, y + Math.sin(u * 6) * 0.25 - u * 0.4, z); g.rotation.set(Math.sin(u * 6) * 0.3, 0.25, Math.cos(u * 6) * 0.25 - 0.1);
}
function portrait(spec, name, st) { // framed photo of a puppet face (drawn once with the rig) + a lowercase caption
  return tex(512, 660, (k, W, H) => { k.fillStyle = CREAM; k.beginPath(); k.roundRect(6, 6, W - 12, H - 12, 40); k.fill(); k.fillStyle = '#bcd8e8'; k.beginPath(); k.roundRect(40, 40, W - 80, 470, 24); k.fill();
    k.save(); k.beginPath(); k.roundRect(40, 40, W - 80, 470, 24); k.clip(); const cv = document.createElement('canvas'); cv.width = 760; cv.height = 820; const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 380, 1010); drawPuppetRef(c, spec, st); k.drawImage(cv, 0, 0, 760, 820, 40 - 85, 40, 600, 647); k.restore();
    k.fillStyle = INK; k.font = '96px Lilita'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(name, W / 2, 582); k.fillStyle = RED; k.beginPath(); k.arc(W / 2, 22, 11, 0, 7); k.fill(); });
}
import { drawPuppet as drawPuppetRef } from '../puppet.js';
function portraits(R, t) {
  const sep = VERT ? 0.47 : 1.0, ps = VERT ? 0.85 : 1;
  [[PE, 'peter', -sep, 0.45, 0.06], [NE, 'ned', sep, 1.35, -0.05]].forEach(([spec, nm, x, t0, rz], i) => {
    const m = prop(R, 'por' + nm, () => quad(portrait(spec, nm, { t: 1, pose: POSES.rest, brow: 'raised', mouth: 'smile', look: [0, 0] }), 1.0, 1.29));
    const k = clamp((t - t0) / 0.9); m.position.set(x, 1.55 + k * 0.25, 0); m.rotation.z = rz + k * 0.2; m.material.opacity = 1 - sm(k); m.scale.setScalar(ps * pop((t + 0.3 - i * 0.12) / 0.35) * (1 - k * 0.15));
    flakes(prop(R, 'pf' + nm, () => flakesGroup(70)), t, t0, x, 0.1, { y0: 1.0, y1: 2.1, w: 0.9, wind: 0.5 });
  });
}

// ---------- shots ----------
const nedFace = (seed, extra = {}) => t => ({ ...life(t, seed), pose: POSES.rest, brow: 'raised', mouth: 'grin', look: [0, 0], tilt: tilt(t, 0.03), ...extra });
const RUN = (t, ph = 0) => ({ ua: [0.5 + Math.sin(t * 12 + ph) * 0.45, 0.5 - Math.sin(t * 12 + ph) * 0.45], fa: [1.2, 1.2], h: ['fist', 'fist'] });
const runX = (from, to, t0, t1) => () => from + (to - from) * sm(clamp((T() - t0) / (t1 - t0)));

export const SHOTS = {
  // 4 · chapter card + paper plane
  'ch4-001': S('ch4-001', { set: 'void', cam: C([0, 1.55, 5.4], [0, 1.45, 0], 0.06, 40), vcam: C([0, 1.75, 5.4], [0, 1.4, 0], 0.05, 40),
    cast: [mid(0, 1.2), card(NE, 'ned', VERT ? -0.5 : -2.15, VERT ? 0.6 : 1.2, 'full', 0.7, t => ({ ...life(t, 400), pose: poseAt(t, [[0, 'present'], [0.9, 'pointUp']]), brow: 'raised', mouth: 'grin', look: [0.5, -0.4], turn: 0.2 }), { scale: VERT ? 0.72 : 1 }),
      card(BE, 'betty', VERT ? 0.5 : 2.15, VERT ? 0.6 : 1.2, 'full', 0.7, t => ({ ...life(t, 399), pose: POSES.wave, brow: 'raised', mouth: 'smile', look: [-0.5, -0.4], flip: true }), { scale: VERT ? 0.72 : 1 })],
    fx: (R, t) => { chapterCard(R, t, { h: ['4 · five years and a field trip'], v: ['4 · five years', 'and a field trip'] }, null, 'ch'); paperPlane(R, t, { t0: 0.2, dur: 2.0, y: VERT ? 2.9 : 2.75 }); } }),
  'ch4-001b': S('ch4-001b', { set: 'void', cam: C([0.3, 1.55, 4.6], [0, 1.45, 0], 0.08, 40), vcam: C([0, 1.75, 4.9], [0, 1.4, 0], 0.05, 40),
    cast: [mid(0, 1.2), card(NE, 'ned', VERT ? -0.5 : -1.8, VERT ? 0.6 : 1.2, 'full', 0.7, t => ({ ...life(t, 398), pose: poseAt(t, [[0, 'present'], [0.9, 'pointUp']]), brow: 'raised', mouth: 'grin', look: [0.5, -0.4], turn: 0.2 }), { scale: VERT ? 0.72 : 1 }),
      card(BE, 'betty', VERT ? 0.5 : 1.8, VERT ? 0.6 : 1.2, 'full', 0.7, t => ({ ...life(t, 397), pose: POSES.wave, brow: 'raised', mouth: 'smile', look: [-0.5, -0.4], flip: true }), { scale: VERT ? 0.72 : 1 })],
    fx: (R, t) => { chapterCard(R, t + 2, { h: ['4 · five years and a field trip'], v: ['4 · five years', 'and a field trip'] }, null, 'ch'); paperPlane(R, t, { t0: -0.2, dur: 2.0, x0: 4.5, x1: -4.5, y: VERT ? 3.0 : 2.6 }); } }),
  // the Snap: the skyline dims, ash drifts
  'ch4-002': S('ch4-002', { set: 'canyon', cam: C([3.5, 24, 4], [0, 25, -10], 0.05, 46),
    fx: (R, t) => { const k = sm(clamp((t - 0.7) / 1.2)); R.emi.forEach(([m, i], j) => { if (j % 2 === 0) m.emissiveIntensity = i * (1 - 0.92 * k); }); R.lights.forEach(([l, i]) => l.intensity = i * (1 - 0.35 * k));
      for (let j = 0; j < 3; j++) flakes(prop(R, 'ash' + j, () => flakesGroup(80, ['#5a4a52', '#8a7a7a', '#3a3038'])), t, 0.4 + j * 0.3, -4 + j * 4, -6, { y0: 22, y1: 28, w: 5, dur: 3, wind: 1.2 }); } }),
  // hallway: half the kids at the lockers turn to dust
  'ch4-003': S('ch4-003', { set: 'hallway', cam: C([0.4, 1.6, 3.4], [-0.4, 1.3, -3.5], 0.07, 40), vcam: C([0.2, 1.6, 4.4], [-0.3, 1.3, -3.5], 0.06, 40),
    cast: [mid(-0.3, -2.4),
      card(KID1, 'kid1', -2.1, -2.2, 'full', 0.6, t => ({ ...life(t, 401), pose: POSES.hold, brow: 'neutral', mouth: 'smile', look: [0.6, 0], alpha: 1 - sm(clamp((t - 0.5) / 0.7)) })),
      card(KID2, 'kid2', -0.8, -3.0, 'full', 0.6, t => ({ ...life(t, 402), pose: POSES.rest, brow: at(t, [[0, 'neutral'], [0.6, 'shock']]), mouth: at(t, [[0, 'smile'], [0.6, 'o']]), look: [-0.7, 0], flip: true })),
      card(KID3, 'kid3', 0.6, -2.6, 'full', 0.6, t => ({ ...life(t, 403), pose: POSES.present, brow: 'raised', mouth: 'grin', look: [-0.6, 0], flip: true, alpha: 1 - sm(clamp((t - 1.0) / 0.7)) })),
      card(KID1, 'kid1b', 1.9, -3.6, 'full', 0.6, t => ({ ...life(t, 404), pose: POSES.rest, brow: at(t, [[0, 'neutral'], [1.1, 'shock']]), mouth: at(t, [[0, 'flat'], [1.1, 'o']]), look: [-0.7, 0], flip: true }))],
    fx: (R, t) => { flakes(prop(R, 'd1', () => flakesGroup(70)), t, 0.5, -2.1, -2.2, { y0: 0.2, y1: 1.8, w: 0.6 }); flakes(prop(R, 'd2', () => flakesGroup(70)), t, 1.0, 0.6, -2.6, { y0: 0.2, y1: 1.8, w: 0.6 }); } }),
  // Peter and Ned portraits fade out one by one
  'ch4-004': S('ch4-004', { set: 'void', cam: C([0, 1.55, VERT ? 4.6 : 4.4], [0, 1.6, 0], 0.06, 40), fx: (R, t) => portraits(R, t) }),
  // five years later: particles re-form into people
  'ch4-005': S('ch4-005', { set: 'gym', cam: C([0.6, 1.6, 4.2], [0, 1.3, -1.2], 0.07, 44),
    cast: [card(NE, 'ned', 0, -0.9, 'full', 0.75, t => ({ ...life(t, 405), blink: Math.max(life(t, 405).blink, t > 1.6 && t < 1.75 ? 1 : 0, t > 1.95 && t < 2.1 ? 1 : 0), pose: poseAt(t, [[0, 'rest'], [1.7, 'palms']]), brow: at(t, [[0, 'neutral'], [1.5, 'raised']]), mouth: at(t, [[0, 'flat'], [1.7, 'o']]), look: at(t, [[0, [0, 0]], [1.8, [-0.6, 0]], [2.3, [0.6, 0]]]), alpha: sm(clamp((t - 0.35) / 0.9)) })),
      card(KID2, 'kid2', -1.6, -1.6, 'full', 0.6, t => ({ ...life(t, 406), pose: POSES.rest, brow: 'raised', mouth: 'o', look: [0.6, 0], alpha: sm(clamp((t - 0.7) / 0.9)) })),
      card(KID3, 'kid3', 1.6, -1.8, 'full', 0.6, t => ({ ...life(t, 407), pose: POSES.rest, brow: 'shock', mouth: 'o', look: [-0.6, 0], flip: true, alpha: sm(clamp((t - 0.9) / 0.9)) }))],
    fx: (R, t) => { if (R.parts) { R.parts.material.opacity = 0.9 * (1 - sm(clamp((t - 1.0) / 1.2))); R.parts.material.size = 0.09; } } }),
  // the "five years later" calendar; Ned scratches his head
  'ch4-006': S('ch4-006', { set: 'hallway', cam: C([0.5, 1.5, 0.9], [-1.5, 1.45, -2.6], 0.07, 40),
    cast: [card(NE, 'nedB', -1.0, -1.6, 'bust', 1.4, t => ({ ...life(t, 406), pose: poseAt(t, [[0, 'rest'], [0.7, { ua: [0.12, 2.05], fa: [0.08, -2.3], h: ['side', 'open'] }]]), brow: 'worried', mouth: at(t, [[0, 'flat'], [1.0, 'o']]), look: at(t, [[0, [-0.8, -0.1]], [1.3, [0.3, 0]]]), tilt: -0.05 + tilt(t, 0.02) }))],
    fx: (R) => { const m = prop(R, 'cal', () => { const m = quad(tex(512, 640, (k, W, H) => { k.fillStyle = '#fbf6ea'; k.beginPath(); k.roundRect(8, 8, W - 16, H - 16, 26); k.fill(); k.fillStyle = RED; k.fillRect(8, 8, W - 16, 150); k.fillStyle = '#fbf6ea'; k.font = '84px Lilita'; k.textAlign = 'center'; k.fillText('calendar', W / 2, 115);
      k.fillStyle = INK; k.font = '150px Lilita'; k.fillText('five', W / 2, 330); k.font = '96px Lilita'; k.fillText('years later', W / 2, 450); for (let i = 0; i < 7; i++) { k.strokeStyle = 'rgba(58,26,18,.35)'; k.lineWidth = 6; k.strokeRect(46 + i * 61, 500, 50, 50); } k.strokeStyle = RED; k.lineWidth = 10; k.beginPath(); k.moveTo(40, 590); k.lineTo(W - 40, 500); k.stroke(); }), 0.62, 0.78); m.rotation.y = Math.PI / 2; return m; });
      m.position.set(-2.93, 1.75, -2.9); } }),
  // Endgame: Peter and Ned run toward each other
  'ch4-007': S('ch4-007', { set: 'hallway', cam: C([0, 1.55, 3.4], [0, 1.25, -3], 0.06, 40), vcam: C([0, 1.55, 4.6], [0, 1.25, -3], 0.05, 40),
    cast: [mid(0, -3), { ...card(PE, 'peterF', 0, -3, 'full', 0.65, t => ({ ...life(t, 407), pose: RUN(t), brow: 'raised', mouth: 'grin', look: [0.8, 0], lean: 0.08, turn: 0.25 })), get x() { return runX(-2.4, -0.55, 0, 1.6)(); } },
      { ...card(NE, 'ned', 0, -3, 'full', 0.65, t => ({ ...life(t, 408), pose: RUN(t, 1.5), brow: 'raised', mouth: 'grin', look: [-0.8, 0], lean: -0.08, flip: true })), get x() { return runX(2.4, 0.55, 0, 1.6)(); } }] }),
  'ch4-008': S('ch4-008', { set: 'hallway', cam: C([0.0, 1.43, 1.9], [0.0, 1.4, 0], 0.07), cast: [card(NE, 'nedB', 0, 0, 'bust', 1.6, t => ({ ...nedFace(409)(t), pose: poseAt(t, [[0, 'rest'], [0.5, 'handsUp']]), brow: 'raised', mouth: at(t, [[0, 'o'], [0.4, 'grin']]), look: [-0.4, 0] }))] }),
  // the big hug: Ned lifts Peter off the floor
  'ch4-009': S('ch4-009', { set: 'hallway', cam: C([0.2, 1.5, 2.6], [0, 1.45, -1], 0.08, 40),
    cast: [card(NE, 'ned', 0.22, -1.05, 'full', 0.9, t => ({ ...life(t, 410), pose: POSES.hold, brow: 'raised', mouth: 'grin', look: [-0.2, -0.2], tilt: 0.06 + tilt(t, 0.03), lean: -0.03 })),
      { ...card(PE, 'peterBk', -0.3, -0.85, 'full', 0.9, t => ({ ...life(t, 411), back: true, pose: { ua: [1.9, 1.9], fa: [0.9, 0.9], h: ['open', 'open'] }, tilt: 0.1 })), get y() { return 0.28 * sm(clamp((T() - 0.35) / 0.4)) + Math.abs(Math.sin(T() * 7)) * 0.03 * (T() > 0.8 ? 1 : 0); } }] }),
  'ch4-010': S('ch4-010', { set: 'hallway', cam: C([-0.3, 1.55, 2.6], [0, 1.55, -1], 0.08, 40),
    cast: [{ ...card(PE, 'peterF', -0.15, -1.05, 'full', 0.9, t => ({ ...life(t, 412), pose: { ua: [1.9, 1.9], fa: [0.9, 0.9], h: ['open', 'open'] }, brow: 'raised', mouth: 'grin', look: [0.2, -0.3], tilt: -0.08 + tilt(t, 0.03) })), y: 0.3 },
      card(NE, 'nedBk', 0.3, -0.8, 'full', 0.9, t => ({ ...life(t, 413), back: true, pose: POSES.hold, lean: 0.03 }))] }),
  // film card
  'ch4-011': S('ch4-011', { set: 'void', cam: C([0, 1.55, 5.4], [0, 1.45, 0], 0.06, 40),
    fx: (R, t) => { chapterCard(R, t, { h: ['far from home · 2019'], v: ['far', 'from home', '· 2019 ·'] }, 'film card · fan commentary', 'film'); paperPlane(R, t, { t0: 0.1, dur: 2.0, y: VERT ? 3.0 : 2.6 }); } }),
  // plane window, a map line draws across Europe
  'ch4-012': S('ch4-012', { set: 'planeCabin', cam: C([-1.35, 1.48, -0.75], [-2.18, 1.45, -1.4], 0.12, 40), vcam: C([-1.45, 1.46, -0.95], [-2.18, 1.45, -1.4], 0.1, 50),
    fx: (R, t) => { const m = prop(R, 'map', () => { const m = quad(tex(400, 540, () => {}), 0.36, 0.5, { basic: true }); m.rotation.y = Math.PI / 2; m.position.set(-2.165, 1.45, -1.4); return m; });
      const cv = m.material.map.userData.cv, k = cv.getContext('2d'), W = cv.width, H = cv.height; k.clearRect(0, 0, W, H); k.save(); k.beginPath(); k.ellipse(W / 2, H / 2, W / 2 - 4, H / 2 - 4, 0, 0, 7); k.clip();
      k.fillStyle = '#7ab4d8'; k.fillRect(0, 0, W, H); k.fillStyle = '#e8d8a8'; for (const [x, y, rx, ry, a] of [[120, 150, 140, 110, 0.4], [280, 260, 150, 120, -0.3], [170, 380, 120, 80, 0.2], [60, 300, 70, 120, 0], [330, 110, 90, 70, 0.5]]) { k.beginPath(); k.ellipse(x, y, rx, ry, a, 0, 7); k.fill(); }
      const pts = [[90, 120], [210, 300], [300, 230], [120, 90]], u = clamp((t - 0.2) / 1.8) * 3; k.strokeStyle = RED; k.lineWidth = 12; k.setLineDash([22, 16]); k.lineCap = 'round'; k.beginPath(); k.moveTo(...pts[0]);
      for (let i = 1; i < pts.length; i++) { const f = clamp(u - (i - 1)); if (f <= 0) break; k.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f); } k.stroke(); k.setLineDash([]);
      pts.slice(0, 3).forEach(([x, y], i) => { if (u >= i) { k.fillStyle = INK; k.beginPath(); k.arc(x, y, 16, 0, 7); k.fill(); k.fillStyle = CREAM; k.beginPath(); k.arc(x, y, 8, 0, 7); k.fill(); } });
      const [px, py] = (() => { const i = Math.min(2, Math.floor(u)), f = u - i; const a = pts[i], b = pts[Math.min(3, i + 1)]; return [a[0] + (b[0] - a[0]) * clamp(f), a[1] + (b[1] - a[1]) * clamp(f)]; })(); k.fillStyle = '#fbf6ea'; k.font = '64px Lilita'; k.textAlign = 'center'; k.fillText('✈', px, py + 20); k.restore(); m.material.map.needsUpdate = true; } }),
  // canal-side old town: the class arrives, map pins pop
  'ch4-013': S('ch4-013', { set: 'europeStreet', cam: C([0.6, 1.7, 8.6], [0, 1.9, -2], 0.06, 46), vcam: C([0.2, 1.7, 9.4], [0, 2.4, -2], 0.05, 46),
    cast: [mid(0, 3.4), card(NE, 'ned', -0.5, 3.4, 'full', 0.6, t => ({ ...life(t, 413), pose: POSES.present, brow: 'raised', mouth: 'grin', look: [0.6, -0.2], turn: 0.2 })),
      card(PE, 'peterF', 0.4, 3.5, 'full', 0.6, t => ({ ...life(t, 414), pose: POSES.rest, brow: 'raised', mouth: 'smile', look: [0.3, -0.3] })),
      card(MJ, 'mj', 1.3, 3.2, 'full', 0.6, t => ({ ...life(t, 415), pose: POSES.hold, brow: 'smug', mouth: 'smile', look: [-0.7, 0], flip: true })),
      card(KID2, 'kid2', -1.5, 3.0, 'full', 0.6, t => ({ ...life(t, 416), pose: POSES.wave, brow: 'raised', mouth: 'grin', look: [0.6, 0] })),
      card(KID3, 'kid3', 2.3, 2.8, 'full', 0.6, t => ({ ...life(t, 417), pose: POSES.rest, brow: 'neutral', mouth: 'smile', look: [-0.6, 0], flip: true }))],
    fx: (R, t) => { ['venice', 'prague', 'london'].forEach((nm, i) => { const g = prop(R, 'pin' + nm, () => { const g = new THREE.Group(); const m = quad(tagTex([nm], 520, 200, { size: 120 }), 1.3, 0.5); m.position.y = 0.55; g.add(m);
        const pin = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 12), new THREE.MeshLambertMaterial({ color: RED })); pin.rotation.x = Math.PI; pin.position.y = 0.15; g.add(pin); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), new THREE.MeshLambertMaterial({ color: RED })); hd.position.y = 0.32; g.add(hd); return g; });
      const P3 = VERT ? [[-0.75, 5.2, -1], [0.75, 4.4, -1], [-0.55, 3.6, -1]] : [[-3.2, 4.2, -1.5], [0, 4.8, -1.5], [3.2, 4.2, -1.5]]; g.position.set(...P3[i]); g.scale.setScalar(pop((t - 0.4 - i * 0.55) / 0.35)); g.visible = t > 0.4 + i * 0.55; }); } }),
  // Peter sneaks off; lovesick across a café table from MJ
  'ch4-014': S('ch4-014', { set: 'europeStreet', cam: C([-0.8, 1.45, 4.7], [-0.8, 1.2, 1.6], 0.08, 38), vcam: C([-0.8, 1.45, 7.0], [-0.8, 1.25, 1.6], 0.06, 38),
    cast: [mid(-0.8, 1.6), card(PE, 'peterF', -1.5, 1.6, 'full', 0.85, t => ({ ...life(t, 418), pose: poseAt(t, [[0, 'rest'], [1.0, 'chin']]), brow: 'worried', mouth: 'smile', look: [0.8, 0], turn: 0.25, tilt: 0.08 + tilt(t, 0.03), over: hearts(1.2, 2, '#f28aa8') })),
      card(MJ, 'mj', -0.1, 1.6, 'full', 0.85, t => ({ ...life(t, 419), pose: POSES.hold, brow: 'neutral', mouth: 'flat', look: [-0.3, 0.4], flip: true }))] }),
  'ch4-015': S('ch4-015', { set: 'europeStreet', cam: C([-1.2, 1.44, 4.6], [-1.3, 1.4, 2.7], 0.07, 34),
    cast: [card(PE, 'peterB', -1.3, 2.7, 'bust', 1.6, t => ({ ...life(t, 420), pose: POSES.chin, brow: 'worried', mouth: 'smile', look: [0.8, -0.2], tilt: 0.1 + tilt(t, 0.03), over: hearts(0.5, 3, '#f28aa8') }))] }),
  // phone insert: unknown caller (eyepatch icon only)
  'ch4-016': S('ch4-016', { set: 'void', cam: C([0, 1.5, 3.3], [0, 1.5, 0], 0.1, 40),
    fx: (R, t) => { const g = prop(R, 'phone', () => { const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.8, 0.09), new THREE.MeshLambertMaterial({ color: '#22222a' })); body.castShadow = true; g.add(body);
        const scr = quad(tex(440, 860, (k, W, H) => { const gr = k.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a3a6a'); gr.addColorStop(1, '#141a34'); k.fillStyle = gr; k.beginPath(); k.roundRect(0, 0, W, H, 40); k.fill();
          k.fillStyle = '#cfd8f0'; k.textAlign = 'center'; k.font = '44px Lilita'; k.fillText('incoming call', W / 2, 110); k.fillStyle = '#e8eaf2'; k.beginPath(); k.arc(W / 2, 300, 110, 0, 7); k.fill();
          k.fillStyle = '#14141a'; k.save(); k.translate(W / 2, 300); k.rotate(-0.5); k.fillRect(-120, -10, 240, 16); k.restore(); k.beginPath(); k.ellipse(W / 2 - 34, 290, 38, 30, -0.3, 0, 7); k.fill();
          k.fillStyle = '#fbf6ea'; k.font = '86px Lilita'; k.fillText('unknown', W / 2, 500); k.font = '40px Lilita'; k.fillStyle = '#9aa8d0'; k.fillText('caller id hidden', W / 2, 560);
          for (const [x, c] of [[110, '#d8463a'], [330, '#4ac86a']]) { k.fillStyle = c; k.beginPath(); k.arc(x, 740, 62, 0, 7); k.fill(); } }), 0.85, 1.66, { basic: true }); scr.position.z = 0.047; g.add(scr); return g; });
      g.position.set(0, 1.5, 0); const ring = Math.sin(t * 40) * 0.05 * (Math.floor(t * 2.2) % 2 === 0 ? 1 : 0.2); g.rotation.set(-0.08, 0.12, ring); g.scale.setScalar(pop(t / 0.3));
      for (let i = 0; i < 3; i++) { const a = prop(R, 'arc' + i, () => quad(tex(256, 256, (k) => { k.strokeStyle = '#d8463a'; k.lineWidth = 22; k.lineCap = 'round'; k.beginPath(); k.arc(128, 128, 90, -0.7, 0.7); k.stroke(); }), 0.5, 0.5, { basic: true }));
        const u = (t * 1.6 + i / 3) % 1; a.position.set(0.55 + u * 0.4, 2.2, 0.05); a.scale.setScalar(0.6 + u); a.material.opacity = 1 - u; const b = prop(R, 'arcL' + i, () => { const m = a.clone(); m.material = a.material; m.rotation.z = Math.PI; return m; }); b.position.set(-0.55 - u * 0.4, 2.2, 0.05); b.scale.setScalar(0.6 + u); } } }),
  // Ned falls in love with Betty (plane seats)
  'ch4-017': S('ch4-017', { set: 'planeCabin', cam: C([-0.95, 1.2, 0.05], [-1.0, 1.08, -1.3], 0.07, 52), vcam: C([-1.0, 1.15, 0.05], [-1.0, 1.08, -1.3], 0.05, 64),
    cast: [mid(-1.0, -1.2), card(BE, 'bettyB', VERT ? -1.28 : -1.45, -1.25, 'bust', 1.3, t => ({ ...life(t, 421), pose: POSES.rest, brow: at(t, [[0, 'neutral'], [0.8, 'raised']]), mouth: at(t, [[0, 'flat'], [0.9, 'smile']]), look: [0.8, 0], tilt: -0.06 + tilt(t, 0.02) }), { y: -0.34 }),
      card(NE, 'nedB', VERT ? -0.72 : -0.55, -1.15, 'bust', 1.3, t => ({ ...life(t, 422), pose: POSES.rest, brow: at(t, [[0, 'neutral'], [0.7, 'raised']]), mouth: at(t, [[0, 'flat'], [0.8, 'grin']]), look: [-0.8, 0], flip: true, tilt: 0.06 + tilt(t, 0.02), over: hearts(0.9, 3) }), { y: -0.34 })],
    label: { text: 'betty brant', world: [-1.45, 1.55, -1.25], side: 'left', from: 1.2, size: 96 } }),
  // the couple: matching sunglasses, holding hands
  'ch4-018': S('ch4-018', { set: 'europeStreet', cam: C([0.2, 1.5, 6.2], [0.1, 1.35, 2.8], 0.07, 40),
    cast: [mid(0.1, 2.8), card(NE, 'ned', -0.25, 2.8, 'full', 0.8, t => ({ ...life(t, 423), pose: { ua: [0.12, 0.3], fa: [0.08, 0.2], h: ['side', 'open'] }, brow: 'smug', mouth: 'grin', look: [0.2, 0], tilt: 0.04, over: shades() })),
      card(BE, 'betty', 0.42, 2.85, 'full', 0.8, t => ({ ...life(t, 424), pose: { ua: [0.12, 0.3], fa: [0.08, 0.2], h: ['side', 'open'] }, brow: 'smug', mouth: 'smile', look: [-0.2, 0], flip: true, tilt: -0.04, over: shades('#2a1a2a') }))] }),
  'ch4-019': S('ch4-019', { set: 'europeStreet', cam: C([1.0, 1.45, 5.0], [1.0, 1.42, 3.1], 0.06, 36),
    cast: [card(PE, 'peterB', 1.0, 3.1, 'bust', 1.6, t => ({ ...life(t, 425), pose: POSES.rest, brow: 'neutral', mouth: 'flat', look: at(t, [[0, [-0.8, 0]], [1.0, [0, 0]]]), tilt: -0.02 }))] }),
  // the polite break-up: a formal handshake across the café table
  'ch4-020': S('ch4-020', { set: 'europeStreet', cam: C([1.8, 1.4, 4.4], [1.8, 1.15, 1.1], 0.07, 38), vcam: C([1.8, 1.45, 6.6], [1.8, 1.2, 1.1], 0.06, 38),
    cast: [mid(1.8, 1.1), card(NE, 'ned', 1.15, 1.1, 'full', 0.85, t => ({ ...life(t, 426), pose: poseAt(t, [[0, 'rest'], [0.4, { ua: [0.12, 1.1], fa: [0.08, 0.35], h: ['side', 'open'] }]]), brow: 'neutral', mouth: 'flat', look: [0.8, 0], turn: 0.25, tilt: Math.sin(T() * 9) * 0.01 })),
      card(BE, 'betty', 2.45, 1.1, 'full', 0.85, t => ({ ...life(t, 427), pose: poseAt(t, [[0, 'rest'], [0.4, { ua: [0.12, 1.1], fa: [0.08, 0.35], h: ['side', 'open'] }]]), brow: 'neutral', mouth: 'flat', look: [0.8, 0], turn: 0.25, flip: true }))] }),
  // the treaty, stamped "mutual"
  'ch4-021': S('ch4-021', { set: 'europeStreet', cam: C([-0.8, 1.5, 2.45], [-0.8, 0.77, 1.6], 0.08, 34),
    fx: (R, t) => { const p = prop(R, 'treaty', () => { const m = quad(tex(512, 640, (k, W, H) => { k.fillStyle = '#f6ecd4'; k.fillRect(0, 0, W, H); k.fillStyle = INK; k.font = '86px Lilita'; k.textAlign = 'center'; k.fillText('treaty', W / 2, 110); k.font = '34px Lilita'; k.fillText('of very polite parting', W / 2, 160);
        k.strokeStyle = 'rgba(58,26,18,.35)'; k.lineWidth = 6; for (let i = 0; i < 6; i++) { k.beginPath(); k.moveTo(70, 220 + i * 44); k.lineTo(W - 70 - (i % 3) * 40, 220 + i * 44); k.stroke(); } k.font = '44px Lilita'; k.fillStyle = '#2a3a8a'; k.fillText('ned', 140, 580); k.fillText('betty', 380, 580); k.strokeStyle = INK; k.lineWidth = 3; k.beginPath(); k.moveTo(60, 595); k.lineTo(230, 595); k.moveTo(290, 595); k.lineTo(460, 595); k.stroke(); }), 0.42, 0.52); m.rotation.set(-Math.PI / 2, 0, 0.12); m.position.set(-0.8, 0.79, 1.6); return m; });
      const s = prop(R, 'stamp', () => { const m = quad(tex(400, 220, (k, W, H) => { k.strokeStyle = '#c8322e'; k.lineWidth = 16; k.beginPath(); k.roundRect(12, 12, W - 24, H - 24, 30); k.stroke(); k.fillStyle = '#c8322e'; k.font = '120px Lilita'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('mutual', W / 2, H / 2 + 6); }), 0.3, 0.165, { basic: true }); m.rotation.set(-Math.PI / 2, 0, -0.25); return m; });
      const k = clamp((t - 0.6) / 0.18); s.visible = t > 0.6; s.position.set(-0.78, 0.795 + (1 - k) * 0.25, 1.62); s.scale.setScalar(1 + (1 - k) * 0.6); s.material.opacity = 0.9; } }),
  // the gondola that has seen things; a heart balloon drifts off
  'ch4-022': S('ch4-022', { set: 'europeStreet', cam: C([-1.6, 1.25, -2.7], [-4.0, 0.5, -8.4], 0.1, 42),
    fx: (R, t) => { const g = prop(R, 'balloon', () => { const g = new THREE.Group(); const hs = new THREE.Shape(); hs.moveTo(0, -0.25); hs.bezierCurveTo(-0.45, 0.05, -0.25, 0.4, 0, 0.2); hs.bezierCurveTo(0.25, 0.4, 0.45, 0.05, 0, -0.25);
        const m = new THREE.Mesh(new THREE.ExtrudeGeometry(hs, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4 }), new THREE.MeshLambertMaterial({ color: '#e8465a', emissive: '#5a0a14' })); m.castShadow = true; g.add(m);
        const str = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.9, 4), new THREE.MeshBasicMaterial({ color: '#f2efe6' })); str.position.y = -0.72; g.add(str); return g; });
      g.position.set(-4.1 + t * 0.25, 1.1 + t * 0.55, -8.3 + t * 0.2); g.rotation.set(0, Math.sin(t) * 0.4, Math.sin(t * 1.5) * 0.15); } }),
  // the illusionist rises from green smoke (low angle)
  'ch4-023': S('ch4-023', { set: 'europeStreet', cam: C([0.6, 0.55, 3.6], [0, 1.9, -1.5], 0.08, 46),
    cast: [{ ...card(IL, 'illu', 0, -1.5, 'full', 0.9, t => ({ ...life(t, 428), pose: poseAt(t, [[0, 'rest'], [1.2, 'handsUp']]), brow: 'smug', look: [0, -0.2], alpha: sm(clamp((t - 0.3) / 0.9)) })), get y() { return 0.5 * (1 - sm(clamp((T() - 0.2) / 1.3))); } }],
    fx: (R, t) => { (R.smoke || []).forEach((m, i) => { m.material.opacity = Math.max(m.material.opacity, 0.55 * (0.6 + 0.4 * Math.sin(t * 2 + i))); }); },
    label: { text: 'mysterio', world: [0, 2.85, -1.5], side: 'right', from: 1.3 } }),
  // the illusion glitches; drones behind it
  'ch4-024': S('ch4-024', { set: 'europeStreet', cam: C([0.4, 1.2, 3.0], [0, 2.4, -1.5], 0.08, 50),
    cast: [{ ...card(IL, 'illu', 0, -1.5, 'full', 0.9, t => ({ ...life(t, 429), pose: POSES.handsUp, brow: 'smug', alpha: (Math.floor(t * 14) % 5 === 0 || (t > 1.4 && Math.floor(t * 20) % 3 === 0)) ? 0.25 : 0.95 })), get x() { const t = T(); return (Math.floor(t * 14) % 5 === 0) ? 0.12 * Math.sin(t * 90) : 0; } }],
    fx: (R, t) => { if (R.drones) { R.drones.visible = true; R.drones.children.forEach(d => d.scale.setScalar(1.4)); } (R.smoke || []).forEach((m, i) => { m.material.opacity = Math.max(m.material.opacity, 0.4); }); } }),
  // Peter hands over the tech glasses
  'ch4-025': S('ch4-025', { set: 'europeStreet', cam: C([0.0, 1.45, 4.4], [0, 1.25, 0.6], 0.07, 40), vcam: C([0.0, 1.45, 6.6], [0, 1.3, 0.6], 0.06, 40),
    cast: [mid(0, 0.6), card(PE, 'peterF', -0.75, 0.6, 'full', 0.8, t => ({ ...life(t, 430), pose: poseAt(t, [[0, 'rest'], [0.3, 'present']]), brow: 'raised', mouth: 'smile', look: [0.8, -0.2], turn: 0.25 })),
      card(IL, 'illu', 0.8, 0.4, 'full', 0.8, t => ({ ...life(t, 431), pose: poseAt(t, [[0, 'rest'], [0.9, 'present']]), brow: 'smug', look: [-0.6, 0], flip: true }))],
    fx: (R, t) => { const g = prop(R, 'glasses', glassesMesh); g.position.set(0.0, 1.3, 1.6); g.rotation.set(0, Math.sin(t * 2) * 0.2, 0); g.scale.setScalar(0.8 * pop((t - 0.4) / 0.3)); } }),
  // EDITH: sunglasses close-up with HUD lines
  'ch4-026': S('ch4-026', { set: 'europeStreet', cam: C([1.8, 1.05, 1.95], [1.8, 0.85, 1.1], 0.1, 38),
    fx: (R, t) => { const g = prop(R, 'glasses2', glassesMesh); g.position.set(1.8, 0.87, 1.15); g.rotation.set(0, 0.15, 0); g.scale.setScalar(1);
      const h = prop(R, 'hud', () => { const m = quad(tex(512, 256, () => {}), 0.7, 0.35, { basic: true }); m.material.blending = THREE.AdditiveBlending; m.material.depthWrite = false; return m; }); h.position.set(1.8, 1.1, 1.1);
      const cv = h.material.map.userData.cv, k = cv.getContext('2d'), u = clamp((t - 0.2) / 1.0); k.clearRect(0, 0, 512, 256); k.strokeStyle = '#6af0b8'; k.fillStyle = '#6af0b8'; k.lineWidth = 5;
      k.beginPath(); k.arc(256, 128, 70 * u, 0, 7); k.stroke(); k.beginPath(); k.moveTo(256 - 110 * u, 128); k.lineTo(256 + 110 * u, 128); k.moveTo(256, 128 - 100 * u); k.lineTo(256, 128 + 100 * u); k.stroke();
      for (let i = 0; i < 5; i++) { const w = 120 * clamp(u * 5 - i); k.fillRect(30, 40 + i * 30, w, 6); k.fillRect(482 - w, 40 + i * 30, w, 6); } k.font = '40px Lilita'; k.textAlign = 'center'; if (t > 0.9) k.fillText('access granted', 256, 240); h.material.map.needsUpdate = true; },
    label: { text: "edith", world: [1.8, 0.9, 1.15], side: 'left', from: 0.6 } }),
  // a swarm of drones lights up the sky
  'ch4-027': S('ch4-027', { set: 'europeStreet', cam: C([0.8, 1.3, 1.6], [0, 5.6, -9], 0.06, 60),
    fx: (R, t) => { if (!R.drones) return; R.drones.visible = true; R.drones.children.forEach((d, i) => { d.scale.setScalar(1.8); const s = prop(R, 'dg' + i, () => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: '#8af0c0', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); sp.scale.setScalar(1.2); return sp; });
      s.position.copy(d.position); s.position.y -= 0.03; s.material.opacity = clamp((t - 0.2 - (i % 9) * 0.12) / 0.2) * (0.75 + 0.25 * Math.sin(t * 6 + i)); }); } }),
  // that goes badly: facepalm
  'ch4-028': S('ch4-028', { set: 'europeStreet', cam: C([0.6, 1.44, 4.9], [0.6, 1.4, 3.0], 0.07, 34),
    cast: [card(PE, 'peterB', 0.6, 3.0, 'bust', 1.6, t => ({ ...life(t, 432), pose: poseAt(t, [[0, 'rest'], [0.35, { ua: [0.12, 0.55], fa: [0.08, 2.6], h: ['side', 'open'] }]]), brow: at(t, [[0, 'raised'], [0.35, 'sad']]), mouth: at(t, [[0, 'o'], [0.35, 'flat']]), blink: t > 0.4 ? 1 : life(t, 432).blink, look: [0, 0.3], tilt: -0.08 }))] }),
  // the guy in the chair, on vacation: sunglasses + smoothie at the café
  'ch4-029': S('ch4-029', { set: 'europeStreet', cam: C([-2.3, 1.3, 3.75], [-2.75, 1.12, 1.6], 0.07, 40),
    cast: [card(NE, 'nedB', -2.55, 1.85, 'bust', 1.4, t => ({ ...life(t, 433), pose: POSES.hips, brow: 'smug', mouth: 'grin', look: [0.2, 0], tilt: 0.05, over: shades() }), { y: -0.32 })],
    fx: (R, t) => { const g = prop(R, 'smoothie', () => { const g = new THREE.Group(); const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.2, 14), new THREE.MeshLambertMaterial({ color: '#f28ab0' })); cup.position.y = 0.1; g.add(cup); const lid = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 8, 0, 6.3, 0, 1.5), new THREE.MeshLambertMaterial({ color: '#fbf6ea' })); lid.position.y = 0.2; g.add(lid);
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 6), new THREE.MeshLambertMaterial({ color: '#3f7fb8' })); st.position.set(0.02, 0.3, 0); st.rotation.z = -0.25; g.add(st); return g; }); g.position.set(-3.2, 0.78, 1.3); },
    label: { text: 'guy in the chair (on vacation)', world: [-2.55, 1.6, 1.85], side: 'right', from: 0.4, size: 74 } }),
  // the empty gaming chair back home
  'ch4-030': S('ch4-030', { ...P.s14a }),
  // London: ducking on the bridge, drones overhead
  'ch4-031': S('ch4-031', { set: 'bridgeNight', cam: C([-4.2, 1.2, 2.6], [0.5, 3.6, -10], 0.07, 55), vcam: C([-3.6, 1.2, 2.6], [-1.6, 2.6, -10], 0.06, 55),
    cast: [mid(-1.8, -2.2), card(MJ, 'mj', -2.6, -2.1, 'full', 0.6, t => ({ ...life(t, 434), pose: POSES.cover, brow: 'worried', mouth: 'o', look: [0.4, -0.6], lean: 0.12 })),
      card(NE, 'ned', -1.8, -2.3, 'full', 0.6, t => ({ ...life(t, 435), pose: POSES.headHold, brow: 'shock', mouth: 'o', look: [0.3, -0.7], lean: 0.1 })),
      card(BE, 'betty', -1.0, -2.2, 'full', 0.6, t => ({ ...life(t, 436), pose: POSES.cover, brow: 'worried', mouth: 'o', look: [-0.3, -0.6], lean: -0.1, flip: true }))] }),
  'ch4-032': S('ch4-032', { set: 'bridgeNight', cam: C([-1.0, 1.25, 0.9], [-1.05, 1.5, -2.0], 0.08, 44), vcam: C([-1.0, 1.3, 2.0], [-1.05, 1.45, -2.0], 0.06, 44),
    cast: [mid(-1.05, -1.6), card(NE, 'nedB', -1.45, -1.6, 'bust', 1.3, t => ({ ...life(t, 437), pose: POSES.headHold, brow: 'shock', mouth: 'o', look: [0.3, -0.8], tilt: 0.08 }), { y: -0.18 }),
      card(BE, 'bettyB', -0.6, -1.7, 'bust', 1.3, t => ({ ...life(t, 438), pose: POSES.cover, brow: 'worried', mouth: 'o', look: [-0.4, -0.8], flip: true, tilt: -0.06 }), { y: -0.18 })] }),
  // the giant illusion monster over the river
  'ch4-033': S('ch4-033', { set: 'bridgeNight', cam: C([0.5, 0.6, -1.6], [0, 9.5, -24], 0.06, 62) }),
  'ch4-034': S('ch4-034', { set: 'bridgeNight', cam: C([0.5, 0.8, -1.6], [0, 12.5, -24], 0.35, 54) }),
  // sunset: Ned and Betty wave at the camera
  'ch4-035': S('ch4-035', { set: 'europeStreet', cam: C([-0.2, 1.6, 7.4], [0.1, 1.6, 2.6], 0.06, 40),
    cast: [mid(0.1, 2.9), card(NE, 'ned', -0.35, 2.9, 'full', 0.75, t => ({ ...life(t, 439), pose: poseAt(t, [[0, 'rest'], [0.3, 'wave'], [0.8, { ua: [0.12, 2.3], fa: [0.08, 0.2], h: ['side', 'open'] }], [1.2, 'wave'], [1.6, { ua: [0.12, 2.3], fa: [0.08, 0.2], h: ['side', 'open'] }]]), brow: 'raised', mouth: 'grin', look: [0, 0] })),
      card(BE, 'betty', 0.55, 2.95, 'full', 0.75, t => ({ ...life(t, 440), pose: poseAt(t, [[0, 'rest'], [0.45, 'wave'], [0.95, { ua: [0.12, 2.3], fa: [0.08, 0.2], h: ['side', 'open'] }], [1.4, 'wave']]), brow: 'raised', mouth: 'smile', look: [0, 0], flip: true }))],
    fx: (R, t) => { R.lights.forEach(([l, i]) => { if (l.isDirectionalLight) l.intensity = i * 0.8; }); } }),
  // his helmet reflection smirks, then fades
  'ch4-036': S('ch4-036', { set: 'europeStreet', cam: C([0.2, 1.48, 3.0], [0.1, 1.5, 1.1], 0.09, 34),
    cast: [card(IL, 'illuB', 0.1, 1.1, 'bust', 1.6, t => ({ ...life(t, 441), pose: POSES.rest, brow: at(t, [[0, 'neutral'], [0.7, 'smug']]), look: [0, 0], tilt: 0.05, alpha: 1 - sm(clamp((t - 1.6) / 1.2)) }))],
    fx: (R, t) => { (R.smoke || []).forEach((m) => { m.material.opacity = Math.max(m.material.opacity, 0.35 * clamp((t - 1.5) / 0.6)); }); } }),
};
let _glow = null; function glowTex() { if (_glow) return _glow; _glow = tex(64, 64, (k) => { const g = k.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = g; k.fillRect(0, 0, 64, 64); }); return _glow; }
function glassesMesh() { const g = new THREE.Group(); const lm = new THREE.MeshLambertMaterial({ color: '#1a1a24', emissive: '#0a1a14' }), fm = new THREE.MeshLambertMaterial({ color: '#2a2a32' });
  for (const d of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.015, 20), lm); l.rotation.x = Math.PI / 2; l.scale.set(1.15, 1, 0.85); l.position.set(d * 0.09, 0, 0); g.add(l); const arm = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.012, 0.2), fm); arm.position.set(d * 0.17, 0.02, -0.1); g.add(arm); }
  const br = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.012, 0.012), fm); br.position.y = 0.03; g.add(br); g.children.forEach(m => m.castShadow = true); return g; }
