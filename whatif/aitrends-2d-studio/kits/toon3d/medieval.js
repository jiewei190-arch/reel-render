// kits/toon3d/medieval.js — late-medieval town pack for the Toon 3D style (first used by the dancing-plague-1518 Short).
// Original, generic designs: no real coats of arms, no logos.
//
//   import { MSETS, MP, timeOfDay } from '/kits/toon3d/medieval.js';     (also registered on SETS: SETS.medievalSquare ...)
//   const st = toonStage(T, { light: 'sunny', fov: 38 }); const sky = sunnySky(st, { clouds: 8 });
//   const set = SETS.medievalSquare(st, { time: 'day' });            set.update(t) in draw()
//
// Sets (each returns { group, spots, cams, update(t), ...extras } like sets.js):
//   medievalSquare(st, { time: 'day'|'dusk'|'night', stall, fountain, spire, stage: false|k, seed })
//      half-timbered houses round a cobbled square, a fountain, a market stall, a cathedral spire over the roofs.
//      Extras: .stage (MP.stage, hidden unless opts.stage), .door (the notice door, front-left house), .notice (hidden until shown)
//   councilRoom(st, { seed })     plain plaster chamber, plank floor, long oak table, stools, window light, candles, a plain hanging cloth
//   countryRoad(st, { time: 'dawn'|'day' })   dirt road to a small stone chapel (shrine), round trees, grass, low fence
// Props (MP.*, outlined groups with .at/.s like props.js): timberHouse, fountain, spire, stage (.build(k)), drum, pipe, notice, hammer,
//   tree, chapel, bench, candle
// timeOfDay(st, sky, k, from = 'sunny', to = 'dusk'): blends key/fill/hemi light and the sunnySky dome colours (0 = from, 1 = to).
import { THREE, toon, canvasTex, outline, rbox, box, cyl, ball, lathe, plane, blob, LIGHT } from './toon.js';
import * as PR from './props.js';
import { rng, clamp, lerp } from '/engine/core.js';
import { shadeHex } from './rig.js';
import { SETS } from './sets.js';

const G = PR.propGroup;
const done = (g, px = 2.6) => { outline(g, { px }); return g; };
const _tx = new Map();
const cached = (k, f) => (_tx.has(k) ? _tx.get(k) : (_tx.set(k, f()), _tx.get(k)));
const flatM = (m) => { m.userData.noOutline = true; return m; };

// ---------- textures ----------
export const MTEX = {
  // half-timbered front: plaster panels framed by dark oak beams (posts, rails, braces)
  timber: (base = '#efe2c4', beam = '#4a2e1e', bays = 3, floors = 2, seed = 1) => cached(`tim${base}${beam}${bays}${floors}${seed}`, () => canvasTex(512, 512, (g, W, H) => {
    const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 50; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '120,90,60'},.06)`; g.beginPath(); g.arc(r() * W, r() * H, 10 + r() * 30, 0, 7); g.fill(); }
    g.strokeStyle = beam; g.lineCap = 'square'; const bw = W / bays, fh = H / floors;
    g.lineWidth = 22; g.strokeRect(11, 11, W - 22, H - 22);
    for (let f = 1; f < floors; f++) { g.beginPath(); g.moveTo(0, f * fh); g.lineTo(W, f * fh); g.stroke(); }
    g.lineWidth = 16; for (let b = 1; b < bays; b++) { g.beginPath(); g.moveTo(b * bw, 0); g.lineTo(b * bw, H); g.stroke(); }
    g.lineWidth = 12; for (let f = 0; f < floors; f++) for (let b = 0; b < bays; b++) { if ((b + f + seed) % 2) continue; const x0 = b * bw, y0 = f * fh; g.beginPath(); if ((b + f) % 4 < 2) { g.moveTo(x0 + 8, y0 + fh - 8); g.lineTo(x0 + bw - 8, y0 + 8); } else { g.moveTo(x0 + 8, y0 + 8); g.lineTo(x0 + bw - 8, y0 + fh - 8); } g.stroke(); }
    g.fillStyle = 'rgba(40,25,15,.18)'; g.fillRect(0, H - 14, W, 14);
  })),
  dirt: (base = '#b89a6a', rep = [2, 8]) => { const t = cached(`dirt${base}`, () => canvasTex(256, 256, (g, W, H) => { const r = rng(11); g.fillStyle = base; g.fillRect(0, 0, W, H); for (let i = 0; i < 140; i++) { g.fillStyle = shadeHex(base, (r() - 0.5) * 0.25); g.beginPath(); g.ellipse(r() * W, r() * H, 3 + r() * 8, 2 + r() * 5, r() * 3, 0, 7); g.fill(); } g.strokeStyle = 'rgba(90,60,30,.25)'; g.lineWidth = 6; for (const x of [0.32, 0.68]) { g.beginPath(); g.moveTo(W * x, 0); g.lineTo(W * x, H); g.stroke(); } })); const c = t.clone(); c.needsUpdate = true; c.repeat.set(...rep); return c; },
  grass: (base = '#7aa04a', rep = [8, 8]) => { const t = cached(`gr${base}`, () => canvasTex(256, 256, (g, W, H) => { const r = rng(12); g.fillStyle = base; g.fillRect(0, 0, W, H); for (let i = 0; i < 300; i++) { g.fillStyle = shadeHex(base, (r() - 0.5) * 0.22); g.fillRect(r() * W, r() * H, 3, 7); } })); const c = t.clone(); c.needsUpdate = true; c.repeat.set(...rep); return c; },
  notice: (txt = 'NO PUBLIC DANCING') => cached(`nt${txt}`, () => canvasTex(512, 640, (g, W, H) => {
    g.fillStyle = '#f3e7c8'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(120,80,40,.35)'; g.lineWidth = 10; g.strokeRect(18, 18, W - 36, H - 36);
    g.fillStyle = '#3a2012'; g.textAlign = 'center'; g.textBaseline = 'middle'; const words = txt.split(' ');
    const lines = words.length > 2 ? [words.slice(0, words.length - 1).join(' '), words[words.length - 1]] : [txt];
    g.font = '900 92px Nunito, sans-serif'; if (lines.length > 1) { g.font = '900 84px Nunito, sans-serif'; const w0 = g.measureText(lines[0]).width; const fs = Math.min(84, 84 * (W - 80) / w0); g.font = `900 ${fs}px Nunito, sans-serif`; g.fillText(lines[0], W / 2, H * 0.36); g.font = '900 104px Nunito, sans-serif'; g.fillStyle = '#a3241c'; g.fillText(lines[1], W / 2, H * 0.56); } else g.fillText(txt, W / 2, H / 2);
    g.fillStyle = '#a3241c'; g.beginPath(); g.arc(W / 2, H * 0.8, 38, 0, 7); g.fill(); g.strokeStyle = '#6a1410'; g.lineWidth = 6; g.stroke();
  })),
  cloth: (a = '#2f4a6a', b = '#d8b04a') => cached(`cl${a}${b}`, () => canvasTex(128, 256, (g, W, H) => { g.fillStyle = a; g.fillRect(0, 0, W, H); g.fillStyle = b; g.fillRect(W * 0.42, 0, W * 0.16, H); g.fillRect(0, H * 0.3, W, H * 0.06); g.fillStyle = shadeHex(a, -0.25); g.beginPath(); g.moveTo(0, H); g.lineTo(W / 2, H * 0.88); g.lineTo(W, H); g.fill(); })),
};
const texM = (t) => PR.texMat(t);

// ---------- props ----------
// half-timbered town house: plaster + oak frame front (built on props.facade), steep tiled gable roof, shuttered windows, optional jetty
export function timberHouse(o = {}) {
  const { w = 4, h = 5.4, d = 4, color = '#efe2c4', beam = '#4a2e1e', roof = '#a4472e', seed = 1, door = true, shutters = '#3f6a5a', windows = 2 } = o;
  const g = G(PR.facade({ w, h, d, color, trim: beam, door, windows: 0, roof: false, seed }));
  // timber face (slightly proud of the plaster)
  const face = flatM(new THREE.Mesh(new THREE.PlaneGeometry(w, h - 0.5), texM(MTEX.timber(color, beam, Math.max(2, Math.round(w / 1.4)), 2, seed)))); face.position.set(0, 0.5 + (h - 0.5) / 2, 0.012); face.receiveShadow = true; g.add(face);
  // windows on the upper floor with shutters + a flower box
  for (let i = 0; i < windows; i++) { const x = -w / 2 + ((i + 0.5) * w) / windows; const y = h * 0.7;
    g.add(rbox(0.72, 0.86, 0.08, '#2a2230', x, y, 0.03, 0.02), rbox(0.86, 0.1, 0.2, beam, x, y - 0.5, 0.08, 0.02));
    for (const s of [-1, 1]) g.add(rbox(0.3, 0.86, 0.05, shutters, x + s * 0.52, y, 0.07, 0.02));
    g.add(rbox(0.7, 0.16, 0.2, '#7a4a2a', x, y - 0.38, 0.14, 0.03)); for (let k = 0; k < 3; k++) g.add(ball(0.08, ['#d0443a', '#f2c230', '#e86aa0'][k], x - 0.22 + k * 0.22, y - 0.25, 0.16, 8)); }
  // gable roof (triangular prism) with a ridge beam
  const rh = w * 0.55, sh = new THREE.Shape(); sh.moveTo(-w / 2 - 0.25, 0); sh.lineTo(w / 2 + 0.25, 0); sh.lineTo(0, rh); sh.closePath();
  const gable = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: d + 0.3, bevelEnabled: false }), texM(MTEX.timber(color, beam, 2, 1, seed + 3)));
  gable.position.set(0, h, -d - 0.15); gable.castShadow = gable.receiveShadow = true; g.add(gable);
  const rt = PR.TEX.roof(roof, [4, 2]);
  for (const s of [-1, 1]) { const len = Math.hypot(w / 2 + 0.45, rh + 0.15); const p = new THREE.Mesh(new THREE.BoxGeometry(len, 0.16, d + 0.6), texM(rt)); p.position.set(s * (w / 4 + 0.1), h + rh / 2 + 0.08, -d / 2); p.rotation.z = -s * Math.atan2(rh, w / 2 + 0.25); p.castShadow = true; g.add(p); }
  g.add(cyl(0.09, 0.09, d + 0.7, shadeHex(roof, -0.3), 0, h + rh + 0.12, -d / 2).rotateX(Math.PI / 2));
  return done(g, 2.2);
}
// stone fountain: octagonal basin, pillar, top bowl, water
export function fountain(o = {}) {
  const { stone = '#cbb8a0', water = '#7ec4e8' } = o;
  const g = G(lathe([[0.001, 0], [1.25, 0], [1.3, 0.1], [1.3, 0.62], [1.15, 0.66], [1.1, 0.2], [0.001, 0.2]], stone, 8));
  const wm = new THREE.Mesh(new THREE.CircleGeometry(1.12, 24), toon(water, { emissive: new THREE.Color(water), emissiveIntensity: 0.25 })); wm.rotation.x = -Math.PI / 2; wm.position.y = 0.52; wm.userData.noOutline = true; g.add(wm);
  g.add(cyl(0.18, 0.24, 1.5, stone, 0, 0.9, 0, 12), lathe([[0.001, 0], [0.5, 0.08], [0.62, 0.26], [0.001, 0.2]], stone, 12).translateY(1.6), ball(0.16, stone, 0, 2.0, 0, 12));
  const wt = new THREE.Mesh(new THREE.CircleGeometry(0.52, 16), toon(water, { emissive: new THREE.Color(water), emissiveIntensity: 0.25 })); wt.rotation.x = -Math.PI / 2; wt.position.y = 1.84; wt.userData.noOutline = true; g.add(wt);
  // four water spouts (static arcs)
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; const c = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.035, 6, 14, Math.PI * 0.5), toon(water, { emissive: new THREE.Color(water), emissiveIntensity: 0.4 })); c.position.set(Math.cos(a) * 0.62, 1.4, Math.sin(a) * 0.62); c.rotation.y = -a; c.userData.noOutline = true; g.add(c); }
  g.add(blob(1.6, 0.3));
  return done(g, 2.4);
}
// gothic cathedral tower + spire (background silhouette, pink sandstone)
export function spire(o = {}) {
  const { color = '#c98a7a', h = 26 } = o; const g = G(); const dk = shadeHex(color, -0.15);
  g.add(rbox(9, h * 0.42, 6, dk, 0, h * 0.21, 0, 0.1));                                  // nave block
  const sh = new THREE.Shape(); sh.moveTo(-4.7, 0); sh.lineTo(4.7, 0); sh.lineTo(0, 3.6); sh.closePath(); const nr = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 6, bevelEnabled: false }), toon(shadeHex(color, -0.3))); nr.position.set(0, h * 0.42, -3); g.add(nr);
  g.add(rbox(3.6, h * 0.62, 3.6, color, 3.2, h * 0.31, 1.2, 0.1));                         // tower
  for (let i = 0; i < 3; i++) g.add(rbox(0.6, 3, 0.2, shadeHex(color, -0.4), 3.2 - 0.9 + i * 0.9, h * 0.5, 3.02, 0.05)); // lancet windows
  g.add(cyl(1.3, 1.6, 2.6, color, 3.2, h * 0.62 + 1.3, 1.2, 8));                            // octagon
  const cone = new THREE.Mesh(new THREE.ConeGeometry(1.3, h * 0.36, 8), toon(color)); cone.position.set(3.2, h * 0.62 + 2.6 + h * 0.18, 1.2); g.add(cone);
  g.add(ball(0.22, '#e8c25a', 3.2, h * 0.62 + 2.6 + h * 0.36 + 0.1, 1.2, 10));
  return done(g, 2.0);
}
// wooden stage, built plank by plank: .build(k) 0..1 (legs, then planks pop in, then rail)
export function stage(o = {}) {
  const { w = 4.6, d = 2.8, h = 0.7, color = '#9a6a3a' } = o; const g = G(); const parts = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = cyl(0.09, 0.09, h, shadeHex(color, -0.25), sx * (w / 2 - 0.2), h / 2, sz * (d / 2 - 0.2), 8); g.add(l); parts.push(l); }
  const n = 7; for (let i = 0; i < n; i++) { const p = rbox(w / n - 0.04, 0.12, d, i % 2 ? color : shadeHex(color, 0.08), -w / 2 + (i + 0.5) * w / n, h + 0.06, 0, 0.02); g.add(p); parts.push(p); }
  const steps = rbox(1.0, 0.3, 0.6, shadeHex(color, -0.1), w / 2 - 0.8, 0.15, d / 2 + 0.3, 0.03); g.add(steps); parts.push(steps);
  const bunting = G(); const bt = cached('bunting', () => canvasTex(512, 64, (x, W, H) => { const cs = ['#c0392b', '#f2c230', '#3f6fa8', '#5f8a3a']; for (let i = 0; i < 12; i++) { x.fillStyle = cs[i % 4]; x.beginPath(); x.moveTo(i * W / 12, 0); x.lineTo((i + 1) * W / 12, 0); x.lineTo((i + 0.5) * W / 12, H); x.closePath(); x.fill(); } }));
  for (const sx of [-1, 1]) bunting.add(cyl(0.05, 0.05, 2.4, shadeHex(color, -0.25), sx * (w / 2 - 0.15), h + 1.2, -d / 2 + 0.15, 8));
  const flags = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.3, 0.35), new THREE.MeshToonMaterial({ map: bt, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })); flags.position.set(0, h + 2.2, -d / 2 + 0.15); flags.userData.noOutline = true; bunting.add(flags); g.add(bunting); parts.push(bunting);
  g.add(blob(Math.max(w, d) * 0.6, 0.25));
  done(g, 2.4); parts.forEach(p => { p.userData.base = p.scale.clone(); });
  g.top = h + 0.12;
  g.build = (k) => { const m = parts.length; parts.forEach((p, i) => { const a = clamp(k * m - i); const s = a <= 0 ? 0 : a < 1 ? 1.25 * Math.sin(a * Math.PI * 0.62) / Math.sin(Math.PI * 0.62) : 1; p.visible = a > 0; p.scale.copy(p.userData.base).multiplyScalar(Math.max(0.001, Math.min(1.25, s))); }); };
  return g;
}
export const drum = (o = {}) => { const { color = '#c0392b' } = o; const g = G(cyl(0.32, 0.32, 0.5, color, 0, 0, 0, 18), cyl(0.33, 0.33, 0.05, '#f0e4c8', 0, 0.26, 0, 18), cyl(0.34, 0.34, 0.06, '#7a5032', 0, -0.24, 0, 18)); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.add(cyl(0.012, 0.012, 0.5, '#f0e4c8', Math.cos(a) * 0.33, 0, Math.sin(a) * 0.33, 4).rotateZ(i % 2 ? 0.5 : -0.5)); } return done(g, 2.4); };
export const pipe = () => done(G(cyl(0.035, 0.05, 0.75, '#8a5a32', 0, 0, 0, 10), cyl(0.07, 0.05, 0.08, '#6a4228', 0, -0.38, 0, 10)), 2.4);
export const stick = () => done(G(cyl(0.022, 0.022, 0.5, '#6a4228', 0, 0, 0, 6), ball(0.05, '#e8dcc0', 0, 0.26, 0, 8)), 2.2);
export const hammer = () => done(G(cyl(0.03, 0.03, 0.5, '#6a4228', 0, 0, 0, 6), rbox(0.22, 0.1, 0.1, '#7a7a80', 0, 0.26, 0, 0.02)), 2.4);
// paper notice (canvas text) — `.paper` is the sheet mesh
export function notice(o = {}) { const { txt = 'NO PUBLIC DANCING', w = 0.95 } = o; const g = G(); const p = new THREE.Mesh(new THREE.BoxGeometry(w, w * 1.25, 0.02), [toon('#e8dcc0'), toon('#e8dcc0'), toon('#e8dcc0'), toon('#e8dcc0'), toon('#ffffff', { map: MTEX.notice(txt) }), toon('#e8dcc0')]); p.castShadow = true; g.add(p); g.add(ball(0.035, '#5a5a60', 0, w * 0.55, 0.02, 6)); g.paper = p; return done(g, 2.0); }
// round toon tree
export function tree(o = {}) { const { h = 3.2, color = '#5f8a3a', seed = 1 } = o; const r = rng(seed); const g = G(cyl(0.16, 0.24, h * 0.55, '#6a4a2e', 0, h * 0.275, 0, 8)); for (let i = 0; i < 4; i++) g.add(ball(0.75 + r() * 0.45, shadeHex(color, (r() - 0.5) * 0.15), (r() - 0.5) * 0.9, h * 0.62 + r() * 0.7, (r() - 0.5) * 0.9, 14)); g.add(blob(1.1, 0.28)); return done(g, 2.2); }
// small stone chapel with a bell cote (the shrine)
export function chapel(o = {}) {
  const { stone = '#d8ccb4', roof = '#6a5a5a' } = o; const g = G(); const w = 4, h = 3.4, d = 6;
  const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), texM(PR.TEX.stone(stone, [2, 2]))); wall.position.set(0, h / 2, -d / 2); wall.castShadow = wall.receiveShadow = true; g.add(wall);
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, 2.2); sh.closePath(); const gb = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }), texM(PR.TEX.stone(stone, [1, 1]))); gb.position.set(0, h, -d); gb.castShadow = true; g.add(gb);
  for (const s of [-1, 1]) { const len = Math.hypot(w / 2 + 0.3, 2.3); const p = new THREE.Mesh(new THREE.BoxGeometry(len, 0.15, d + 0.4), texM(PR.TEX.roof(roof, [4, 2]))); p.position.set(s * (w / 4 + 0.08), h + 1.15, -d / 2); p.rotation.z = -s * Math.atan2(2.2, w / 2); p.castShadow = true; g.add(p); }
  g.add(rbox(1.2, 2.0, 0.12, '#5a3a22', 0, 1.0, 0.03, 0.04), rbox(1.5, 0.25, 0.25, shadeHex(stone, -0.2), 0, 2.15, 0.05, 0.05));
  g.add(rbox(0.9, 1.3, 0.8, stone, 0, h + 2.6, -0.4, 0.05), rbox(0.5, 0.6, 0.9, '#3a2a24', 0, h + 2.65, -0.4, 0.03), ball(0.2, '#c9a14a', 0, h + 2.55, -0.4, 10));
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.0, 4), toon(roof)); tip.position.set(0, h + 3.75, -0.4); tip.rotation.y = Math.PI / 4; g.add(tip);
  g.add(box(0.08, 0.55, 0.08, '#c9a14a', 0, h + 4.5, -0.4), box(0.32, 0.08, 0.08, '#c9a14a', 0, h + 4.58, -0.4));
  g.add(rbox(0.5, 0.7, 0.1, '#e8c25a', -1.2, 2.0, 0.02, 0.2), rbox(0.5, 0.7, 0.1, '#e8c25a', 1.2, 2.0, 0.02, 0.2));
  return done(g, 2.2);
}
export const bench = (o = {}) => { const { w = 2.4, color = '#7a5032' } = o; const g = G(rbox(w, 0.1, 0.45, color, 0, 0.55, 0, 0.03)); for (const sx of [-1, 1]) g.add(rbox(0.1, 0.55, 0.4, shadeHex(color, -0.2), sx * (w / 2 - 0.2), 0.275, 0, 0.02)); return done(g, 2.4); };
export const candle = () => { const g = G(cyl(0.05, 0.05, 0.3, '#f2ead6', 0, 0.15, 0, 8)); const f = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffd27a' })); f.scale.set(1, 1.8, 1); f.position.y = 0.36; f.userData.noOutline = true; g.add(f); return done(g, 2.0); };
export const MP = { timberHouse, fountain, spire, stage, drum, pipe, stick, hammer, notice, tree, chapel, bench, candle };

// ---------- lighting blend ----------
const _ca = new THREE.Color(), _cb = new THREE.Color();
const lc = (a, b, k) => '#' + _ca.set(a).lerp(_cb.set(b), k).getHexString();
const DOME = { sunny: ['#2b7fd0', '#83c2ee', '#f2e3bd'], dusk: ['#3a3a78', '#c87a7a', '#f5b070'], dawn: ['#5a78b8', '#e8b0a0', '#ffd8a8'], night: ['#0e1430', '#1e2550', '#3a3466'] };
export function timeOfDay(st, sky, k, from = 'sunny', to = 'dusk') {
  const A = LIGHT[from] || LIGHT.sunny, B = LIGHT[to] || LIGHT.dusk; k = clamp(k);
  st.hemi.color.set(lc(A.sky, B.sky, k)); st.hemi.groundColor.set(lc(A.ground, B.ground, k)); st.hemi.intensity = lerp(A.ambient, B.ambient, k);
  st.key.color.set(lc(A.key[0], B.key[0], k)); st.key.intensity = lerp(A.key[1], B.key[1], k);
  const tg = st.key.target.position; const kp = A.key[2].map((v, i) => lerp(v, B.key[2][i], k)); st.key.position.set(tg.x + kp[0], tg.y + kp[1], tg.z + kp[2]);
  st.fill.color.set(lc(A.fill[0], B.fill[0], k)); st.fill.intensity = lerp(A.fill[1], B.fill[1], k);
  if (sky?.dome) { const da = DOME[from] || DOME.sunny, db = DOME[to] || DOME.dusk; const u = sky.dome.material.uniforms; u.a.value.set(lc(da[0], db[0], k)); u.b.value.set(lc(da[1], db[1], k)); u.c.value.set(lc(da[2], db[2], k)); u.glowK.value = lerp(0.55, 0.25, k); }
}
LIGHT.dawn = { sky: '#e8c8d8', ground: '#7a6a5a', ambient: 1.05, key: ['#ffc890', 2.4, [-9, 5, 4]], fill: ['#a8b8f0', 0.55, [8, 5, 6]], bg: DOME.dawn, exposure: 1.0 };

// ---------- sets ----------
const texFloor = (w, d, tex) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), texM(tex)); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; m.userData.noOutline = true; return m; };
const HOUSE_COL = ['#efe2c4', '#f2d6a8', '#e8c8b8', '#dfe4d0', '#f0dcb4', '#e6d2c0'];
const ROOF_COL = ['#a4472e', '#8a3a2a', '#b5543a', '#7a4a3a'];
const SHUT_COL = ['#3f6a5a', '#7a3a2a', '#3a5a7a', '#5a6a3a'];

// MEDIEVAL SQUARE (Strasbourg-like, generic): camera at +Z looking toward -Z. Centre of the square = [0, 0].
export function medievalSquare(st, o = {}) {
  const { seed = 1, stall = true, fountain: hasFountain = true, spire: hasSpire = true } = o; const r = rng(seed); const g = new THREE.Group(); st.add(g); const fx = [];
  g.add(texFloor(44, 44, PR.TEX.cobble('#b8a890', [12, 12])));
  // back row (facing +Z), left and right rows (facing the centre), plus front corners so wide/low shots never see the void
  const row = (n, x0, z0, dx, dz, ry, i0) => { for (let i = 0; i < n; i++) { const w = 3.6 + r() * 1.2, h = 5.0 + r() * 2.0; const k = i0 + i; g.add(timberHouse({ w, h, d: 4, color: HOUSE_COL[k % HOUSE_COL.length], roof: ROOF_COL[k % ROOF_COL.length], shutters: SHUT_COL[k % SHUT_COL.length], seed: k + 1, windows: w > 4.2 ? 3 : 2 }).at(x0 + dx * i, 0, z0 + dz * i, ry)); } };
  row(5, -9.2, -10, 4.6, 0, 0, 0);
  row(4, -10.5, -6.5, 0, 4.6, Math.PI / 2, 5);
  row(4, 10.5, -6.5, 0, 4.6, -Math.PI / 2, 9);
  row(2, -6.5, 12.5, 13, 0, Math.PI, 13);
  if (hasFountain) g.add(fountain().at(-3.6, 0, -4.2));
  if (stall) g.add(PR.stall({ seed: 6, awning: ['#2f5a8a', '#f2ead6'] }).at(5.4, 0, -5.6, -0.35), PR.barrel().at(7.0, 0, -4.6), PR.crate().at(6.9, 0, -6.6, 0.4), PR.sack({ color: '#c9b083' }).at(4.2, 0, -6.4));
  g.add(PR.cart().at(-7.6, 0, -1.5, 1.2), PR.barrel().at(-8.6, 0, 2.5), tree({ seed: 4, h: 3.6 }).at(8.2, 0, 2.0));
  if (hasSpire) { const sp = spire(); sp.position.set(6, 0, -34); sp.rotation.y = -0.25; g.add(sp); }
  // the door the crier nails the notice to (front-left house of the back row) + notice
  const notice0 = notice(); notice0.position.set(-9.2, 1.55, -9.89); notice0.visible = false; g.add(notice0);
  const stg = stage(); stg.position.set(1.6, 0, -6.6); stg.visible = !!o.stage; if (o.stage) stg.build(o.stage === true ? 1 : o.stage); g.add(stg);
  return {
    group: g, fx, stage: stg, notice: notice0, update: () => {},
    spots: { center: [0, 0], fountain: [-3.6, -4.2], stall: [5.4, -5.6], stage: [1.6, -6.6], door: [-9.2, -9.0], left: [-2.2, 0.5], right: [2.2, 0.5] },
    cams: { wide: { pos: [0, 3.0, 13], look: [0, 2.2, -4], fov: 50 }, low: { pos: [0.5, 0.7, 8], look: [0, 3.0, -3], fov: 52 }, medium: { pos: [0, 2.0, 6], look: [0, 1.7, 0], fov: 38 } },
  };
}
// COUNCIL ROOM: plain plaster walls, plank floor, long oak table along X at z = -1, three stools behind it, window right, candles
export function councilRoom(st, o = {}) {
  const g = new THREE.Group(); st.add(g); const W = 11, Dp = 8, H = 4.6;
  g.add(texFloor(W, Dp + 6, PR.TEX.planks('#8a6040', [6, 6], 8)));
  const pl = texM(PR.TEX.plaster('#e8dcc4', [2, 1]));
  const back = new THREE.Mesh(new THREE.PlaneGeometry(W, H), pl); back.position.set(0, H / 2, -Dp / 2); back.receiveShadow = true; back.userData.noOutline = true; g.add(back);
  for (const s of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(Dp + 6, H), pl); sw.rotation.y = -s * Math.PI / 2; sw.position.set(s * W / 2, H / 2, 0); sw.receiveShadow = true; sw.userData.noOutline = true; g.add(sw); }
  // ceiling beams + wainscot
  for (let x = -4.5; x <= 4.5; x += 2.25) g.add(box(0.3, 0.3, Dp + 6, '#4a2e1e', x, H - 0.15, 0));
  g.add(box(W, 1.1, 0.06, '#6a4228', 0, 0.55, -Dp / 2 + 0.03));
  // window with daylight + shaft
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#cfe6ff') })); win.position.set(3.4, 2.6, -Dp / 2 + 0.02); win.userData.noOutline = true; g.add(win);
  g.add(box(0.1, 1.8, 0.08, '#4a2e1e', 3.4, 2.6, -Dp / 2 + 0.06), box(1.4, 0.1, 0.08, '#4a2e1e', 3.4, 2.6, -Dp / 2 + 0.06), rbox(1.7, 0.14, 0.3, '#6a4228', 3.4, 1.62, -Dp / 2 + 0.14, 0.03));
  // a plain hanging cloth (no heraldry) + shelf of ledgers
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.2), toon('#ffffff', { map: MTEX.cloth('#2f4a6a', '#d8b04a') })); cloth.position.set(-2.2, 2.6, -Dp / 2 + 0.04); cloth.userData.noOutline = true; g.add(cloth);
  g.add(PR.shelf({ w: 1.6, h: 2.0, color: '#6a4228', seed: 5 }).at(-4.3, 0, -Dp / 2 + 0.3));
  // long table + papers + candles + stools
  const tbl = PR.table({ w: 4.6, d: 1.2, h: 1.0, color: '#7a5032' }).at(0, 0, -0.8); g.add(tbl);
  g.add(PR.papers({ n: 6, seed: 4, spread: 1.6 }).at(0, 1.07, -0.8), PR.scroll().at(-1.4, 1.07, -0.6, 0.4), candle().at(1.6, 1.06, -1.0), candle().at(-0.4, 1.06, -1.1));
  for (const x of [-1.5, 0, 1.5]) g.add(PR.stool({ color: '#6a4228', h: 0.6 }).at(x, 0, -2.0));
  return {
    group: g, update: () => {}, tableTop: 1.06,
    spots: { L: [-1.5, -2.0], C: [0, -2.0], R: [1.5, -2.0] },
    cams: { wide: { pos: [0, 2.3, 7.5], look: [0, 1.7, -1.5], fov: 40 }, medium: { pos: [0, 2.1, 4.8], look: [0, 1.9, -1.8], fov: 36 } },
  };
}
// COUNTRY ROAD at dawn: a dirt road running into -Z towards a small chapel (the shrine), grass, trees, fence
export function countryRoad(st, o = {}) {
  const { seed = 3 } = o; const r = rng(seed); const g = new THREE.Group(); st.add(g);
  g.add(texFloor(120, 120, MTEX.grass('#8aa85a', [30, 30])));
  const road = texFloor(4, 70, MTEX.dirt('#c2a274', [1, 14])); road.position.set(0, 0.01, -20); g.add(road);
  g.add(chapel().at(0.6, 0, -30, 0));
  for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1; g.add(tree({ seed: 20 + i, h: 3 + r() * 1.6, color: r() < 0.5 ? '#5f8a3a' : '#6f9a40' }).at(s * (4.2 + r() * 4), 0, 4 - i * 4.2 - r() * 1.5)); }
  g.add(PR.fence({ len: 30, gap: 2.2 }).at(-3.0, 0, -12, Math.PI / 2));
  // distant hills
  for (const [x, z, sx, c] of [[-30, -80, 1.6, '#7a9a5a'], [25, -90, 1.9, '#86a464'], [0, -110, 2.4, '#9ab07a']]) { const hl = new THREE.Mesh(new THREE.SphereGeometry(20, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon(c)); hl.scale.set(sx, 0.35, 0.8); hl.position.set(x, 0, z); hl.userData.noOutline = true; g.add(hl); }
  return { group: g, update: () => {}, spots: { road: [0, 0], chapel: [0.6, -30] }, cams: { wide: { pos: [2.5, 2.6, 9], look: [0, 1.6, -10], fov: 42 } } };
}
export const MSETS = { medievalSquare, councilRoom, countryRoad };
Object.assign(SETS, MSETS);
