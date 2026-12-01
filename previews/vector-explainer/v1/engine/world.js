// engine/world.js — low-poly set kit for three.js: flat-shaded solids (lit side / dark side), soft shadows, mood lights,
// glow sprites, analytic particles (dust, embers, smoke puffs), and puppet CARDS (flat Canvas2D puppets placed in 3D).
import * as THREE from 'three';
import { drawPuppet } from './puppet.js';
export { THREE };
const hash = (i, s = 0) => { let h = Math.imul((i | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((s | 0) + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 13; h = Math.imul(h, 0x27d4eb2f); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
export { hash };

const MATS = new Map();
export function mat(color, o = {}) {
  const k = color + JSON.stringify(o); if (MATS.has(k)) return MATS.get(k);
  const m = o.basic ? new THREE.MeshBasicMaterial({ color, transparent: !!o.opacity, opacity: o.opacity ?? 1, side: o.side || THREE.FrontSide, fog: o.fog ?? true })
    : new THREE.MeshLambertMaterial({ color, flatShading: true, emissive: o.emissive || 0x000000, emissiveIntensity: o.ei ?? 1, transparent: !!o.opacity, opacity: o.opacity ?? 1, side: o.side || THREE.FrontSide });
  MATS.set(k, m); return m;
}
function mesh(geo, color, o = {}) { const m = new THREE.Mesh(geo, o.material || mat(color, o)); m.castShadow = o.cast ?? true; m.receiveShadow = o.receive ?? true; return m; }
function place(m, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m; }
export const box = (g, c, w, h, d, x, y, z, ry = 0, o) => { const m = place(mesh(new THREE.BoxGeometry(w, h, d), c, o), x, y + h / 2, z, ry); g.add(m); return m; };
export const cyl = (g, c, r0, r1, h, x, y, z, seg = 8, o) => { const m = place(mesh(new THREE.CylinderGeometry(r0, r1, h, seg), c, o), x, y + h / 2, z); g.add(m); return m; };
export const cone = (g, c, r, h, x, y, z, seg = 6, o) => { const m = place(mesh(new THREE.ConeGeometry(r, h, seg), c, o), x, y + h / 2, z); g.add(m); return m; };
export const ico = (g, c, r, x, y, z, o) => { const m = place(mesh(new THREE.IcosahedronGeometry(r, 0), c, o), x, y, z); g.add(m); return m; };
export function ground(g, c, w, d, y = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(c)); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; g.add(m); return m; }

// ---- props (3–8 primitives each) ----
export function barrel(g, x, z, s = 1, c = '#8a5530') { const b = new THREE.Group(); cyl(b, c, 0.32, 0.27, 0.8, 0, 0, 0, 10); for (const y of [0.12, 0.62]) cyl(b, '#3a2a22', 0.33, 0.33, 0.06, 0, y, 0, 10); cyl(b, '#6a4024', 0.27, 0.27, 0.02, 0, 0.8, 0, 10); b.position.set(x, 0, z); b.scale.setScalar(s); g.add(b); return b; }
export function crate(g, x, z, s = 1, ry = 0, c = '#a8763e', y = 0) { const b = new THREE.Group(); box(b, c, 0.7, 0.6, 0.7, 0, 0, 0); for (const [w, d] of [[0.72, 0.1], [0.1, 0.72]]) box(b, '#6a4826', w, 0.08, d, 0, 0.56, 0); box(b, '#6a4826', 0.72, 0.6, 0.06, 0, 0, 0.33, 0, { cast: false }); b.position.set(x, y, z); b.rotation.y = ry; b.scale.setScalar(s); g.add(b); return b; }
export function cannon(g, x, z, ry = 0) { const b = new THREE.Group(); box(b, '#5a3a22', 0.6, 0.25, 0.9, 0, 0, 0); for (const sx of [-0.32, 0.32]) for (const sz of [-0.3, 0.3]) { const w = place(mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 8), '#3a2a1a'), sx, 0.13, sz, 0, 0, Math.PI / 2); b.add(w); }
  const br = place(mesh(new THREE.CylinderGeometry(0.11, 0.16, 1.2, 8), '#2c2c34'), 0, 0.42, -0.2, 0, Math.PI / 2 - 0.05); b.add(br); b.position.set(x, 0, z); b.rotation.y = ry; g.add(b); return b; }
export function ropeCoil(g, x, z) { for (let i = 0; i < 3; i++) { const m = place(mesh(new THREE.TorusGeometry(0.32 - i * 0.07, 0.05, 6, 14), '#c8a878'), x, 0.05 + i * 0.08, z, 0, Math.PI / 2); g.add(m); } }
export function lantern(g, x, y, z, { color = '#ffb35a', intensity = 2.2, dist = 7, glowSize = 2.4, hang = true } = {}) {
  const b = new THREE.Group(); box(b, '#2a1e16', 0.26, 0.05, 0.26, 0, 0.42, 0); box(b, '#2a1e16', 0.3, 0.05, 0.3, 0, 0, 0); box(b, '#ffd890', 0.2, 0.36, 0.2, 0, 0.05, 0, 0, { emissive: '#ffb050', ei: 1.4, cast: false });
  if (hang) box(b, '#2a1e16', 0.03, 0.5, 0.03, 0, 0.47, 0, 0, { cast: false });
  const L = new THREE.PointLight(color, intensity, dist, 1.6); L.position.set(0, 0.2, 0); b.add(L);
  const sp = glowSprite(color, glowSize); sp.position.set(0, 0.24, 0); b.add(sp);
  b.position.set(x, y, z); g.add(b); return { group: b, light: L, sprite: sp, base: intensity };
}
let _glowTex = null;
function glowTex() { if (_glowTex) return _glowTex; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); _glowTex = new THREE.CanvasTexture(c); return _glowTex; }
export function glowSprite(color, size, opacity = 0.8) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, blending: THREE.AdditiveBlending, transparent: true, opacity, depthWrite: false, fog: false })); s.scale.set(size, size, 1); return s; }
export function lightShaft(g, x, y, z, { w = 1.6, h = 7, color = '#ffd9a0', opacity = 0.12, ry = 0, rz = 0.25 } = {}) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const k = c.getContext('2d'); const gr = k.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = gr; k.fillRect(0, 0, 64, 256);
  const hg = k.createLinearGradient(0, 0, 64, 0); hg.addColorStop(0, 'rgba(0,0,0,1)'); hg.addColorStop(0.5, 'rgba(0,0,0,0)'); hg.addColorStop(1, 'rgba(0,0,0,1)'); k.globalCompositeOperation = 'destination-out'; k.fillStyle = hg; k.fillRect(0, 0, 64, 256);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  m.position.set(x, y - h / 2, z); m.rotation.set(0, ry, rz); g.add(m); return m;
}
export function mast(g, x, z, h = 9, c = '#6a4428') { cyl(g, c, 0.16, 0.22, h, x, 0, z, 8); box(g, c, 3.2, 0.14, 0.14, x, h * 0.62, z); box(g, c, 2.4, 0.12, 0.12, x, h * 0.86, z); const s = box(g, '#e6dcc0', 2.9, 0.5, 0.5, x, h * 0.62 - 0.35, z, 0, { cast: true }); s.scale.set(1, 1, 0.8); return s; }

// sailing ship (low-poly): extruded hull profile, masts, square sails, flag. Faces +x (bow at +x).
export function ship(g, { x = 0, z = 0, s = 1, ry = 0, hull = '#4a2e1e', sail = '#efe4c8', flagC = '#141418', skull = true, masts = 3, cross = false, brace = 0.75, guns = false } = {}) {
  const b = new THREE.Group();
  const sh = new THREE.Shape(); sh.moveTo(-3.4, 1.7); sh.lineTo(-3.2, 0.5); sh.quadraticCurveTo(-2.6, -0.2, -1.5, -0.25); sh.lineTo(2.2, -0.25); sh.quadraticCurveTo(3.4, 0, 3.8, 1.2); sh.lineTo(3.2, 1.25); sh.lineTo(-2.4, 1.25); sh.lineTo(-2.5, 1.7); sh.closePath();
  const hg = new THREE.ExtrudeGeometry(sh, { depth: 1.6, bevelEnabled: false }); hg.translate(0, 0, -0.8);
  const hm = mesh(hg, hull); b.add(hm);
  box(b, '#c8a050', 6.6, 0.08, 1.64, 0.2, 0.85, 0, 0, { cast: false });
  for (let i = 0; i < 6; i++) for (const zz of [-0.82, 0.82]) { box(b, '#1a120c', 0.24, 0.2, 0.02, -2 + i * 0.75, 0.45, zz, 0, { cast: false }); if (guns) { const gb = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.5, 8), mat('#2a2a32')); gb.rotation.x = Math.PI / 2; gb.position.set(-1.88 + i * 0.75, 0.55, zz + Math.sign(zz) * 0.2); b.add(gb); } }
  const mx = masts === 3 ? [-1.6, 0.4, 2.2] : [-0.8, 1.4];
  mx.forEach((px, i) => { const h = i === 1 || masts === 2 ? 6 : 4.8; cyl(b, '#4a3020', 0.08, 0.1, h, px, 1.2, 0, 6);
    for (const [y, w] of [[0.38, 2.0], [0.7, 1.6]]) { const sw = h * 0.27, wz = w * 1.1; const geo = new THREE.BoxGeometry(0.06, sw, wz, 1, 2, 4); const pa = geo.attributes.position; for (let v = 0; v < pa.count; v++) { const z = pa.getZ(v) / (wz / 2), yy = pa.getY(v) / (sw / 2); pa.setX(v, pa.getX(v) + 0.28 * (1 - z * z) * (1 - 0.3 * yy * yy)); } geo.computeVertexNormals();
      const sm = new THREE.Mesh(geo, mat(sail)); sm.position.set(px + 0.05, 1.2 + h * y + 0.2, 0); sm.rotation.y = brace; sm.castShadow = true; b.add(sm); const yd = box(b, '#4a3020', 0.08, 0.08, wz + 0.3, px, 1.2 + h * y + 0.2 + sw / 2 - 0.04, 0, brace, { cast: false }); } });
  const fc = document.createElement('canvas'); fc.width = 128; fc.height = 80; const k = fc.getContext('2d'); k.fillStyle = flagC; k.fillRect(0, 0, 128, 80);
  if (skull) { k.fillStyle = '#efe9dc'; k.beginPath(); k.arc(64, 34, 15, 0, 7); k.fill(); k.fillRect(56, 40, 16, 12); k.fillStyle = flagC; k.beginPath(); k.arc(58, 33, 4, 0, 7); k.arc(70, 33, 4, 0, 7); k.fill(); k.strokeStyle = '#efe9dc'; k.lineWidth = 5; k.beginPath(); k.moveTo(40, 64); k.lineTo(88, 50); k.moveTo(88, 64); k.lineTo(40, 50); k.stroke(); }
  if (cross) { k.fillStyle = '#c8202b'; k.fillRect(0, 0, 50, 34); k.fillStyle = '#fff'; k.fillRect(20, 0, 10, 34); k.fillRect(0, 12, 50, 10); k.fillStyle = '#c8202b'; k.fillRect(22, 0, 6, 34); k.fillRect(0, 14, 50, 6); }
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7, 6, 1), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(fc), side: THREE.DoubleSide })); fl.position.set(mx[1] - 0.6, 1.2 + (masts === 3 ? 6 : 6) + 0.05, 0); b.add(fl); b.userData.flag = fl;
  b.position.set(x, 0, z); b.rotation.y = ry; b.scale.setScalar(s); g.add(b); return b;
}
export function waveFlag(fl, t) { if (!fl) return; const p = fl.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x * 4 - t * 6) * 0.08 * (x + 0.55)); } p.needsUpdate = true; }
export function house(g, x, z, { w = 2, h = 2.4, d = 2, c = '#d8b88a', roof = '#8a3a2a', ry = 0, win = '#ffcf7a', lit = 1 } = {}) {
  const b = new THREE.Group(); box(b, c, w, h, d, 0, 0, 0);
  const r = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, h * 0.5, 4), mat(roof)); r.rotation.y = Math.PI / 4; r.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d)); r.position.y = h + h * 0.25; r.castShadow = true; b.add(r);
  for (let i = 0; i < 2; i++) { box(b, lit ? win : '#3a2a2a', 0.36, 0.46, 0.04, -w * 0.22 + i * w * 0.44, h * 0.5, d / 2 + 0.01, 0, { emissive: lit ? '#ff9a3a' : '#000', ei: lit * 0.9, cast: false }); }
  box(b, '#5a3a24', 0.5, 0.9, 0.04, 0, 0, d / 2 + 0.01, 0, { cast: false });
  b.position.set(x, 0, z); b.rotation.y = ry; g.add(b); return b;
}
export function palm(g, x, z, h = 4, lean = 0.1) { const b = new THREE.Group(); for (let i = 0; i < 5; i++) { const m = cyl(b, '#8a6a44', 0.13 - i * 0.012, 0.15 - i * 0.012, h / 5, Math.sin(i * 0.4) * lean * i, i * h / 5, 0, 6); }
  for (let i = 0; i < 7; i++) { const lf = new THREE.Mesh(new THREE.ConeGeometry(0.28, 2.0, 4), mat(i % 2 ? '#3f8a4a' : '#4fa05a')); lf.geometry.translate(0, 1.0, 0); lf.position.set(lean * 4 * 0.4 * 2, h, 0); lf.rotation.set(1.9, i / 7 * Math.PI * 2, 0, 'YXZ'); lf.scale.set(1, 1, 0.25); lf.castShadow = true; b.add(lf); }
  b.position.set(x, 0, z); g.add(b); return b; }
export function hill(g, x, z, r, h, c) { const m = place(mesh(new THREE.ConeGeometry(r, h, 7), c, { cast: false }), x, h / 2 - 0.01, z); g.add(m); return m; }
export function water(g, { c = '#2a4a6a', w = 300, d = 300, y = -0.05, seg = 60 } = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d, seg, seg), new THREE.MeshLambertMaterial({ color: c, flatShading: true })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; g.add(m); m.userData.base = m.geometry.attributes.position.array.slice(); return m; }
export function waves(m, t, amp = 0.12) { const p = m.geometry.attributes.position, b = m.userData.base; for (let i = 0; i < p.count; i++) { const x = b[i * 3], y = b[i * 3 + 1]; p.setZ(i, Math.sin(x * 0.35 + t * 1.2) * amp + Math.sin(y * 0.5 - t * 0.9 + x * 0.1) * amp * 0.7); } p.needsUpdate = true; m.geometry.computeVertexNormals(); }
export function skyDome(g, top, bottom, r = 150) { const geo = new THREE.SphereGeometry(r, 16, 12); const cols = []; const p = geo.attributes.position; const a = new THREE.Color(top), b = new THREE.Color(bottom); for (let i = 0; i < p.count; i++) { const k = Math.max(0, p.getY(i) / r); const c = b.clone().lerp(a, Math.pow(k, 0.6)); cols.push(c.r, c.g, c.b); } geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false })); g.add(m); return m; }
export function disc(g, color, r, x, y, z, glow = 0) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 24), new THREE.MeshBasicMaterial({ color, fog: false })); m.position.set(x, y, z); m.lookAt(0, y, 0); g.add(m); if (glow) { const s = glowSprite(color, r * glow, 0.6); s.position.set(x, y, z); g.add(s); } return m; }

// ---- analytic particles: floating dust / embers (Points updated per frame from (seed, t)) ----
export function motes(g, { n = 120, box: [w, h, d] = [16, 6, 10], center = [0, 2, 0], color = '#ffe2b0', size = 0.06, rise = 0.15, seed = 1, opacity = 0.8 } = {}) {
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, map: glowTex(), fog: false }));
  pts.userData.update = (t) => { const p = geo.attributes.position; for (let i = 0; i < n; i++) { const y = ((hash(i, seed) * h + t * rise * (0.5 + hash(i, seed + 1))) % h);
    p.setXYZ(i, center[0] + (hash(i, seed + 2) - 0.5) * w + Math.sin(t * 0.4 + i) * 0.3, center[1] - h / 2 + y, center[2] + (hash(i, seed + 3) - 0.5) * d + Math.cos(t * 0.3 + i * 2) * 0.3); } p.needsUpdate = true; };
  g.add(pts); return pts;
}
// polygon smoke puffs rising from a point (pool of icosahedra)
export function smokeColumn(g, x, y, z, { n = 8, color = '#bdb6ae', size = 0.35, rise = 0.6, life = 4, opacity = 0.5, wind = 0.15, seed = 3 } = {}) {
  const ms = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color, flatShading: true, transparent: true, opacity, depthWrite: false })); g.add(m); ms.push(m); }
  return { update(t) { ms.forEach((m, i) => { const ph = (t / life + i / n + hash(i, seed) * 0.1) % 1; const s = size * (0.4 + ph * 1.6); m.scale.setScalar(s); m.position.set(x + ph * life * wind + Math.sin(ph * 6 + i) * 0.1, y + ph * life * rise, z); m.rotation.set(i + t * 0.3, i * 2 + t * 0.2, 0); m.material.opacity = opacity * Math.sin(Math.PI * Math.min(1, ph * 1.3)) * (1 - ph * 0.5); }); } };
}

// ---- puppet card: Canvas2D puppet on a plane in the 3D set ----
// region = puppet-space rect drawn onto the card; res = canvas px per puppet unit; height = world height of the region.
export class Card {
  constructor(spec, { region = [-430, -1350, 430, 60], height = 1.95, res = 0.7, tint = '#ffffff' } = {}) {
    this.spec = spec; this.region = region; this.cv = document.createElement('canvas'); this.setRes(res);
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    const [x0, y0, x1, y1] = region, k = height / (y1 - y0), w = (x1 - x0) * k;   // region must be symmetric in x
    const geo = new THREE.PlaneGeometry(w, height); geo.translate((x0 + x1) / 2 * k, -(y0 + y1) / 2 * k, 0);
    this.mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.02, color: tint, toneMapped: false }));
    this.shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.32, depthWrite: false }));
    this.shadow.rotation.x = -Math.PI / 2; this.shadow.scale.set(0.5 * height / 1.9, 0.16 * height / 1.9, 1); this.shadow.position.y = 0.012;
    this.group = new THREE.Group(); this.group.add(this.mesh); this.group.add(this.shadow);
  }
  setRes(res) { const [x0, y0, x1, y1] = this.region; this.res = res; this.cv.width = Math.round((x1 - x0) * res); this.cv.height = Math.round((y1 - y0) * res); if (this.tex) { this.tex.dispose(); this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.mesh.material.map = this.tex; } }
  draw(st) { const c = this.cv.getContext('2d'), [x0, y0] = this.region; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cv.width, this.cv.height);
    c.setTransform(this.res * (st.flip ? -1 : 1), 0, 0, this.res, -x0 * this.res, -y0 * this.res); drawPuppet(c, this.spec, st); this.tex.needsUpdate = true; }
}
