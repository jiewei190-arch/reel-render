// engine/world.js — low-poly set kit for three.js: flat-shaded solids (lit side / dark side), soft shadows, mood lights,
// glow sprites, analytic particles (dust, embers, smoke puffs), and puppet CARDS (flat Canvas2D puppets placed in 3D).
import * as THREE from 'three';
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
  pts.userData.update = (t) => { const p = geo.attributes.position; for (let i = 0; i < n; i++) { const y = ((((hash(i, seed) * h + t * rise * (0.5 + hash(i, seed + 1))) % h) + h) % h);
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
  // Doom v2: the card texture is our layered SVG rig (engine/rig.js), rasterized per frame. region = rig-space rect [x0,y0,x1,y1]
  // (rig units, feet at y=0), height = world height of that rect, res = texture px per rig unit (raised on close-ups).
  constructor(region, { height = 2, res = 3 } = {}) {
    this.region = region; this.cv = document.createElement('canvas'); this.img = new Image(); this.setRes(res);
    const [x0, y0, x1, y1] = region, k = height / (y1 - y0), w = (x1 - x0) * k; this.k = k;
    const geo = new THREE.PlaneGeometry(w, height); geo.translate((x0 + x1) / 2 * k, -(y0 + y1) / 2 * k, 0);
    this.mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.02, toneMapped: false, depthWrite: true }));
    this.shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.3, depthWrite: false }));
    this.shadow.rotation.x = -Math.PI / 2; this.shadow.position.y = 0.012;
    this.group = new THREE.Group(); this.group.add(this.mesh); this.group.add(this.shadow); this.mesh.userData.isCard = true; this.shadow.userData.isCard = true;
  }
  setRes(res) { const [x0, y0, x1, y1] = this.region; this.res = res; this.cv.width = Math.round((x1 - x0) * res); this.cv.height = Math.round((y1 - y0) * res); if (this.tex) this.tex.dispose(); this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8; if (this.mesh) this.mesh.material.map = this.tex; }
  async draw(svgBody, flip = false) {
    if (svgBody === this.last && flip === this.lastFlip) return; this.last = svgBody; this.lastFlip = flip;
    const [x0, y0, x1, y1] = this.region, W = this.cv.width, H = this.cv.height;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}">${flip ? `<g transform="scale(-1 1)">${svgBody}</g>` : svgBody}</svg>`;
    this.img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await this.img.decode();
    const c = this.cv.getContext('2d'); c.clearRect(0, 0, W, H); const o = Math.max(1, this.res * 0.9); c.filter = `drop-shadow(0 0 ${o}px rgba(26,14,30,0.95)) drop-shadow(0 0 ${o * 0.5}px rgba(26,14,30,0.8))`; c.drawImage(this.img, 0, 0, W, H); c.filter = 'none'; this.tex.needsUpdate = true;   // thin ink outline so puppets pop off the 3D set
  }
}

// ======================= v2 additions: denser props, fake AO, set dressing =======================
let _blobTex = null;
function blobTex() { if (_blobTex) return _blobTex; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(0.55, 'rgba(0,0,0,.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); _blobTex = new THREE.CanvasTexture(c); return _blobTex; }
// soft contact shadow / ambient-occlusion decal under a prop
export function blob(g, x, z, rx, rz = rx, y = 0.006, opacity = 0.8) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, opacity, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.scale.set(rx * 2, rz * 2, 1); m.position.set(x, y, z); g.add(m); return m; }
export function balls(g, x, z) { const r = 0.11; const L = [[0, 0, 0], [0.22, 0, 0], [0.11, 0, 0.19], [0.11, 0.18, 0.07]]; for (const [a, b, c] of L) ico(g, '#2c2c34', r, x + a, r + b, z + c, { material: new THREE.MeshLambertMaterial({ color: '#2c2c34' }) }); blob(g, x + 0.11, z + 0.07, 0.3); }
export function net(g, x, y, z, w = 2, h = 1.4, ry = 0) { const c = document.createElement('canvas'); c.width = c.height = 256; const k = c.getContext('2d'); k.strokeStyle = '#d8c49a'; k.lineWidth = 4; for (let i = 0; i <= 256; i += 26) { k.beginPath(); k.moveTo(i, 0); k.lineTo(i + 30, 256); k.stroke(); k.beginPath(); k.moveTo(0, i); k.lineTo(256, i + 12); k.stroke(); }
  const geo = new THREE.PlaneGeometry(w, h, 8, 4); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / w + 0.5) * Math.PI) * 0.2 * (0.5 - p.getY(i) / h)); const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; }
export function bunting(g, x0, x1, y, z, colors = ['#d8463a', '#f2c14e', '#3f7fb8', '#efe6d0'], sag = 0.4) { const n = Math.round(Math.abs(x1 - x0) / 0.45); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = x0 + (x1 - x0) * u, yy = y - Math.sin(u * Math.PI) * sag; const tri = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 3), mat(colors[i % colors.length])); tri.rotation.z = Math.PI; tri.scale.z = 0.15; tri.position.set(x, yy - 0.17, z); g.add(tri); }
  const r = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, Math.abs(x1 - x0), 4), mat('#3a2a1e')); r.rotation.z = Math.PI / 2; r.position.set((x0 + x1) / 2, y - sag * 0.6, z); g.add(r); }
export function parrot(g, x, z) { const b = new THREE.Group(); box(b, '#6a4428', 0.08, 1.2, 0.08, 0, 0, 0); box(b, '#6a4428', 0.6, 0.06, 0.06, 0, 1.2, 0); const body = ico(b, '#2fa84a', 0.14, 0.12, 1.42, 0); body.scale.set(0.8, 1.3, 0.8); ico(b, '#e8402e', 0.09, 0.12, 1.62, 0); cone(b, '#f2c14e', 0.035, 0.08, 0.2, 1.56, 0, 4).rotation.z = -1.6; const tail = cone(b, '#3a6ac8', 0.05, 0.3, 0.06, 1.05, 0, 4); tail.rotation.z = 2.8; b.position.set(x, 0, z); g.add(b); blob(g, x, z, 0.3); return b; }
export function goldChest(g, x, z, ry = 0) { const b = new THREE.Group(); box(b, '#8a5028', 0.9, 0.5, 0.55, 0, 0, 0); box(b, '#d9a63e', 0.94, 0.06, 0.58, 0, 0.2, 0); for (let i = 0; i < 14; i++) ico(b, '#f2c14e', 0.07, (hash(i, 3) - 0.5) * 0.7, 0.52 + hash(i, 4) * 0.12, (hash(i, 5) - 0.5) * 0.35, { material: mat('#f2c14e', { emissive: '#8a5a10', ei: 0.6 }) });
  const lid = box(b, '#7a4420', 0.9, 0.08, 0.55, 0, 0.5, -0.22); lid.rotation.x = -1.1; const gs = glowSprite('#ffcf5a', 1.6, 0.5); gs.position.y = 0.7; b.add(gs); b.position.set(x, 0, z); b.rotation.y = ry; g.add(b); blob(g, x, z, 0.6, 0.4); return b; }
export function table(g, x, z, { w = 1.6, d = 1.0, top = '#9a6a3e', withMap = true } = {}) { const b = new THREE.Group(); box(b, top, w, 0.08, d, 0, 0.82, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(b, '#5a3a22', 0.08, 0.82, 0.08, sx * (w / 2 - 0.08), 0, sz * (d / 2 - 0.08));
  if (withMap) { box(b, '#ecd6a4', w * 0.7, 0.01, d * 0.7, 0, 0.9, 0, 0.12, { cast: false }); cyl(b, '#2a2a34', 0.06, 0.07, 0.1, w * 0.36, 0.9, -d * 0.3, 8); cyl(b, '#d8c8a8', 0.04, 0.05, 0.22, -w * 0.38, 0.9, d * 0.28, 8); }
  b.position.set(x, 0, z); g.add(b); blob(g, x, z, w * 0.7, d * 0.7); return b; }
export function bottles(g, x, z, n = 3) { for (let i = 0; i < n; i++) { const c = ['#3f8f6a', '#6a3a2a', '#2e5a8a', '#8a7a2a'][i % 4]; cyl(g, c, 0.06, 0.07, 0.26, x + i * 0.14, 0, z + (i % 2) * 0.1, 8); cyl(g, c, 0.025, 0.03, 0.12, x + i * 0.14, 0.26, z + (i % 2) * 0.1, 6); } blob(g, x + 0.14, z + 0.05, 0.3, 0.2); }
export function sack(g, x, z, s = 1) { const m = ico(g, '#c8aa78', 0.3 * s, x, 0.26 * s, z); m.scale.set(1, 0.9, 0.8); cone(g, '#b89868', 0.08 * s, 0.18 * s, x, 0.5 * s, z, 5); blob(g, x, z, 0.4 * s); }
export function bucket(g, x, z) { cyl(g, '#8a6038', 0.18, 0.14, 0.3, x, 0, z, 10); const h = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.012, 4, 12, Math.PI), mat('#3a3a40')); h.position.set(x, 0.3, z); g.add(h); blob(g, x, z, 0.25); }
export function rug(g, x, z, w = 2.4, d = 1.6, ry = 0) { const c = document.createElement('canvas'); c.width = 256; c.height = 170; const k = c.getContext('2d'); k.fillStyle = '#9a3434'; k.fillRect(0, 0, 256, 170); k.strokeStyle = '#e2b24a'; k.lineWidth = 8; k.strokeRect(14, 14, 228, 142); k.fillStyle = '#e2b24a'; k.beginPath(); k.moveTo(128, 40); k.lineTo(190, 85); k.lineTo(128, 130); k.lineTo(66, 85); k.closePath(); k.fill(); k.fillStyle = '#2f5a4a'; k.beginPath(); k.moveTo(128, 62); k.lineTo(160, 85); k.lineTo(128, 108); k.lineTo(96, 85); k.closePath(); k.fill();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c) })); m.rotation.set(-Math.PI / 2, 0, ry); m.position.set(x, 0.008, z); m.receiveShadow = true; g.add(m); return m; }
export function sign(g, x, y, z, text, { w = 1.2, h = 0.45, bg = '#5a3a22', fg = '#f2e2b8', ry = 0 } = {}) { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const k = c.getContext('2d'); k.fillStyle = bg; k.fillRect(0, 0, 256, 96); k.strokeStyle = shadeHex(bg); k.lineWidth = 8; k.strokeRect(4, 4, 248, 88); k.fillStyle = fg; k.font = '54px Lilita'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(text, 128, 52);
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), [mat(bg), mat(bg), mat(bg), mat(bg), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c) }), mat(bg)]); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; g.add(m); return m; }
const shadeHex = c => '#2a1a10';
export function stall(g, x, z, { stripe = ['#d8463a', '#f2e6d0'], goods = '#f2b134', ry = 0, label = '' } = {}) { const b = new THREE.Group(); box(b, '#8a5a34', 1.8, 0.85, 0.8, 0, 0, 0); for (const sx of [-0.85, 0.85]) box(b, '#5a3a22', 0.08, 2.1, 0.08, sx, 0, 0.35);
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const k = c.getContext('2d'); for (let i = 0; i < 8; i++) { k.fillStyle = stripe[i % 2]; k.fillRect(i * 32, 0, 32, 64); }
  const aw = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.9), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide })); aw.rotation.x = -0.55; aw.position.set(0, 2.05, 0.55); aw.castShadow = true; b.add(aw);
  for (let i = 0; i < 9; i++) ico(b, Array.isArray(goods) ? goods[i % goods.length] : goods, 0.11, -0.7 + (i % 5) * 0.32, 0.95 + Math.floor(i / 5) * 0.12, (i % 2) * 0.15);
  if (label) sign(b, 0, 2.6, 0.35, label, { w: 1.1, h: 0.4 }); b.position.set(x, 0, z); b.rotation.y = ry; g.add(b); blob(g, x, z, 1.3, 0.7); return b; }
export function laundry(g, x0, x1, y, z) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, Math.abs(x1 - x0), 4), mat('#3a2a1e')); r.rotation.z = Math.PI / 2; r.position.set((x0 + x1) / 2, y, z); g.add(r); const cols = ['#f2efe6', '#3f7fb8', '#d8463a', '#e8d8a8', '#6aa84a'];
  const items = []; for (let i = 0; i < 6; i++) { const w = 0.35 + hash(i, 9) * 0.25, h = 0.45 + hash(i, 8) * 0.3; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ color: cols[i % 5], side: THREE.DoubleSide })); m.geometry.translate(0, -h / 2, 0); m.position.set(x0 + (x1 - x0) * (i + 0.6) / 6.4, y, z); g.add(m); items.push(m); } return items; }
export function cobbles(g, x, z, w, d) { const c = document.createElement('canvas'); c.width = c.height = 512; const k = c.getContext('2d'); k.fillStyle = '#b89a78'; k.fillRect(0, 0, 512, 512); for (let j = 0; j < 16; j++) for (let i = 0; i < 12; i++) { const ox = (j % 2) * 21; k.fillStyle = ['#d2b48e', '#c8a882', '#dcc09a', '#c4a27c'][(i + j * 3) % 4]; k.beginPath(); k.roundRect(i * 43 + ox + 3, j * 32 + 3, 37, 26, 9); k.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 4, d / 4); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshLambertMaterial({ map: t })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.002, z); m.receiveShadow = true; g.add(m); return m; }
// gulls: V shapes gliding on circles
export function gulls(scene, { n = 6, center = [0, 9, -10], r = 8, seed = 2 } = {}) { const ms = []; for (let i = 0; i < n; i++) { const b = new THREE.Group(); for (const d of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.12), mat('#f4f2ec', { basic: true })); w.position.x = d * 0.24; w.rotation.z = d * 0.35; b.add(w); } scene.add(b); ms.push(b); }
  return { update(t) { ms.forEach((b, i) => { const a = t * (0.25 + hash(i, seed) * 0.15) + i * 1.3; b.position.set(center[0] + Math.cos(a) * r * (0.6 + hash(i, seed + 1) * 0.6), center[1] + Math.sin(t * 0.7 + i) * 0.6 + hash(i, seed + 2) * 3, center[2] + Math.sin(a) * r * 0.5); b.rotation.y = -a; b.children.forEach((w, j) => w.rotation.z = (j ? 1 : -1) * (0.2 + 0.35 * Math.sin(t * 6 + i))); }); } }; }
// sun with rays (additive spokes) for establishing shots
export function sunRays(scene, x, y, z, { color = '#ffe2a0', r = 6, n = 14 } = {}) { const g = new THREE.Group(); const d = new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshBasicMaterial({ color: '#fff6d8', fog: false })); g.add(d); const s = glowSprite(color, r * 7, 0.7); g.add(s);
  for (let i = 0; i < n; i++) { const ray = new THREE.Mesh(new THREE.PlaneGeometry(r * 0.22, r * 4.2), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); ray.geometry.translate(0, r * 2.6, 0); ray.rotation.z = i / n * Math.PI * 2; g.add(ray); }
  g.position.set(x, y, z); g.lookAt(0, y * 0.3, 0); scene.add(g); return { group: g, update(t) { g.children.slice(2).forEach((ray, i) => { ray.rotation.z = i / n * Math.PI * 2 + t * 0.04; ray.material.opacity = 0.16 + 0.08 * Math.sin(t * 0.8 + i * 1.7); }); } }; }
export function cloud(scene, x, y, z, s = 1, color = '#ffffff') { const g = new THREE.Group(); for (let j = 0; j < 5; j++) ico(g, color, (1.4 + hash(j, x | 0) * 1.0) * s, (j - 2) * 1.5 * s, Math.sin(j / 4 * Math.PI) * 0.9 * s, (hash(j, 7) - 0.5) * s, { cast: false, material: new THREE.MeshLambertMaterial({ color, flatShading: true, emissive: '#808a99', emissiveIntensity: 0.35 }) }); g.position.set(x, y, z); scene.add(g); return g; }
export function island(scene, x, z, r, h, { palms = 3, seed = 1 } = {}) { const g = new THREE.Group(); const sand = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.15, r * 1.3, 0.5, 9), mat('#ecd29a')); sand.position.y = -0.1; g.add(sand); const hill = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mat('#4f9a4a')); hill.position.y = h / 2; hill.castShadow = true; g.add(hill);
  const top = new THREE.Mesh(new THREE.ConeGeometry(r * 0.55, h * 0.6, 6), mat('#3f8a42')); top.position.set(r * 0.2, h * 0.75, 0); g.add(top); for (let i = 0; i < palms; i++) palm(g, Math.cos(i * 2.1 + seed) * r * 1.0, Math.sin(i * 2.1 + seed) * r * 1.0, 2.6 + hash(i, seed) * 1.2, 0.15); g.position.set(x, 0, z); scene.add(g); return g; }
export function fort(scene, x, z, s = 1) { const g = new THREE.Group(); box(g, '#d8c8a8', 8, 2.4, 6, 0, 0, 0); for (let i = 0; i < 9; i++) for (const zz of [-3, 3]) box(g, '#d8c8a8', 0.5, 0.5, 0.4, -4 + i * 1.0, 2.4, zz); for (const [tx, tz] of [[-4, -3], [4, -3], [-4, 3], [4, 3]]) { cyl(g, '#e2d4b4', 1.0, 1.1, 3.4, tx, 0, tz, 8); cone(g, '#9a3a2a', 1.2, 1.2, tx, 3.4, tz, 8); }
  box(g, '#6a4a2a', 0.08, 3, 0.08, 0, 2.4, 0); const f = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.9), mat('#c8282a', { side: THREE.DoubleSide })); f.position.set(0.75, 5.0, 0); g.add(f); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); return g; }
// a static background puppet (drawn once): townsfolk on the port and harbour
// (spidey extra() puppet helper removed: Doom cast cards come from engine/rig.js)
