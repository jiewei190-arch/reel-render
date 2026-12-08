// _ships.js — the "ocean liner" pack for the toon3d kit (built for the Violet Jessop Short, written kit-style so it can be
// moved into kits/toon3d/ later unchanged). All ships are original, generic designs: no line logos, no names painted on hulls.
//
// PROPS (outlined groups with .at(x, y, z, rotY) / .s(k), feet on y = 0, facing +Z unless noted):
//   ocean({ size, color, night, rep })        big flat toon sea with drifting wave marks; .update(t)
//   liner({ len, hull, upper, band, funnels, funnelColor, funnelTop, hospital, warship, night, silhouette })   side-on liner, bow toward +X
//   lifeboat({ len, color })                  open wooden boat (white hull), seats; .seatY = seat height
//   propeller({ r, color })                   3-blade screw facing +Z; .spin(angle)
//   mine({ r })                               spiked sea mine on a chain (silhouette-friendly)
//   iceberg({ s, seed })                      jagged pale berg
//   teaTray(), teapot(), cup(), suitcase(), towelStack(), bandages(), flag({ cross }), porthole(), rail({ len }), davit(), deckChair(), lantern()
// SETS (each adds itself to the stage and returns { group, spots, cams, update(t), ... } like kits/toon3d/sets.js):
//   linerDeck(st, { hospital, night, oldDays })   white rail, funnel, lifeboat on davits, deckhouse wall with portholes, sea beyond
//   linerCabin(st, {})                            stewardess pantry + corridor with portholes and cabin doors, running into -Z
//   openSea(st, { night, ships: [...] })          water plane to the horizon (pair with sunnySky or a night stage) + liner silhouettes
//   dockside(st, {})                              stone quay, a liner hull wall with a gangplank up to a door
import { THREE, toon, flat, canvasTex, outline, rbox, box, cyl, ball, torus, lathe, plane, blob } from '/kits/toon3d/toon.js';
import * as PR from '/kits/toon3d/props.js';
import * as FX from '/kits/toon3d/fx.js';
import { rng } from '/engine/core.js';
import { shadeHex } from '/kits/toon3d/rig.js';

const G = PR.propGroup;
const done = (g, px = 2.6) => { outline(g, { px }); return g; };
const _tx = new Map(); const cached = (k, f) => (_tx.has(k) ? _tx.get(k) : (_tx.set(k, f()), _tx.get(k)));

// ---------------------------------------------------------------- textures
export const SHIPTEX = {
  // a row of round portholes (and optional square windows) on a transparent strip
  portholes: (n = 24, col = '#2a3040', lit = false) => cached(`ph${n}${col}${lit}`, () => canvasTex(1024, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h); for (let i = 0; i < n; i++) { const x = (i + 0.5) * (w / n); g.fillStyle = lit ? '#ffd98a' : col; g.beginPath(); g.arc(x, h / 2, h * 0.3, 0, 7); g.fill(); if (!lit) { g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(x - 3, h / 2 - 4, h * 0.1, 0, 7); g.fill(); } } })),
  windows: (n = 18, col = '#2a3a4a', lit = false) => cached(`wn${n}${col}${lit}`, () => canvasTex(1024, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h); for (let i = 0; i < n; i++) { const x = (i + 0.5) * (w / n); g.fillStyle = lit ? '#ffe2a0' : col; g.beginPath(); g.roundRect(x - w / n * 0.3, h * 0.2, w / n * 0.6, h * 0.6, 6); g.fill(); } })),
  waves: (base = '#3a86c4', night = false) => cached(`wv${base}${night}`, () => canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(11); g.lineCap = 'round';
    for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, l = 20 + r() * 50; g.strokeStyle = night ? 'rgba(150,180,255,.18)' : 'rgba(255,255,255,.38)'; g.lineWidth = 4 + r() * 4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 7, x + l, y); g.stroke(); }
    for (let i = 0; i < 40; i++) { g.fillStyle = night ? 'rgba(0,0,20,.12)' : 'rgba(10,40,90,.10)'; g.beginPath(); g.ellipse(r() * w, r() * h, 30 + r() * 50, 8 + r() * 10, 0, 0, 7); g.fill(); } }, { repeat: [1, 1] })),
  flag: (field = '#ffffff', cross = '#d32f2f') => cached(`fl${field}${cross}`, () => canvasTex(256, 170, (g, w, h) => { g.fillStyle = field; g.fillRect(0, 0, w, h); if (cross) { g.fillStyle = cross; g.fillRect(w / 2 - 22, h * 0.15, 44, h * 0.7); g.fillRect(w / 2 - h * 0.35, h / 2 - 22, h * 0.7, 44); } })),
  carpet: (base = '#8a2e2e', trim = '#d8b04a') => cached(`cp${base}`, () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.fillStyle = trim; g.fillRect(14, 0, 10, h); g.fillRect(w - 24, 0, 10, h); g.fillStyle = shadeHex(base, -0.12); for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(w / 2, j * 64 + 8); g.lineTo(w / 2 + 30, j * 64 + 32); g.lineTo(w / 2, j * 64 + 56); g.lineTo(w / 2 - 30, j * 64 + 32); g.fill(); } }, { repeat: [1, 1] })),
  panel: (base = '#e9dcc0', wood = '#8a5a32') => cached(`pn${base}`, () => canvasTex(512, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.fillStyle = wood; g.fillRect(0, h * 0.62, w, h * 0.38); g.fillStyle = shadeHex(wood, -0.2); g.fillRect(0, h * 0.6, w, h * 0.04); g.strokeStyle = shadeHex(base, -0.1); g.lineWidth = 5; for (let i = 0; i < 4; i++) g.strokeRect(i * w / 4 + 16, 18, w / 4 - 32, h * 0.5); g.strokeStyle = shadeHex(wood, -0.18); for (let i = 0; i < 4; i++) g.strokeRect(i * w / 4 + 16, h * 0.68, w / 4 - 32, h * 0.26); }, { repeat: [1, 1] })),
};
const tmat = (t, o = {}) => toon('#ffffff', { map: t, ...o });
const strip = (w, h, tex, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshToonMaterial({ map: tex, transparent: true, alphaTest: 0.3, gradientMap: null, emissive: o.lit ? new THREE.Color('#ffcc66') : new THREE.Color('#000000'), emissiveMap: o.lit ? tex : null, emissiveIntensity: o.lit ? 1.2 : 0, side: THREE.DoubleSide })); m.userData.noOutline = true; return m; };

// ---------------------------------------------------------------- sea
export function ocean(o = {}) {
  const { size = 600, night = false, color = night ? '#1b2a4a' : '#3a86c4', rep = 40 } = o;
  const t = SHIPTEX.waves(color, night).clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), tmat(t)); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; m.userData.noOutline = true;
  const g = G(m); g.water = m; g.update = (tt) => { t.offset.set(tt * 0.004, tt * 0.010); }; return g;
}
// a soft white wake / foam ring on the water (additive-free, just a pale transparent disc)
export function foam(r = 1, a = 0.55) { const tx = cached('foam', () => canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.6, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: a, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.02; m.userData.noOutline = true; return m; }

// ---------------------------------------------------------------- liner (side-on, bow toward +X, waterline at y = 0)
export function liner(o = {}) {
  const { len = 40, beam = 4.6, fb = 4.2, hospital = false, warship = false, night = false, silhouette = false } = o;
  const SIL = '#141a2a';
  const hullC = silhouette ? SIL : o.hull || (hospital ? '#f4f1ea' : warship ? '#7d8790' : '#1f1d24');
  const upC = silhouette ? SIL : o.upper || (warship ? '#8c969e' : '#f4efe4');
  const bandC = o.band || (hospital ? '#3f8f5a' : warship ? '#5a636b' : '#b8342c');
  const funC = silhouette ? SIL : o.funnelColor || (warship ? '#6d767e' : '#e0a640'), funTop = silhouette ? SIL : o.funnelTop || '#1f1d24';
  const g = G();
  // hull: side profile extruded across the beam; raked bow, rounded counter stern
  const L = len / 2, s = new THREE.Shape();
  s.moveTo(-L + 1.2, -1.2); s.lineTo(L - 3.2, -1.2); s.lineTo(L, fb); s.lineTo(-L - 0.6, fb); s.quadraticCurveTo(-L - 0.7, fb * 0.35, -L + 1.2, -1.2);
  const geo = new THREE.ExtrudeGeometry(s, { depth: beam, bevelEnabled: false, curveSegments: 6 }); geo.translate(0, 0, -beam / 2);
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); const k = x > L - 9 ? Math.max(0.04, (L - x) / 9) : x < -L + 2 ? 0.7 + 0.3 * (x + L + 0.7) / 2.7 : 1; p.setZ(i, p.getZ(i) * Math.pow(k, 0.7)); } geo.computeVertexNormals();
  const hull = new THREE.Mesh(geo, toon(hullC)); hull.castShadow = hull.receiveShadow = true; g.add(hull);
  if (!silhouette) {
    // boot-top band at the waterline and portholes, both sides
    for (const sd of [1, -1]) {
      const bandM = new THREE.Mesh(new THREE.PlaneGeometry(len - 9, 0.45), toon(bandC)); bandM.position.set(-2.4, 0.15, sd * (beam / 2 + 0.01)); if (sd < 0) bandM.rotation.y = Math.PI; bandM.userData.noOutline = true; g.add(bandM);
      if (hospital) { const gb = new THREE.Mesh(new THREE.PlaneGeometry(len - 10, 0.35), toon('#3f8f5a')); gb.position.set(-2.6, fb * 0.55, sd * (beam / 2 + 0.012)); if (sd < 0) gb.rotation.y = Math.PI; gb.userData.noOutline = true; g.add(gb); }
      for (const [y, n] of [[fb * 0.72, 30], [fb * 0.4, 26]]) { const ph = strip(len - 11, 0.42, SHIPTEX.portholes(n, warship ? '#3a4048' : hospital ? '#5a6a7a' : '#c9c2b0', night), { lit: night }); ph.position.set(-2.8, y, sd * (beam / 2 + 0.02)); if (sd < 0) ph.rotation.y = Math.PI; g.add(ph); }
    }
  }
  // superstructure: two white tiers with window strips
  const t1 = rbox(len * 0.62, 1.5, beam * 0.86, upC, -1.5, fb + 0.75, 0, 0.08); const t2 = rbox(len * 0.44, 1.2, beam * 0.7, upC, -2.0, fb + 2.1, 0, 0.08); g.add(t1, t2);
  if (!warship && !silhouette) for (const sd of [1, -1]) for (const [y, w, n] of [[fb + 0.8, len * 0.6, 26], [fb + 2.12, len * 0.42, 18]]) { const wn = strip(w, 0.5, SHIPTEX.windows(n, '#2a3a4a', night), { lit: night }); wn.position.set(y > fb + 1.5 ? -2.0 : -1.5, y, sd * (y > fb + 1.5 ? beam * 0.35 + 0.02 : beam * 0.43 + 0.02)); if (sd < 0) wn.rotation.y = Math.PI; g.add(wn); }
  // bridge
  g.add(rbox(1.6, 1.0, beam * 0.9, upC, len * 0.2, fb + 2.9, 0, 0.06));
  // funnels (raked aft)
  const nf = o.funnels ?? (warship ? 2 : 4), fx0 = len * 0.12, step = warship ? 4 : len * 0.12;
  for (let i = 0; i < nf; i++) { const f = G(cyl(0.85, 0.95, 4.6, funC, 0, 2.3, 0, 18), cyl(0.9, 0.9, 0.9, funTop, 0, 4.3, 0, 18)); f.scale.z = 0.8; f.position.set(fx0 - i * step, fb + 2.4, 0); f.rotation.z = 0.12; g.add(f); }
  // masts
  for (const [x, h] of [[L - 5.5, 8.5], [-L + 3.5, 7.5]]) g.add(cyl(0.07, 0.1, h, silhouette ? SIL : '#6a4a32', x, fb + h / 2, 0, 8));
  if (warship && !silhouette) { // a turret + barrels near the bow, ram bow
    const tur = G(cyl(1.0, 1.1, 0.7, '#7d8790', 0, 0.35, 0, 18)); for (const dz of [-0.25, 0.25]) { const b = cyl(0.09, 0.09, 2.6, '#5a636b', 1.4, 0.45, dz, 10); b.rotation.z = Math.PI / 2 - 0.08; tur.add(b); }
    tur.position.set(L - 7, fb, 0); g.add(tur);
  }
  if (night && !silhouette) { const gl = FX.glow(6, '#ffcf7a', 0.25); gl.position.set(-2, fb + 1, beam); g.add(gl); }
  return done(g, silhouette ? 2.2 : 2.2);
}

// ---------------------------------------------------------------- boats + hardware
export function lifeboat(o = {}) {
  const { len = 3.4, color = '#f4f1ea', wood = '#9a6a3a' } = o;
  const g = G();
  const hullGeo = new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); // bottom hemisphere
  const h = new THREE.Mesh(hullGeo, toon(color, { side: THREE.DoubleSide })); h.scale.set(len / 2, 0.75, 0.75); h.position.y = 0.6; h.castShadow = h.receiveShadow = true; g.add(h);
  const inner = new THREE.Mesh(new THREE.CircleGeometry(1, 28), toon(wood)); inner.rotation.x = -Math.PI / 2; inner.scale.set(len / 2 - 0.08, 0.68, 1); inner.position.y = 0.28; inner.userData.noOutline = true; g.add(inner);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 8, 40), toon(wood)); rim.rotation.x = Math.PI / 2; rim.scale.set(len / 2, 0.75, 1); rim.position.y = 0.6; g.add(rim);
  for (const x of [-0.9, 0, 0.9].map(v => v * len / 3.4)) g.add(box(0.28, 0.06, 1.25, shadeHex(wood, 0.1), x, 0.5, 0));
  g.seatY = 0.53; g.inner = inner;
  return done(g, 2.6);
}
export function propeller(o = {}) {
  const { r = 2, color = '#b08a3a' } = o; const g = G(); const rot = new THREE.Group(); g.add(rot);
  rot.add(ball(r * 0.2, color, 0, 0, 0, 16)); const cone = new THREE.Mesh(new THREE.ConeGeometry(r * 0.18, r * 0.35, 16), toon(color)); cone.rotation.x = Math.PI / 2; cone.position.z = r * 0.2; rot.add(cone);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; const bl = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), toon(color)); bl.scale.set(r * 0.28, r * 0.52, r * 0.06); bl.position.set(Math.sin(a) * r * 0.55, Math.cos(a) * r * 0.55, 0); bl.rotation.set(0, 0.45, -a); bl.castShadow = true; rot.add(bl); }
  const shaft = cyl(r * 0.08, r * 0.08, r * 2.5, shadeHex(color, -0.3), 0, 0, -r * 1.25, 12); shaft.rotation.x = Math.PI / 2; g.add(shaft);
  g.rot = rot; g.spin = (a) => { rot.rotation.z = a; return g; };
  return done(g, 2.6);
}
export function mine(o = {}) {
  const { r = 0.8, color = '#24262c' } = o; const g = G(ball(r, color, 0, 0, 0, 20));
  for (let i = 0; i < 10; i++) { const phi = Math.acos(1 - 2 * (i + 0.5) / 10), th = Math.PI * (1 + Math.sqrt(5)) * i; const d = new THREE.Vector3(Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th));
    const sp = cyl(0.03 * r / 0.8 + 0.04, 0.1 * r / 0.8, r * 0.45, color, 0, 0, 0, 8); sp.position.copy(d.clone().multiplyScalar(r * 1.1)); sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); g.add(sp); }
  const ch = cyl(0.03, 0.03, 8, color, 0, -r - 4, 0, 6); g.add(ch);
  return done(g, 2.6);
}
export function iceberg(o = {}) {
  const { s = 1, seed = 3, color = '#e8f2fa' } = o; const r = rng(seed); const geo = new THREE.IcosahedronGeometry(1, 1); const p = geo.attributes.position;
  const cache = new Map(); for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(3)}|${p.getY(i).toFixed(3)}|${p.getZ(i).toFixed(3)}`; let f = cache.get(k); if (f == null) { f = 0.75 + r() * 0.5; cache.set(k, f); } p.setXYZ(i, p.getX(i) * f, Math.max(-0.2, p.getY(i)) * f * 1.3, p.getZ(i) * f); }
  geo.computeVertexNormals(); const m = new THREE.Mesh(geo, toon(color, { flatShading: true, fresh: true })); m.castShadow = m.receiveShadow = true; const g = G(m); g.scale.setScalar(s); return done(g, 2.2);
}
export const teapot = (o = {}) => { const c = o.color || '#f4f1ea'; const g = G(ball(0.13, c, 0, 0.12, 0, 16), cyl(0.05, 0.08, 0.04, c, 0, 0.25, 0, 12), ball(0.03, c, 0, 0.29, 0, 8)); g.children[0].scale.y = 0.85; const sp = cyl(0.015, 0.03, 0.16, c, 0.15, 0.14, 0, 8); sp.rotation.z = -0.9; g.add(sp); const hd = torus(0.06, 0.016, c, -0.14, 0.13, 0); g.add(hd); g.spoutTip = new THREE.Vector3(0.22, 0.2, 0); return done(g, 2.2); };
export const cup = (o = {}) => { const c = o.color || '#f4f1ea'; const g = G(lathe([[0.001, 0], [0.04, 0.0], [0.06, 0.07], [0.065, 0.075]], c, 14), cyl(0.07, 0.07, 0.008, c, 0, 0.002, 0, 14)); g.children[1].scale.set(1.3, 1, 1.3); return done(g, 2); };
export function teaTray(o = {}) {
  const g = G(cyl(0.34, 0.32, 0.03, o.color || '#c9a14a', 0, 0, 0, 24)); const tp = teapot(); tp.position.set(-0.08, 0.015, -0.04); g.add(tp); g.pot = tp;
  const c1 = cup(); c1.position.set(0.17, 0.015, 0.1); const c2 = cup(); c2.position.set(0.16, 0.015, -0.14); g.add(c1, c2); g.cups = [c1, c2]; return done(g, 2);
}
export const suitcase = (o = {}) => { const c = o.color || '#8a5a32'; const g = G(rbox(0.62, 0.44, 0.2, c, 0, -0.32, 0, 0.04), box(0.64, 0.05, 0.22, shadeHex(c, -0.3), 0, -0.2, 0), box(0.64, 0.05, 0.22, shadeHex(c, -0.3), 0, -0.44, 0)); for (const x of [-0.2, 0.2]) g.add(box(0.05, 0.45, 0.215, '#6a3a1e', x, -0.32, 0)); const hd = torus(0.07, 0.018, '#3a2a20', 0, -0.07, 0); g.add(hd); return done(g, 2.2); };
export const towelStack = () => { const g = G(); ['#f4f1ea', '#e6eef4', '#f4f1ea'].forEach((c, i) => { g.add(rbox(0.46, 0.1, 0.3, c, 0, 0.05 + i * 0.1, 0, 0.04)); }); g.add(box(0.47, 0.025, 0.31, '#5a7ab0', 0, 0.12, 0)); return done(g, 2); };
export const bandages = () => { const g = G(); for (let i = 0; i < 3; i++) { const b = cyl(0.07, 0.07, 0.14, '#f7f4ee', i * 0.17 - 0.17, 0.07, 0, 14); g.add(b); } const strip_ = rbox(0.5, 0.012, 0.12, '#f7f4ee', 0.05, 0.006, 0.18, 0.005); g.add(strip_); return done(g, 2); };
export function flag(o = {}) { const { w = 1.5, h = 1.0, pole = 3.6 } = o; const tx = SHIPTEX.flag(o.field || '#ffffff', o.cross === false ? null : (o.cross || '#d32f2f'));
  const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 8, 1), toon('#ffffff', { map: tx, side: THREE.DoubleSide, fresh: true })); f.position.set(w / 2 + 0.06, pole - h / 2 - 0.1, 0); f.userData.noOutline = true; f.castShadow = true;
  const g = G(cyl(0.04, 0.05, pole, '#d8d2c4', 0, pole / 2, 0, 8), ball(0.07, '#c9a14a', 0, pole + 0.04, 0, 10)); done(g, 2.2); g.add(f);
  const base = f.geometry.attributes.position.array.slice(); g.update = (t) => { const p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3] + w / 2; p.setZ(i, Math.sin(x * 3 - t * 5) * 0.08 * x / w); } p.needsUpdate = true; f.geometry.computeVertexNormals(); };
  return g; }
export const porthole = (o = {}) => { const g = G(torus(0.3, 0.07, o.brass || '#c9a14a', 0, 0, 0)); const gl = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(o.glass || '#9fd0f0') })); gl.userData.noOutline = true; g.add(gl); return done(g, 2.2); };
export function rail(o = {}) { const { len = 12, h = 1.25, color = '#f4f1ea', gap = 1.2 } = o; const g = G();
  for (let x = -len / 2; x <= len / 2 + 0.01; x += gap) g.add(cyl(0.045, 0.05, h, color, x, h / 2, 0, 8));
  for (const y of [h, h * 0.62, h * 0.28]) { const b = cyl(y === h ? 0.06 : 0.03, y === h ? 0.06 : 0.03, len, y === h ? (o.top || '#9a6a3a') : color, 0, y, 0, 8); b.rotation.z = Math.PI / 2; g.add(b); }
  return done(g, 2.2); }
export function davit(o = {}) { const c = o.color || '#f4f1ea'; const g = G(cyl(0.09, 0.11, 3.0, c, 0, 1.5, 0, 10)); const arm = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.08, 8, 20, Math.PI * 0.6), toon(c)); arm.rotation.set(0, Math.PI / 2, Math.PI * 0.4); arm.position.set(0, 3.0, 0.48); g.add(arm); g.add(cyl(0.012, 0.012, 1.4, '#3a3434', 0, 2.5, 1.25, 4)); return done(g, 2.2); }
export function deckChair(o = {}) { const c = o.color || '#9a6a3a'; const g = G(rbox(0.7, 0.06, 1.2, c, 0, 0.42, 0, 0.02)); const back = rbox(0.7, 0.06, 0.8, c, 0, 0.75, -0.75, 0.02); back.rotation.x = 1.0; g.add(back); for (const sx of [-0.3, 0.3]) for (const z of [-0.5, 0.5]) g.add(cyl(0.03, 0.03, 0.42, shadeHex(c, -0.2), sx, 0.21, z, 6)); const cush = rbox(0.6, 0.06, 1.0, o.cloth || '#3f6fa8', 0, 0.48, 0.05, 0.03); g.add(cush); g.add(blob(0.8, 0.2)); return done(g, 2.2); }
export function lantern(o = {}) { const g = G(cyl(0.08, 0.1, 0.05, '#3a3434', 0, 0, 0, 10), cyl(0.07, 0.07, 0.18, '#ffd98a', 0, 0.12, 0, 10), cyl(0.04, 0.09, 0.06, '#3a3434', 0, 0.24, 0, 10), torus(0.05, 0.01, '#3a3434', 0, 0.31, 0)); g.children[1].material = toon('#ffd98a', { emissive: new THREE.Color('#ffb84a'), emissiveIntensity: 0.9, fresh: true }); done(g, 2); const gl = FX.glow(1.6, '#ffc060', 0.55); gl.position.y = 0.12; g.add(gl); g.glow = gl; return g; }

// ---------------------------------------------------------------- SETS
const fxList = () => { const L = []; L.run = (t) => L.forEach(f => f.update(t)); return L; };
const texFloor = (w, d, tex) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), PR.texMat(tex)); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; m.userData.noOutline = true; return m; };

// LINER DECK (promenade deck, seen from inboard: camera at +Z, rail and the sea at -Z)
// { hospital: white funnel band + red-cross flag + bandage table, night, wake: true, seaY: -9 }
export function linerDeck(st, o = {}) {
  const { hospital = false, night = false, seaY = -9 } = o; const g = new THREE.Group(); st.add(g); const fx = fxList();
  g.add(texFloor(30, 12, PR.TEX.planks('#c8a070', [10, 1], 8)));
  const rl = rail({ len: 30, color: hospital ? '#f4f1ea' : '#f4f1ea' }); rl.position.set(0, 0, -3.2); g.add(rl);
  const sea = ocean({ night, rep: 60 }); sea.position.y = seaY; g.add(sea); fx.push(sea);
  // deckhouse wall on the right (portholes + a door), a big funnel base and a vent on the left, lifeboat on davits behind the rail
  const wallM = toon(hospital ? '#f7f5ef' : '#f4efe4'); const wall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.6, 14), wallM); wall.position.set(6.2, 1.8, 0.5); wall.castShadow = wall.receiveShadow = true; wall.userData.noOutline = true; g.add(wall);
  for (const z of [-1.6, 1.4, 4.4]) { const ph = porthole({ glass: night ? '#ffd98a' : '#9fd0f0' }); ph.position.set(5.98, 2.1, z); ph.rotation.y = -Math.PI / 2; g.add(ph); }
  g.add(PR.propGroup(rbox(0.12, 2.5, 1.2, '#8a5a32', 5.98, 1.25, -0.1, 0.03)));
  const fun = G(cyl(1.7, 1.8, 9, hospital ? '#e0a640' : '#e0a640', 0, 4.5, 0, 24), cyl(1.75, 1.75, 1.2, '#1f1d24', 0, 8.6, 0, 24)); fun.position.set(-9.5, 3.6, -1.2); fun.rotation.z = 0.08; done(fun, 2.2); g.add(fun);
  g.add(PR.propGroup(rbox(10, 3.6, 0.4, wallM, -12, 1.8, -0.9, 0.05)));   // deckhouse front under the funnel
  const vent = G(cyl(0.3, 0.3, 1.6, '#f4f1ea', 0, 0.8, 0, 14), torus(0.36, 0.12, '#f4f1ea', 0, 1.7, 0.14)); vent.children[1].rotation.y = 0; vent.position.set(-3.4, 0, -2.2); done(vent); g.add(vent);
  // lifeboat swung out on two davits, just beyond the rail
  for (const x of [2.0, 5.2]) { const dv = davit(); dv.position.set(x, 0, -3.5); dv.rotation.y = Math.PI; g.add(dv); }
  const lb = lifeboat({ len: 4.0 }); lb.position.set(3.6, 1.6, -4.9); g.add(lb);
  if (hospital) { const fl = flag({ cross: '#d32f2f' }); fl.position.set(-2.2, 0, -2.9); g.add(fl); fx.push(fl);
    const tb = PR.table({ w: 1.6, d: 0.8, h: 0.95, color: '#8a6a4a' }).at(0.9, 0, -1.6); g.add(tb); const bd = bandages(); bd.position.set(0.9, 0.98, -1.6); g.add(bd); g.bandages = bd; }
  else { g.add(deckChair({ cloth: '#3f6fa8' }).at(-3.6, 0, 1.6, 0.4), deckChair({ cloth: '#b8433a' }).at(-2.2, 0, 2.6, 0.3)); }
  return { group: g, fx, update: fx.run, sea, lifeboat: lb,
    spots: { center: [0, 0], rail: [0, -2.4], left: [-2, 0.5], right: [2, 0.5], door: [5.4, -0.1] },
    cams: { wide: { pos: [0, 2.6, 10], look: [0, 1.6, -2], fov: 46 }, medium: { pos: [0, 2.0, 6], look: [0, 1.7, -1], fov: 34 }, close: { pos: [0, 2.15, 3.6], look: [0, 2.05, 0], fov: 30 } } };
}

// LINER CABIN: stewardess pantry (near camera) opening onto a long corridor (into -Z) with portholes (right) and cabin doors (left)
export function linerCabin(st, o = {}) {
  const g = new THREE.Group(); st.add(g); const fx = fxList(); const W = 4.2, Lc = 34, H = 3.4;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, Lc), PR.texMat(Object.assign(SHIPTEX.carpet().clone(), { needsUpdate: true }))); fl.material.map.wrapS = fl.material.map.wrapT = THREE.RepeatWrapping; fl.material.map.repeat.set(1, 8); fl.rotation.x = -Math.PI / 2; fl.position.z = -Lc / 2 + 4; fl.receiveShadow = true; fl.userData.noOutline = true; g.add(fl);
  const pt = SHIPTEX.panel().clone(); pt.needsUpdate = true; pt.wrapS = THREE.RepeatWrapping; pt.repeat.set(8, 1);
  for (const sd of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(Lc, H), PR.texMat(pt)); w.rotation.y = -sd * Math.PI / 2; w.position.set(sd * W / 2, H / 2, -Lc / 2 + 4); w.receiveShadow = true; w.userData.noOutline = true; g.add(w); }
  const ceil = plane(W, Lc, '#f4efe4', 0, H, -Lc / 2 + 4); ceil.rotation.x = Math.PI / 2; g.add(ceil);
  const end = plane(W, H, '#d8c8a8', 0, H / 2, -Lc + 4); g.add(end);
  for (let z = 1; z > -Lc + 6; z -= 4.2) {
    const ph = porthole({ glass: '#bfe6ff' }); ph.position.set(W / 2 - 0.02, 2.0, z - 1.4); ph.rotation.y = -Math.PI / 2; g.add(ph);
    g.add(PR.propGroup(rbox(0.1, 2.5, 1.1, '#7a4a2a', -W / 2 + 0.03, 1.25, z, 0.03)), PR.propGroup(ball(0.05, '#d8b04a', -W / 2 + 0.1, 1.2, z + 0.38, 8)));
    const lamp = cyl(0.22, 0.28, 0.1, '#fff2cc', 0, H - 0.06, z - 0.7, 16); lamp.material = toon('#fff2cc', { emissive: new THREE.Color('#ffe2a0'), emissiveIntensity: 0.8, fresh: true }); g.add(lamp);
  }
  // pantry counter (left, near camera) with cups, a teapot and towels on a shelf
  const ctr = PR.propGroup(rbox(0.9, 1.0, 2.6, '#8a5a32', -W / 2 + 0.48, 0.5, 2.2, 0.04), rbox(1.0, 0.08, 2.7, '#e8dcc6', -W / 2 + 0.5, 1.04, 2.2, 0.02)); done(ctr); g.add(ctr);
  const tp = teapot(); tp.position.set(-W / 2 + 0.5, 1.08, 1.5); g.add(tp); for (const z of [2.2, 2.5, 2.8]) { const c = cup(); c.position.set(-W / 2 + 0.45, 1.08, z); g.add(c); }
  const ts = towelStack(); ts.position.set(-W / 2 + 0.5, 1.08, 3.2); g.add(ts);
  return { group: g, fx, update: fx.run,
    spots: { pantry: [-0.8, 2.2], center: [0, 0], far: [0, -8] },
    cams: { wide: { pos: [0.6, 2.0, 7.5], look: [0, 1.6, -6], fov: 52 }, medium: { pos: [0.4, 1.9, 5], look: [0, 1.7, 0], fov: 38 } } };
}

// OPEN SEA: water to the horizon; ships = [{ x, z, ry, s, ...liner opts }]. Pair with sunnySky(st) by day or a night stage.
export function openSea(st, o = {}) {
  const { night = false, ships = [] } = o; const g = new THREE.Group(); st.add(g); const fx = fxList();
  const sea = ocean({ night, size: 900, rep: 70 }); g.add(sea); fx.push(sea);
  const list = ships.map(sp => { const l = liner({ night, ...sp }); l.position.set(sp.x || 0, sp.y || 0, sp.z || 0); l.rotation.y = sp.ry || 0; l.scale.setScalar(sp.s || 1); g.add(l); return l; });
  return { group: g, fx, update: fx.run, sea, ships: list, spots: { center: [0, 0] }, cams: { wide: { pos: [0, 6, 60], look: [0, 4, 0], fov: 40 } } };
}

// DOCKSIDE: stone quay in front, the black hull of a liner along -Z, a gangplank rising to a door in the hull
export function dockside(st, o = {}) {
  const g = new THREE.Group(); st.add(g); const fx = fxList();
  const q = texFloor(40, 10, PR.TEX.stone('#bfb3a0', [8, 2])); q.position.z = 0.9; g.add(q);
  const edge = PR.propGroup(box(40, 0.4, 0.4, '#8a8070', 0, -0.2, -4.0)); g.add(edge);
  const water = ocean({ rep: 20, size: 60, color: '#2f6a96' }); water.position.set(0, -1.6, -8); g.add(water); fx.push(water);
  // hull wall (black, white band, portholes), white superstructure, a funnel peeking above
  const hullM = toon('#1f1d24'); const hull = new THREE.Mesh(new THREE.BoxGeometry(40, 9, 1), hullM); hull.position.set(0, 3.0, -4.6); hull.receiveShadow = true; hull.userData.noOutline = true; g.add(hull);
  for (const [y, n] of [[5.6, 26], [3.6, 26]]) { const ph = strip(38, 0.55, SHIPTEX.portholes(n, '#c9c2b0')); ph.position.set(0, y, -4.08); g.add(ph); }
  const up = new THREE.Mesh(new THREE.BoxGeometry(40, 3, 1), toon('#f4efe4')); up.position.set(0, 9.0, -5.2); up.userData.noOutline = true; g.add(up);
  const wn = strip(38, 0.6, SHIPTEX.windows(30)); wn.position.set(0, 9.0, -4.68); g.add(wn);
  const fun = G(cyl(1.8, 1.9, 6, '#e0a640', 0, 3, 0, 24), cyl(1.85, 1.85, 1.0, '#1f1d24', 0, 6.4, 0, 24)); fun.position.set(-6, 10.2, -9); done(fun, 2.2); g.add(fun);
  // door + gangplank (quay -> door)
  g.add(box(1.4, 2.4, 0.05, '#3a2620', 3.2, 4.4, -4.08));
  const gp = G(rbox(1.2, 0.1, 6.2, '#9a6a3a', 0, 0, 0, 0.03)); for (const sx of [-0.62, 0.62]) { const r_ = cyl(0.03, 0.03, 6.2, '#e8dcc6', sx, 0.9, 0, 6); r_.rotation.x = Math.PI / 2; gp.add(r_); for (let k = -2.8; k <= 2.8; k += 1.4) gp.add(cyl(0.03, 0.03, 0.9, '#e8dcc6', sx, 0.45, k, 6)); }
  for (let k = -2.7; k <= 2.7; k += 0.45) gp.add(box(1.1, 0.04, 0.06, '#6a4228', 0, 0.07, k));
  const ang = Math.atan2(3.2, 5.6); gp.rotation.order = 'YXZ'; gp.rotation.x = -ang; gp.rotation.y = Math.PI / 2; gp.position.set(0.4, 1.62, -3.45);
  done(gp); g.add(gp);
  // bollards, rope coil, crates, a lamp post
  for (const x of [-7, 8]) g.add(PR.propGroup(cyl(0.3, 0.38, 0.7, '#2a2a30', x, 0.35, -2.4, 14), ball(0.34, '#2a2a30', x, 0.75, -2.4, 12)));
  g.add(PR.crate().at(-4.5, 0, 0.2, 0.3), PR.crate({ s: 0.6 }).at(-4.5, 0.8, 0.2, 0.7), PR.barrel().at(-3.4, 0, -0.6), PR.sack({ color: '#c9b083' }).at(-5.6, 0, 0.9));
  // gangplank geometry for walking: start (quay end) and top (door) in world space
  const len = 6.2; const dir = new THREE.Vector3(Math.cos(ang), Math.sin(ang), 0);   // up the plank toward +X
  const mid = new THREE.Vector3(0.4, 1.62 + 0.06, -3.45), start = mid.clone().addScaledVector(dir, -len / 2), top = mid.clone().addScaledVector(dir, len / 2);
  return { group: g, fx, update: fx.run, gangplank: gp, plankStart: start, plankTop: top, plankAngle: ang,
    spots: { quay: [-2, 0.8], plank: [start.x, start.z] }, cams: { wide: { pos: [0, 3, 13], look: [0, 3, -3], fov: 46 } } };
}
