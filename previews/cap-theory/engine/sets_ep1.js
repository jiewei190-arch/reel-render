// engine/sets_ep1.js — Episode 1 set library (same contract as sets.js: { scene, update(t), refs }).
// Same style bible: one mood light per set (warm key + hemisphere fill + fog), soft GTAO from the player, 20–40 simple props, our own designs only.
import { THREE, mat, box, cyl, cone, ico, ground, crate, lantern, glowSprite, lightShaft, house, water, waves, skyDome, disc, motes, smokeColumn, hash, blob, rug, sign, bunting } from './world.js';
import { base, poster, tower, stars, pigeon } from './sets.js';

// ---------- shared helpers ----------
const up = (B) => ({ scene: B.scene, update: t => B.ups.forEach(f => f(t)) });
const sph = (g, c, r, x, y, z, o = {}) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, o.seg || 20, Math.round((o.seg || 20) * 0.7)), o.material || mat(c, o)); m.position.set(x, y, z); m.castShadow = o.cast ?? true; m.receiveShadow = true; g.add(m); return m; };
const rbox = (g, c, w, h, d, x, y, z, ry = 0, r = 0.04) => { const m = new THREE.Mesh(roundedBox(w, h, d, r), mat(c)); m.position.set(x, y + h / 2, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
function roundedBox(w, h, d, r) { const s = new THREE.Shape(), x = -w / 2 + r, y = -h / 2 + r, W = w - 2 * r, H = h - 2 * r; s.moveTo(x, y - r); s.lineTo(x + W, y - r); s.quadraticCurveTo(x + W + r, y - r, x + W + r, y); s.lineTo(x + W + r, y + H); s.quadraticCurveTo(x + W + r, y + H + r, x + W, y + H + r); s.lineTo(x, y + H + r); s.quadraticCurveTo(x - r, y + H + r, x - r, y + H); s.lineTo(x - r, y); s.quadraticCurveTo(x - r, y - r, x, y - r);
  const geo = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: 0, bevelSegments: 3, curveSegments: 4 }); geo.translate(0, 0, -(d - 2 * r) / 2); return geo; }
function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d'); draw(k, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function plane(g, t, w, h, x, y, z, { ry = 0, rx = 0, emissive = 0, basic = false } = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic ? new THREE.MeshBasicMaterial({ map: t, transparent: true }) : new THREE.MeshLambertMaterial({ map: t, emissive: emissive ? '#ffffff' : '#000000', emissiveMap: emissive ? t : null, emissiveIntensity: emissive, transparent: true })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; g.add(m); return m; }
// a room shell like the pilot rooms: plank/tile floor, back wall at z=-3, left wall at x=-4.5, optional right wall + ceiling, baseboards
function room(g, { floor = '#a87a52', floor2 = '#9a6e48', wall = '#d8b890', wall2 = '#c8a47a', ceil = '#e8dcc8', tiles = false, right = false, ceilY = 4.0, w = 12, base: bb = '#f2ead8' } = {}) {
  ground(g, floor, w, 10, 0);
  if (tiles) { for (let i = 0; i < w; i++) for (let j = 0; j < 10; j++) if ((i + j) % 2) box(g, floor2, 1, 0.004, 1, -w / 2 + 0.5 + i, 0, -4.5 + j, 0, { cast: false }); }
  else for (let i = 0; i < w; i++) box(g, i % 2 ? floor2 : floor, 1, 0.005, 10, -w / 2 + 0.5 + i, 0, 0, 0, { cast: false });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w, ceilY), mat(wall)); back.position.set(0, ceilY / 2, -3); back.receiveShadow = true; g.add(back);
  const left = new THREE.Mesh(new THREE.PlaneGeometry(10, ceilY), mat(wall2)); left.position.set(-4.5, ceilY / 2, 2); left.rotation.y = Math.PI / 2; left.receiveShadow = true; g.add(left);
  if (right) { const r = new THREE.Mesh(new THREE.PlaneGeometry(10, ceilY), mat(wall2)); r.position.set(4.5, ceilY / 2, 2); r.rotation.y = -Math.PI / 2; r.receiveShadow = true; g.add(r); }
  const c = new THREE.Mesh(new THREE.PlaneGeometry(w, 10), mat(ceil)); c.rotation.x = Math.PI / 2; c.position.set(0, ceilY, 2); g.add(c);
  box(g, bb, w, 0.14, 0.04, 0, 0, -2.98, 0, { cast: false }); const lb = box(g, bb, 10, 0.14, 0.04, -4.48, 0, 2, Math.PI / 2, { cast: false });
  if (right) box(g, bb, 10, 0.14, 0.04, 4.48, 0, 2, Math.PI / 2, { cast: false });
}
function cityWindow(g, x, y, z, w, h, { ry = 0, day = false, frame = '#f2ead8', seed = 6 } = {}) {
  const t = tex(256, Math.round(256 * h / w), (k, W, H) => { const gr = k.createLinearGradient(0, 0, 0, H); if (day) { gr.addColorStop(0, '#8ac0ec'); gr.addColorStop(1, '#f6e2c0'); } else { gr.addColorStop(0, '#1e2a5a'); gr.addColorStop(1, '#6a4a7a'); } k.fillStyle = gr; k.fillRect(0, 0, W, H);
    for (let i = 0; i < 10; i++) { const bh = H * (0.3 + hash(i, seed) * 0.5), bx = i * W / 9 - 10; k.fillStyle = day ? '#9aa8c0' : '#1c1834'; k.fillRect(bx, H - bh, W / 9 - 4, bh); for (let j = 0; j < bh / 14; j++) for (let c = 0; c < 2; c++) if (hash(i * 31 + j * 3 + c, seed + 1) > (day ? 0.8 : 0.5)) { k.fillStyle = day ? '#d8e4f2' : '#ffd27a'; k.fillRect(bx + 4 + c * 10, H - bh + 6 + j * 14, 5, 7); } } });
  const m = plane(g, t, w, h, x, y, z, { ry, emissive: day ? 0.4 : 0.9 });
  const f = new THREE.Group(); box(f, frame, w + 0.12, 0.08, 0.1, 0, -h / 2 - 0.08, 0); box(f, frame, w + 0.12, 0.06, 0.06, 0, h / 2, 0); box(f, frame, 0.06, h, 0.06, -w / 2, -h / 2, 0); box(f, frame, 0.06, h, 0.06, w / 2, -h / 2, 0); box(f, frame, 0.04, h, 0.04, 0, -h / 2, 0); box(f, frame, w, 0.04, 0.04, 0, -0.02, 0);
  f.position.set(x, y, z + 0.03 * Math.cos(ry)); f.rotation.y = ry; g.add(f); return m;
}
function bed(g, x, z, { ry = 0, blanket = '#3f6aa8', w = 1.5, l = 2.1, frame = '#8a5a34', pillow = '#f2efe6' } = {}) {
  const b = new THREE.Group(); box(b, frame, w + 0.1, 0.35, l + 0.1, 0, 0, 0); box(b, frame, w + 0.1, 0.9, 0.08, 0, 0, -l / 2 - 0.04); rbox(b, '#f2efe6', w, 0.2, l, 0, 0.35, 0, 0, 0.06);
  rbox(b, blanket, w + 0.06, 0.1, l * 0.62, 0, 0.5, l * 0.18, 0, 0.04); for (let i = 0; i < 3; i++) box(b, '#ffffff', w + 0.07, 0.005, 0.05, 0, 0.6, -0.05 + i * 0.3, 0, { cast: false, opacity: 0.25 });
  for (const sx of [-0.33, 0.33]) { const p = sph(b, pillow, 0.26, sx * (w / 1.5), 0.66, -l / 2 + 0.3); p.scale.set(1.3, 0.45, 0.8); }
  b.position.set(x, 0, z); b.rotation.y = ry; g.add(b); blob(g, x, z, w * 0.8, l * 0.6); return b;
}
function desk(g, x, z, { w = 1.6, d = 0.7, c = '#b8864a', ry = 0, legs = '#5a4a3a' } = {}) { const b = new THREE.Group(); box(b, c, w, 0.06, d, 0, 0.74, 0); for (const sx of [-w / 2 + 0.06, w / 2 - 0.06]) for (const sz of [-d / 2 + 0.06, d / 2 - 0.06]) box(b, legs, 0.05, 0.74, 0.05, sx, 0, sz); box(b, shade(c), 0.45, 0.45, d - 0.05, w / 2 - 0.27, 0.28, 0); b.position.set(x, 0, z); b.rotation.y = ry; g.add(b); blob(g, x, z, w * 0.6, d * 0.8); return b; }
function shade(c) { const n = parseInt(c.slice(1), 16), r = n >> 16, gg = (n >> 8) & 255, b = n & 255, k = 0.82; return '#' + [r, gg, b].map(v => Math.round(v * k).toString(16).padStart(2, '0')).join(''); }
function chair(g, x, z, { ry = 0, c = '#6a6a72', seat = null } = {}) { const b = new THREE.Group(); box(b, seat || c, 0.45, 0.05, 0.45, 0, 0.45, 0); box(b, seat || c, 0.45, 0.48, 0.05, 0, 0.5, -0.2); for (const sx of [-0.2, 0.2]) for (const sz of [-0.2, 0.2]) box(b, c, 0.035, 0.45, 0.035, sx, 0, sz); b.position.set(x, 0, z); b.rotation.y = ry; g.add(b); blob(g, x, z, 0.38); return b; }
function laptop(g, x, y, z, { ry = 0, screen = '#9ad0ff' } = {}) { const b = new THREE.Group(); box(b, '#3a3a44', 0.42, 0.02, 0.3, 0, 0, 0); const s = box(b, '#2a2a32', 0.42, 0.28, 0.015, 0, 0.02, -0.15); s.rotation.x = -0.25; const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.24), mat(screen, { basic: true })); sc.position.set(0, 0.16, -0.14); sc.rotation.x = -0.25; b.add(sc); b.position.set(x, y, z); b.rotation.y = ry; g.add(b); return b; }
function books(g, x, y, z, n = 8, { ry = 0, seed = 1, w = 0.07 } = {}) { const C = ['#d8463a', '#3f7fb8', '#f2c14e', '#6aa84a', '#8a5a9a', '#e2a63a', '#2f5a6a', '#f2efe6']; let o = 0; const b = new THREE.Group(); for (let i = 0; i < n; i++) { const h = 0.2 + hash(i, seed) * 0.12, ww = w * (0.7 + hash(i, seed + 1) * 0.6); const m = box(b, C[(i + seed) % 8], ww, h, 0.18, o, 0, 0); if (hash(i, seed + 2) > 0.85) m.rotation.z = 0.2; o += ww + 0.008; } b.position.set(x - o / 2, y, z); b.rotation.y = ry; g.add(b); return b; }
function shelf(g, x, y, z, w = 1.4, { ry = 0, c = '#f2ead8', seed = 1, n = 9 } = {}) { const b = new THREE.Group(); box(b, c, w, 0.04, 0.24, 0, 0, 0); for (const sx of [-w / 2 + 0.1, w / 2 - 0.1]) box(b, '#8a8a92', 0.03, 0.12, 0.2, sx, -0.12, 0); b.position.set(x, y, z); b.rotation.y = ry; g.add(b); books(g, x - Math.sin(ry) * 0, y + 0.04, z, n, { ry, seed }); return b; }
function floorLamp(S, g, x, z, { c = '#f2e2c0', light = '#ffc880', i = 4, h = 1.7 } = {}) { cyl(g, '#3a3a42', 0.16, 0.18, 0.04, x, 0, z, 12); cyl(g, '#3a3a42', 0.02, 0.02, h, x, 0, z, 6); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 0.3, 14, 1, true), mat(c, { side: THREE.DoubleSide, emissive: '#ffd8a0', ei: 0.5 })); sh.position.set(x, h + 0.05, z); g.add(sh); const L = new THREE.PointLight(light, i, 6, 1.6); L.position.set(x, h - 0.05, z); S.add(L); const s = glowSprite(light, 1.2, 0.55); s.position.set(x, h, z); S.add(s); blob(g, x, z, 0.3); return L; }
function tableLamp(S, g, x, y, z, { c = '#f2e2c0', light = '#ffc880', i = 2.4 } = {}) { sph(g, '#c87a4a', 0.09, x, y + 0.09, z); cyl(g, '#3a3a42', 0.012, 0.012, 0.2, x, y + 0.15, z, 6); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.18, 12, 1, true), mat(c, { side: THREE.DoubleSide, emissive: '#ffd8a0', ei: 0.6 })); sh.position.set(x, y + 0.38, z); g.add(sh); const L = new THREE.PointLight(light, i, 4, 1.6); L.position.set(x, y + 0.3, z); S.add(L); const s = glowSprite(light, 0.9, 0.5); s.position.set(x, y + 0.36, z); S.add(s); return L; }
function plant(g, x, z, { s = 1, pot = '#c8643a', leaf = '#4f9a4a', y = 0 } = {}) { cyl(g, pot, 0.16 * s, 0.12 * s, 0.3 * s, x, y, z, 10); for (let i = 0; i < 7; i++) { const lf = cone(g, i % 2 ? leaf : shade(leaf), 0.08 * s, 0.6 * s, x + Math.cos(i * 0.9) * 0.08 * s, y + 0.28 * s, z + Math.sin(i * 0.9) * 0.08 * s, 4); lf.rotation.z = Math.cos(i * 1.7) * 0.45; lf.rotation.x = Math.sin(i * 1.3) * 0.35; } if (!y) blob(g, x, z, 0.3 * s); }
function frames(g, x, y, z, n = 3, { ry = 0, seed = 2, kind = 'photo' } = {}) { for (let i = 0; i < n; i++) { const w = 0.3 + hash(i, seed) * 0.2, h = 0.3 + hash(i, seed + 1) * 0.15, ox = (i - (n - 1) / 2) * 0.55, oy = (hash(i, seed + 2) - 0.5) * 0.3;
  const t = tex(128, Math.round(128 * h / w), (k, W, H) => { k.fillStyle = '#3a2a22'; k.fillRect(0, 0, W, H); k.fillStyle = ['#f2d8b0', '#c8e0f0', '#e8c8d8'][i % 3]; k.fillRect(10, 10, W - 20, H - 20); if (kind === 'photo') { k.fillStyle = ['#7aa0c8', '#8ac08a', '#e8a070'][(i + seed) % 3]; k.fillRect(10, H * 0.55, W - 20, H * 0.45 - 10); for (let p = 0; p < 2 + (i % 2); p++) { const px = 30 + p * (W - 60) / 2; k.fillStyle = ['#c48e66', '#e2b088', '#8a5a3a'][p % 3]; k.beginPath(); k.arc(px, H * 0.45, 11, 0, 7); k.fill(); k.fillRect(px - 12, H * 0.5, 24, 30); } } });
  plane(g, t, w, h, x + Math.cos(ry) * ox, y + oy, z - Math.sin(ry) * ox, { ry }); } }
function rect(k, c, x, y, w, h) { k.fillStyle = c; k.fillRect(x, y, w, h); }
function backpack(g, x, z, c = '#3f7fb8', ry = 0, y = 0) { const b = new THREE.Group(); rbox(b, c, 0.38, 0.48, 0.22, 0, 0, 0, 0, 0.06); rbox(b, shade(c), 0.28, 0.18, 0.06, 0, 0.08, 0.12, 0, 0.03); box(b, '#2a2a32', 0.04, 0.3, 0.02, -0.1, 0.12, -0.12); box(b, '#2a2a32', 0.04, 0.3, 0.02, 0.1, 0.12, -0.12); b.position.set(x, y, z); b.rotation.y = ry; g.add(b); if (!y) blob(g, x, z, 0.3); return b; }
function person(g, x, z, { c = '#d8463a', skin = '#d8a070', h = 1.0, ry = 0 } = {}) { const b = new THREE.Group(); cyl(b, '#3a3a52', 0.09 * h, 0.08 * h, 0.75 * h, 0, 0, 0, 8); const t = cyl(b, c, 0.17 * h, 0.13 * h, 0.6 * h, 0, 0.72 * h, 0, 10); sph(b, skin, 0.13 * h, 0, 1.5 * h, 0, { seg: 12 }); b.position.set(x, 0, z); b.rotation.y = ry; g.add(b); blob(g, x, z, 0.3 * h); return b; }
function candle(S, g, x, y, z, { h = 0.18, flick = [] } = {}) { cyl(g, '#f2ead8', 0.03, 0.03, h, x, y, z, 8); const f = sph(g, '#ffd27a', 0.02, x, y + h + 0.03, z, { material: mat('#ffd27a', { basic: true }) }); f.scale.set(1, 1.8, 1); const s = glowSprite('#ffb84a', 0.35, 0.9); s.position.set(x, y + h + 0.04, z); S.add(s); flick.push(s); return s; }

// ---------- 1. Peter's bedroom in May's Queens apartment (Homecoming era) ----------
export function peterRoom() {
  const B = base({ sky: ['#1e2244', '#3a3060'], fog: '#2a2838', near: 14, far: 40, hemi: ['#d8d0f0', '#5a4a3a', 0.95], key: ['#b8c8ff', 0.75, [3, 6, 5]], shadowBox: 6 });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  room(g, { floor: '#9a7a5a', floor2: '#8e6e50', wall: '#7f9ab8', wall2: '#7088a6', ceil: '#dcd8d0', ceilY: 3.4 });
  // ceiling texture (Spidey crawls here): faint plaster swirls
  plane(g, tex(512, 512, (k, W, H) => { k.fillStyle = '#dcd8d0'; k.fillRect(0, 0, W, H); k.strokeStyle = 'rgba(120,110,100,.06)'; k.lineWidth = 2; for (let i = 0; i < 60; i++) { k.beginPath(); k.arc(hash(i, 1) * W, hash(i, 2) * H, 10 + hash(i, 3) * 30, 0, 2 + hash(i, 4) * 3); k.stroke(); } }), 12, 10, 0, 3.395, 2, { rx: Math.PI / 2 });
  const win = cityWindow(g, 1.9, 2.0, -2.97, 1.4, 1.3); box(g, '#f2ead8', 1.7, 0.06, 0.22, 1.9, 1.3, -2.9);   // sliding window + sill
  const curt = [-1, 1].map(d => { const c = box(g, '#d8463a', 0.3, 1.6, 0.05, 1.9 + d * 0.95, 1.2, -2.92); return c; });
  bed(g, -2.9, -1.4, { ry: Math.PI / 2, blanket: '#2f5aa8', w: 1.3 });
  // grey brick-ball "space station" (generic, no branding) on the bed + its box
  const ball = new THREE.Group(); sph(ball, '#9aa0a8', 0.32, 0, 0, 0, { seg: 24 }); const dish = new THREE.Mesh(new THREE.CircleGeometry(0.09, 16), mat('#6a7078')); dish.position.set(0.14, 0.14, 0.25); dish.lookAt(0.6, 0.5, 1); ball.add(dish);
  for (let i = 0; i < 26; i++) { const a = hash(i, 8) * Math.PI * 2, b = (hash(i, 9) - 0.5) * 2.6; box(ball, i % 3 ? '#8a9098' : '#b8bec6', 0.07, 0.04, 0.05, Math.cos(a) * Math.cos(b) * 0.31, Math.sin(b) * 0.31, Math.sin(a) * Math.cos(b) * 0.31, a); }
  ball.position.set(-2.6, 0.95, -1.1); g.add(ball);
  const bx = new THREE.Group(); box(bx, '#2a2a34', 0.7, 0.5, 0.18, 0, 0, 0); plane(bx, tex(256, 180, (k, W, H) => { rect(k, '#1a1a24', 0, 0, W, H); k.fillStyle = '#9aa0a8'; k.beginPath(); k.arc(W * 0.4, H * 0.5, 60, 0, 7); k.fill(); k.fillStyle = '#f2efe6'; k.font = '28px Lilita'; k.fillText('4000+', W * 0.68, H * 0.86); }), 0.66, 0.46, 0, 0.25, 0.095); bx.position.set(-3.5, 0.72, -0.6); bx.rotation.y = 0.5; g.add(bx);
  // scattered bricks (for the drop) — hidden until refs.bricks.visible
  const bricks = new THREE.Group(); const BC = ['#9aa0a8', '#8a9098', '#b8bec6', '#6a7078', '#d8463a']; for (let i = 0; i < 90; i++) { const r = 0.2 + hash(i, 11) * 2.2, a = hash(i, 12) * Math.PI * 2; const m = box(bricks, BC[i % 5], 0.08, 0.04, 0.06, Math.cos(a) * r, 0, Math.sin(a) * r * 0.7, hash(i, 13) * 3); } bricks.position.set(-0.8, 0, 0.6); bricks.visible = false; g.add(bricks);
  desk(g, 0.2, -2.55, { w: 1.8, c: '#e8e2d4', legs: '#8a8a92' }); laptop(g, 0.0, 0.8, -2.5, { ry: 0.15 }); chair(g, 0.1, -1.8, { ry: Math.PI + 0.3, c: '#3a3a44', seat: '#d8463a' });
  cyl(g, '#f2efe6', 0.05, 0.04, 0.1, 0.6, 0.8, -2.4, 10); books(g, -0.45, 0.8, -2.65, 6, { seed: 3 }); box(g, '#f2c14e', 0.2, 0.01, 0.28, 0.75, 0.8, -2.3, 0.3);
  // the suit folded on a chair (red/blue blocks, generic) + the web-shooter cartridges
  const sc = chair(g, 1.5, -1.0, { ry: -0.6, c: '#8a8a92' }); box(g, '#d22a36', 0.36, 0.06, 0.34, 1.5, 0.5, -1.0, -0.6); box(g, '#2f5aa8', 0.3, 0.05, 0.28, 1.5, 0.56, -1.0, -0.6); box(g, '#d22a36', 0.2, 0.04, 0.2, 1.5, 0.61, -1.0, -0.3);
  // posters: a periodic-table-ish chart, a rocket, a science-fair ribbon (ours)
  poster(g, -1.2, 2.3, -2.97, 0.8, 1.0, (k, w, h) => { rect(k, '#f2efe6', 0, 0, w, h); for (let i = 0; i < 18; i++) for (let j = 0; j < 7; j++) if (!(j < 3 && i > 1 && i < 16)) { k.fillStyle = ['#9ad0e8', '#f2c14e', '#f2a0a0', '#b8e0a0'][(i + j) % 4]; k.fillRect(8 + i * 13, 40 + j * 22, 11, 19); } k.fillStyle = '#2a2a40'; k.font = '26px Lilita'; k.fillText('elements', 60, 30); });
  poster(g, -4.47, 2.2, -0.6, 0.7, 1.0, (k, w, h) => { rect(k, '#1e2a5a', 0, 0, w, h); k.fillStyle = '#f2efe6'; k.beginPath(); k.moveTo(w / 2, 40); k.lineTo(w / 2 + 34, 220); k.lineTo(w / 2 - 34, 220); k.closePath(); k.fill(); k.fillStyle = '#f2c14e'; k.beginPath(); k.moveTo(w / 2 - 30, 220); k.lineTo(w / 2, 300); k.lineTo(w / 2 + 30, 220); k.fill(); }, Math.PI / 2);
  shelf(g, -1.0, 1.6, -2.86, 1.3, { seed: 5 }); for (let i = 0; i < 5; i++) box(g, ['#d8463a', '#3f7fb8', '#f2c14e', '#6aa84a', '#f2efe6'][i], 0.14, 0.1 + hash(i, 4) * 0.2, 0.14, -0.4 + i * 0.16, 1.64, -2.86);
  // lamp, backpack, sneakers, laundry, rug, trash can, posters of the decathlon team (generic)
  const lamp = tableLamp(S, g, 0.75, 0.8, -2.7); rug(g, -0.6, 0.4, 2.4, 1.6, 0.1);
  const bp = box(g, '#3a5a8a', 0.45, 0.55, 0.25, 2.6, 0, -2.4, -0.3); box(g, '#2a4a6a', 0.3, 0.2, 0.06, 2.6, 0.12, -2.26, -0.3); blob(g, 2.6, -2.4, 0.4);
  for (const x of [1.0, 1.25]) { box(g, '#f2efe6', 0.18, 0.08, 0.36, x, 0, 1.6); box(g, '#d8463a', 0.18, 0.1, 0.26, x, 0.08, 1.64); }
  const lb = new THREE.Group(); cyl(lb, '#c8a878', 0.3, 0.25, 0.5, 0, 0, 0, 10); for (let i = 0; i < 3; i++) sph(lb, ['#d8463a', '#f2efe6', '#2f5aa8'][i], 0.14, (i - 1) * 0.1, 0.52, 0); lb.position.set(3.6, 0, -2.0); g.add(lb); blob(g, 3.6, -2.0, 0.4);
  cyl(g, '#5a5a62', 0.15, 0.12, 0.3, -0.5, 0, -2.4, 8); plant(g, 3.4, -2.6, { s: 0.8 });
  const clock = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 20), mat('#f2efe6')); clock.rotation.x = Math.PI / 2; clock.position.set(0.3, 2.9, -2.97); g.add(clock);
  // closet door on the left wall, corkboard with notes + a decathlon ribbon, string lights, trophy, globe, hoodie on the bed, phone charger
  box(g, '#e8e2d4', 0.06, 2.3, 1.1, -4.46, 0, 1.6); sph(g, '#c8a040', 0.04, -4.4, 1.15, 1.2);
  poster(g, -4.47, 1.9, -1.9, 1.1, 0.8, (k, w, h) => { rect(k, '#b8864a', 0, 0, w, h); for (let i = 0; i < 6; i++) { k.fillStyle = ['#f2efe6', '#f2c14e', '#9ad0e8'][i % 3]; k.save(); k.translate(30 + (i % 3) * 70, 40 + Math.floor(i / 3) * 90); k.rotate((hash(i, 3) - 0.5) * 0.4); k.fillRect(0, 0, 54, 54); k.restore(); } k.fillStyle = '#3f7fb8'; k.beginPath(); k.arc(w - 40, h - 50, 22, 0, 7); k.fill(); k.fillStyle = '#d8463a'; k.fillRect(w - 50, h - 30, 8, 34); k.fillRect(w - 38, h - 30, 8, 34); }, Math.PI / 2);
  const sl = []; for (let i = 0; i < 14; i++) { const u = i / 13, x = -3.8 + 7 * u, y = 3.15 - Math.sin(u * Math.PI) * 0.2; const sp = glowSprite(['#ffd070', '#9ad0ff', '#ff9a9a'][i % 3], 0.4, 0.8); sp.position.set(x, y, -2.9); S.add(sp); sl.push(sp); } B.ups.push(t => sl.forEach((sp, i) => sp.material.opacity = 0.6 + 0.2 * Math.sin(t * 2 + i)));
  cyl(g, '#c8a040', 0.06, 0.08, 0.06, -1.6, 1.64, -2.86, 10); cyl(g, '#c8a040', 0.02, 0.02, 0.12, -1.6, 1.7, -2.86, 6); sph(g, '#e8c048', 0.07, -1.6, 1.88, -2.86);
  sph(g, '#3f8ac8', 0.13, -0.15, 1.78, -2.86); box(g, '#2a2a32', 0.02, 0.06, 0.02, -0.15, 1.64, -2.86);
  box(g, '#d8463a', 0.5, 0.06, 0.4, -2.4, 0.62, -1.9, 0.4);
  const dust = motes(S, { n: 110, box: [8, 3, 5], center: [0, 1.6, -0.5], color: '#e8e0ff', size: 0.03, seed: 31, opacity: 0.6, rise: 0.05 }); B.ups.push(t => dust.userData.update(t));
  lightShaft(S, 1.9, 2.8, -2.4, { w: 1.3, h: 3.2, color: '#9ab8ff', opacity: 0.12, rz: 0.3 });
  return { ...up(B), refs: { bricks, ball, box: bx, window: win, lamp } };
}

// ---------- 2. void: flat graphic stage for chapter / film / diagram cards ----------
export function voidStage() {
  const B = base({ sky: ['#f2e6cc', '#f2e6cc'], fog: '#f2e6cc', near: 30, far: 120, hemi: ['#fff4e0', '#d8c0a0', 1.25], key: ['#fff0d8', 0.9, [-4, 8, 6]], shadowBox: 8 });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  // flat backdrop (paper grain, soft spot behind the subject, halftone corner) + matching floor with a soft cove gradient at the seam
  const paper = tex(1024, 512, (k, W, H) => { rect(k, '#f2e6cc', 0, 0, W, H); const sp = k.createRadialGradient(W / 2, H * 0.62, 20, W / 2, H * 0.62, W * 0.45); sp.addColorStop(0, '#fff6e2'); sp.addColorStop(1, 'rgba(242,230,204,0)'); k.fillStyle = sp; k.fillRect(0, 0, W, H);
    for (let i = 0; i < 5000; i++) { k.fillStyle = `rgba(${hash(i, 1) > 0.5 ? '120,90,60' : '255,255,255'},${0.04 + hash(i, 2) * 0.05})`; k.fillRect(hash(i, 3) * W, hash(i, 4) * H, 2, 2); }
    for (let i = 0; i < 30; i++) for (let j = 0; j < 16; j++) { const r = Math.max(0, 6.5 - (i + j) * 0.38); if (r > 0) { k.fillStyle = 'rgba(216,70,58,.22)'; k.beginPath(); k.arc(W - 16 - i * 18, 16 + j * 18, r, 0, 7); k.fill(); k.beginPath(); k.arc(16 + i * 18, H - 16 - j * 18, r * 0.8, 0, 7); k.fillStyle = 'rgba(63,127,184,.18)'; k.fill(); } } });
  plane(g, paper, 24, 12, 0, 6, -5); ground(g, '#ecdcbc', 40, 30, 0);
  plane(g, tex(16, 256, (k, W, H) => { const gr = k.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(242,230,204,0)'); gr.addColorStop(1, 'rgba(232,218,188,1)'); k.fillStyle = gr; k.fillRect(0, 0, W, H); }), 24, 1.6, 0, 0.8, -4.98, { basic: true });
  plane(g, tex(512, 512, (k, W, H) => { const gr = k.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W / 2); gr.addColorStop(0, 'rgba(255,248,226,.85)'); gr.addColorStop(1, 'rgba(255,248,226,0)'); k.fillStyle = gr; k.fillRect(0, 0, W, H); }), 9, 6, 0, 0.01, -1.5, { rx: -Math.PI / 2, basic: true });
  // floating paper props (stars, confetti strips) — gentle bob
  const fl = []; for (let i = 0; i < 10; i++) { const m = box(g, ['#d8463a', '#f2c14e', '#3f7fb8'][i % 3], 0.22, 0.02, 0.1, (i % 2 ? 1 : -1) * (2.6 + hash(i, 6) * 2.5), 0.6 + hash(i, 7) * 2.6, -2.5 - hash(i, 8) * 2, hash(i, 9) * 3); m.rotation.x = 1.2; fl.push(m); }
  B.ups.push(t => fl.forEach((m, i) => { m.position.y += Math.sin(t * 0.8 + i) * 0.0015; m.rotation.z = Math.sin(t * 0.6 + i) * 0.3; }));
  const runes = plane(g, tex(1024, 1024, (k, W, H) => { k.translate(W / 2, H / 2); k.strokeStyle = 'rgba(216,150,40,.55)'; for (const [r, lw] of [[480, 10], [430, 4], [300, 6], [250, 3]]) { k.lineWidth = lw; k.beginPath(); k.arc(0, 0, r, 0, 7); k.stroke(); }
    k.fillStyle = 'rgba(216,150,40,.6)'; k.font = '44px Lilita'; k.textAlign = 'center'; const G = '△◇○✦⊕⋈☉⌘'; for (let i = 0; i < 24; i++) { k.save(); k.rotate(i / 24 * Math.PI * 2); k.fillText(G[i % G.length], 0, -445); k.restore(); }
    k.lineWidth = 3; k.beginPath(); for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI * 2 * 2; k.lineTo(Math.cos(a) * 300, Math.sin(a) * 300); } k.stroke(); }), 5.2, 5.2, 0, 0.012, -1.5, { rx: -Math.PI / 2, basic: true });
  B.ups.push(t => { runes.rotation.z = t * 0.08; });
  return { ...up(B), refs: { floaters: fl, runes } };
}

// ---------- 3. Europe street: a generic canal-side old town at golden hour (no real landmark) ----------
export function europeStreet() {
  const B = base({ sky: ['#6a8ac8', '#ffc890'], fog: '#f2c8a0', near: 22, far: 140, hemi: ['#ffe8c8', '#7a5a4a', 1.1], key: ['#ffc888', 1.5, [-12, 9, 6]], shadowBox: 14 });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  ground(g, '#c8a888', 60, 16, 0).position.z = 4; const cob = tex(512, 512, (k, W, H) => { rect(k, '#c8a888', 0, 0, W, H); for (let j = 0; j < 22; j++) for (let i = 0; i < 22; i++) { k.fillStyle = ['#b8987a', '#d0b294', '#c4a282'][(i * 7 + j * 3) % 3]; k.beginPath(); k.roundRect(i * 24 + (j % 2) * 12 + 2, j * 24 + 2, 20, 20, 6); k.fill(); } });
  cob.wrapS = cob.wrapT = THREE.RepeatWrapping; cob.repeat.set(6, 3); plane(g, cob, 30, 9, 0, 0.004, 0.5, { rx: -Math.PI / 2 });
  // canal along the back with a stone edge, water + reflections
  box(g, '#a88a6a', 40, 0.3, 0.4, 0, -0.1, -4.2); const wtr = water(g, { c: '#3a7a8a', w: 60, d: 10, y: -0.25, seg: 40 }); wtr.position.z = -9.2; B.ups.push(t => waves(wtr, t, 0.03));
  // tall narrow pastel houses across the canal and along the street
  const HC = ['#e8a87a', '#f2d08a', '#d8806a', '#a8c8b8', '#e8c0a8', '#c8a0b8', '#f2e2b8'];
  for (let i = 0; i < 12; i++) { const x = -22 + i * 3.8, h = 5 + hash(i, 3) * 3.5; house(g, x, -15, { w: 3.4, h, d: 3, c: HC[i % 7], roof: '#a84a32', win: '#ffe2a0', lit: 0.4 }); }
  for (let i = 0; i < 5; i++) { const z = -2 + i * 3.4; house(g, -11.5, z, { w: 3.2, h: 5.5 + hash(i, 5) * 2, d: 3, c: HC[(i + 3) % 7], roof: '#9a4030', win: '#ffe2a0', lit: 0.3, ry: Math.PI / 2 }); house(g, 11.5, z, { w: 3.2, h: 6 + hash(i, 6) * 2, d: 3, c: HC[(i + 5) % 7], roof: '#a84a32', win: '#ffe2a0', lit: 0.3, ry: -Math.PI / 2 }); }
  // generic arched footbridge
  const br = new THREE.Group(); const arch = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.35, 8, 24, Math.PI), mat('#d8c0a0')); br.add(arch); box(br, '#d8c0a0', 6, 0.2, 1.6, 0, 2.4, 0).scale.set(1, 1, 1); for (const x of [-2.8, 2.8]) box(br, '#c8b090', 0.12, 0.5, 1.6, x, 2.6, 0);
  br.position.set(7, -0.3, -9.2); br.rotation.x = 0; g.add(br);
  // generic boat on the canal (refs.boat)
  const boat = new THREE.Group(); rbox(boat, '#1e1e26', 3.6, 0.36, 0.8, 0, 0, 0, 0, 0.14); for (const d of [-1, 1]) { const tip = cone(boat, '#1e1e26', 0.28, 0.7, d * 1.95, 0.12, 0, 8); tip.rotation.z = -d * 1.25; }
  box(boat, '#c84a3a', 2.8, 0.06, 0.7, 0, 0.33, 0); rbox(boat, '#e8d8b8', 0.8, 0.22, 0.6, -0.4, 0.36, 0, 0, 0.06); cyl(boat, '#c8a040', 0.015, 0.015, 1.6, 1.3, 0.36, 0, 6);
  boat.position.set(-4, -0.25, -8.4); g.add(boat); B.ups.push(t => { boat.position.y = -0.25 + Math.sin(t * 1.3) * 0.04; boat.rotation.z = Math.sin(t * 1.1) * 0.03; });
  // café: tables with umbrellas + chairs, menu sign, flower boxes, lamp posts, string lights, bunting, bike
  for (const [x, z] of [[-3.2, 1.2], [-0.8, 1.6], [1.8, 1.1]]) { cyl(g, '#2a2a32', 0.04, 0.05, 0.74, x, 0, z, 8); cyl(g, '#f2efe6', 0.4, 0.4, 0.04, x, 0.74, z, 16); cyl(g, '#d8c8a8', 0.02, 0.02, 2.1, x, 0, z, 6); const um = cone(g, x < 0 ? '#c8463a' : '#3f7fb8', 1.1, 0.45, x, 2.0, z, 12); um.material = mat(x < 0 ? '#c8463a' : '#3f7fb8'); for (const a of [0.6, 2.6, 4.4]) chair(g, x + Math.cos(a) * 0.65, z + Math.sin(a) * 0.65, { ry: -a + Math.PI / 2, c: '#2a2a32', seat: '#e8d8b8' }); cyl(g, '#f2efe6', 0.04, 0.03, 0.08, x + 0.1, 0.78, z, 8); blob(g, x, z, 1.0); }
  sign(g, -5.2, 0.0, 2.6, 'café', { w: 0.7, h: 1.0, bg: '#2a3a2a' });
  for (let i = 0; i < 6; i++) { const x = -8 + i * 3.2; cyl(g, '#2a2a32', 0.05, 0.07, 3.0, x, 0, -3.6, 8); const lp = sph(g, '#fff0c0', 0.14, x, 3.1, -3.6, { material: mat('#fff0c0', { basic: true }) }); const s = glowSprite('#ffc870', 1.2, 0.5); s.position.set(x, 3.1, -3.6); S.add(s); }
  bunting(g, -8, 6, 3.3, -3.6, ['#d8463a', '#f2c14e', '#3f7fb8', '#f2efe6'], 0.3);
  for (const z of [-1, 2.4, 5.8]) { box(g, '#7a4a2a', 0.25, 0.2, 1.0, -9.9, 1.6, z); for (let i = 0; i < 5; i++) sph(g, ['#e8463a', '#f2c14e', '#f2a0c0'][i % 3], 0.07, -9.85, 1.84, z - 0.4 + i * 0.2); }
  const bike = new THREE.Group(); for (const x of [-0.45, 0.45]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 6, 20), mat('#2a2a32')); w.position.set(x, 0.32, 0); bike.add(w); } box(bike, '#3f8a7a', 0.9, 0.04, 0.04, 0, 0.55, 0); box(bike, '#3f8a7a', 0.04, 0.4, 0.04, 0.3, 0.32, 0); bike.position.set(4.4, 0, 2.8); bike.rotation.y = 0.3; g.add(bike);
  for (let i = 0; i < 3; i++) pigeon(S, B, 3.0 + i * 0.4, 0, 0.4 - i * 0.2, i, i);
  // drones (hidden; FFH illusion beats) + green illusion smoke
  const drones = new THREE.Group(); for (let i = 0; i < 18; i++) { const d = new THREE.Group(); box(d, '#3a3a44', 0.3, 0.06, 0.3, 0, 0, 0); for (const [a, b] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) cyl(d, '#5a5a62', 0.08, 0.08, 0.01, a, 0.06, b, 8); const e = sph(d, '#8af0c0', 0.04, 0, -0.03, 0.15, { material: mat('#8af0c0', { basic: true }) }); d.position.set(-8 + hash(i, 2) * 16, 4 + hash(i, 3) * 4, -6 - hash(i, 4) * 6); drones.add(d); } drones.visible = false; S.add(drones);
  B.ups.push(t => drones.children.forEach((d, i) => { d.position.y += Math.sin(t * 2 + i) * 0.003; }));
  const smoke = smokeColumn(S, 0, 0.2, -1.5, { n: 14, color: '#6ad49a', size: 0.9, rise: 0.8, opacity: 0.0, wind: 0.05, seed: 77 }); B.ups.push(t => smoke.update(t));
  const dust = motes(S, { n: 120, box: [16, 5, 8], center: [0, 2.5, -1], color: '#ffe0a0', size: 0.05, seed: 13, opacity: 0.6 }); B.ups.push(t => dust.userData.update(t));
  return { ...up(B), refs: { boat, drones, smoke } };
}

// ---------- 4. lolaHome: Ned's grandmother's warm living room ----------
export function lolaHome() {
  const B = base({ sky: ['#f2d8b0', '#f2d8b0'], fog: '#5a4030', near: 14, far: 40, hemi: ['#ffe8c8', '#6a4a30', 1.0], key: ['#ffe0b0', 1.1, [5, 6, 4]], shadowBox: 6 });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  room(g, { floor: '#b8865a', floor2: '#ac7a50', wall: '#e8d2a8', wall2: '#dcc498', ceil: '#f2e6cc', ceilY: 3.6 });
  // wainscot + wallpaper pattern on the back wall
  plane(g, tex(1024, 256, (k, W, H) => { rect(k, '#e8d2a8', 0, 0, W, H); k.fillStyle = 'rgba(180,120,80,.18)'; for (let i = 0; i < 40; i++) for (let j = 0; j < 10; j++) { k.beginPath(); k.arc(i * 26 + (j % 2) * 13, j * 26 + 13, 5, 0, 7); k.fill(); } }), 12, 2.2, 0, 2.5, -2.985);
  box(g, '#a86a42', 12, 1.0, 0.03, 0, 0, -2.985, 0, { cast: false }); box(g, '#8a5232', 12, 0.06, 0.05, 0, 1.0, -2.98);
  // sofa (3 seats) with throw + cushions, armchair, coffee table with tea set, side table + lamp
  const sofa = new THREE.Group(); rbox(sofa, '#8a3a3a', 2.6, 0.42, 0.95, 0, 0, 0, 0, 0.08); rbox(sofa, '#8a3a3a', 2.6, 0.6, 0.25, 0, 0.42, -0.36, 0, 0.08); for (const x of [-1.35, 1.35]) rbox(sofa, '#7a3030', 0.25, 0.62, 0.95, x, 0, 0, 0, 0.08); for (let i = 0; i < 3; i++) rbox(sofa, '#9a4444', 0.8, 0.16, 0.7, -0.84 + i * 0.84, 0.42, 0.06, 0, 0.06);
  for (const [x, c] of [[-0.9, '#f2c14e'], [0.95, '#3f8a7a']]) { const cu = rbox(sofa, c, 0.42, 0.38, 0.14, x, 0.55, -0.18, 0, 0.06); cu.rotation.z = x < 0 ? 0.15 : -0.12; }
  box(sofa, '#f2e6cc', 0.7, 0.02, 0.9, 0.9, 1.02, -0.36).rotation.z = 0.0; sofa.position.set(-0.8, 0, -2.2); g.add(sofa); blob(g, -0.8, -2.2, 1.7, 0.8);
  const arm = new THREE.Group(); rbox(arm, '#3f6a8a', 1.0, 0.42, 0.9, 0, 0, 0, 0, 0.08); rbox(arm, '#3f6a8a', 1.0, 0.7, 0.22, 0, 0.42, -0.34, 0, 0.08); for (const x of [-0.45, 0.45]) rbox(arm, '#34586f', 0.18, 0.62, 0.9, x, 0, 0, 0, 0.06); arm.position.set(2.6, 0, -1.6); arm.rotation.y = -0.6; g.add(arm); blob(g, 2.6, -1.6, 0.8);
  const ct = new THREE.Group(); rbox(ct, '#8a5a34', 1.4, 0.06, 0.7, 0, 0.4, 0, 0, 0.02); for (const sx of [-0.62, 0.62]) for (const sz of [-0.28, 0.28]) cyl(ct, '#6a4428', 0.03, 0.025, 0.4, sx, 0, sz, 6);
  cyl(ct, '#f2efe6', 0.1, 0.08, 0.16, -0.2, 0.46, 0, 12); const sp = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 12, Math.PI), mat('#f2efe6')); sp.position.set(-0.08, 0.56, 0); ct.add(sp); for (const x of [0.15, 0.4]) { cyl(ct, '#f2efe6', 0.045, 0.035, 0.07, x, 0.46, 0.1, 10); cyl(ct, '#f2efe6', 0.08, 0.08, 0.01, x, 0.46, 0.1, 12); }
  box(ct, '#e2a63a', 0.3, 0.04, 0.22, 0.4, 0.46, -0.15, 0.2); ct.position.set(-0.6, 0, -0.6); g.add(ct); blob(g, -0.6, -0.6, 0.9, 0.5);
  box(g, '#8a5a34', 0.5, 0.6, 0.5, -2.6, 0, -2.4); const lamp = tableLamp(S, g, -2.6, 0.6, -2.4);
  // cabinet with plates, family photo frames, wall clock, embroidered "home" hoop, curtains + window, plants, rug, slippers, rice cooker on a side counter
  const cab = new THREE.Group(); box(cab, '#7a4a2a', 1.4, 1.9, 0.45, 0, 0, 0); box(cab, '#a8c8d0', 1.2, 0.9, 0.02, 0, 0.95, 0.23, 0, { opacity: 0.4 }); for (let i = 0; i < 4; i++) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.015, 16), mat(['#f2efe6', '#8ac0d8', '#f2efe6', '#e8b8a0'][i])); pl.rotation.x = Math.PI / 2 - 0.2; pl.position.set(-0.45 + i * 0.3, 1.45, 0.05); cab.add(pl); } box(cab, '#5a3420', 1.3, 0.04, 0.4, 0, 1.2, 0);
  cab.position.set(3.4, 0, -2.7); g.add(cab); blob(g, 3.4, -2.7, 0.9, 0.4);
  frames(g, -0.8, 2.3, -2.97, 4, { seed: 4 }); frames(g, -4.47, 2.1, -0.6, 2, { ry: Math.PI / 2, seed: 7 });
  plane(g, tex(256, 256, (k, W, H) => { k.fillStyle = '#c8a070'; k.beginPath(); k.arc(W / 2, H / 2, 120, 0, 7); k.fill(); k.fillStyle = '#f6efe0'; k.beginPath(); k.arc(W / 2, H / 2, 106, 0, 7); k.fill(); k.fillStyle = '#c8463a'; k.font = '64px Lilita'; k.textAlign = 'center'; k.fillText('home', W / 2, H / 2 + 20); for (let i = 0; i < 8; i++) { k.fillStyle = ['#3f8a7a', '#f2c14e'][i % 2]; k.beginPath(); k.arc(W / 2 + Math.cos(i / 8 * 6.28) * 80, H / 2 + Math.sin(i / 8 * 6.28) * 80, 9, 0, 7); k.fill(); } }), 0.5, 0.5, 1.6, 2.5, -2.97);
  const clk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 24), mat('#8a5a34')); clk.rotation.x = Math.PI / 2; clk.position.set(0.9, 2.9, -2.97); g.add(clk); const cf = new THREE.Mesh(new THREE.CircleGeometry(0.18, 24), mat('#f6efe0')); cf.position.set(0.9, 2.9, -2.94); g.add(cf);
  cityWindow(g, -4.47, 1.9, 1.2, 1.3, 1.2, { ry: Math.PI / 2, day: true }); for (const d of [-1, 1]) box(g, '#c8a040', 0.06, 1.8, 0.4, -4.42, 1.05, 1.2 + d * 0.85);
  lightShaft(S, -3.6, 2.6, 1.2, { w: 1.6, h: 3.2, color: '#ffe8b0', opacity: 0.14, ry: Math.PI / 2, rz: -0.5 });
  rug(g, -0.4, -0.5, 3.2, 2.0, 0.0); plant(g, -3.8, -2.5, { s: 1.3 }); plant(g, 4.0, -1.0, { s: 1.0, pot: '#3f6a8a' });
  for (const x of [0.6, 0.85]) rbox(g, '#e8a0b0', 0.2, 0.08, 0.34, x, 0, 0.9, 0.2, 0.03);
  const side = new THREE.Group(); box(side, '#e8e2d4', 0.9, 0.85, 0.5, 0, 0, 0); rbox(side, '#f2efe6', 0.34, 0.26, 0.3, -0.15, 0.85, 0, 0, 0.08); cyl(side, '#3a3a44', 0.05, 0.05, 0.04, -0.15, 1.11, 0, 10); side.position.set(3.9, 0, 0.6); side.rotation.y = -Math.PI / 2; g.add(side);
  const dust = motes(S, { n: 110, box: [8, 3, 5], center: [0, 1.6, -0.5], color: '#fff0c8', size: 0.035, seed: 41, opacity: 0.7, rise: 0.04 }); B.ups.push(t => dust.userData.update(t));
  // sling-ring portal slot (same look as the pilot portal; the player can move refs.portalAt)
  return { ...up(B), refs: { lamp, portalAt: new THREE.Vector3(0.2, 1.4, -0.9) } };
}

// ---------- 5. coffeeShop: small shop where MJ works (generic, no brand) ----------
export function coffeeShop() {
  const B = base({ sky: ['#c8d8e8', '#f2e2c8'], fog: '#4a3a30', near: 14, far: 40, hemi: ['#ffe8c8', '#6a4a30', 1.0], key: ['#ffe8c8', 1.0, [-5, 6, 5]], shadowBox: 7 });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  room(g, { tiles: true, floor: '#e8e2d4', floor2: '#3a3a44', wall: '#3f6a5a', wall2: '#d8c8a8', ceil: '#2a2a32', ceilY: 3.6, right: false });
  // subway-tile band + chalk menu board + shelves with mugs and bags
  plane(g, tex(1024, 256, (k, W, H) => { rect(k, '#f2efe6', 0, 0, W, H); k.strokeStyle = 'rgba(160,150,140,.6)'; k.lineWidth = 3; for (let j = 0; j < 8; j++) for (let i = 0; i < 34; i++) k.strokeRect(i * 32 + (j % 2) * 16, j * 32, 32, 32); }), 12, 1.2, 0, 1.6, -2.985);
  plane(g, tex(512, 300, (k, W, H) => { rect(k, '#2a2e2a', 0, 0, W, H); k.strokeStyle = '#c8a070'; k.lineWidth = 14; k.strokeRect(0, 0, W, H); k.fillStyle = '#f2efe6'; k.font = '44px Lilita'; k.fillText('menu', 30, 64); k.font = '30px Lilita'; ['coffee ........ 2', 'tea ............. 2', 'donuts ........ 1', 'hot cocoa .... 3', 'bagel ........... 2'].forEach((s, i) => { k.fillStyle = i % 2 ? '#f2c14e' : '#f2efe6'; k.fillText(s, 40, 120 + i * 38); }); k.fillStyle = '#e8a0b0'; k.beginPath(); k.arc(430, 230, 40, 0, 7); k.fill(); k.fillStyle = '#2a2e2a'; k.beginPath(); k.arc(430, 230, 14, 0, 7); k.fill(); }), 2.0, 1.2, -1.2, 2.8, -2.97);
  shelf(g, 1.6, 2.4, -2.86, 1.6, { seed: 9, n: 0 }); for (let i = 0; i < 6; i++) { cyl(g, ['#f2efe6', '#d8463a', '#3f6a5a', '#f2c14e'][i % 4], 0.07, 0.06, 0.13, 1.0 + i * 0.24, 2.44, -2.86, 10); } for (let i = 0; i < 4; i++) box(g, '#b8864a', 0.2, 0.3, 0.12, 1.1 + i * 0.35, 1.95, -2.86);
  // counter with register, pastry case of donuts, espresso machine, cups; tip jar; generic pennant slot (refs.pennant)
  const ctr = new THREE.Group(); box(ctr, '#8a5a34', 4.0, 1.0, 0.7, 0, 0, 0); box(ctr, '#2a2a32', 4.1, 0.06, 0.8, 0, 1.0, 0); for (let i = 0; i < 8; i++) box(ctr, '#7a4a2a', 0.04, 0.9, 0.02, -1.9 + i * 0.54, 0.05, 0.36);
  const cs = box(ctr, '#c8e0ea', 1.2, 0.5, 0.6, -1.2, 1.06, 0, 0, { opacity: 0.35 }); for (let i = 0; i < 8; i++) { const dn = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.035, 8, 16), mat(['#e8a0b0', '#8a5a3a', '#f2c14e', '#f2efe6'][i % 4])); dn.rotation.x = Math.PI / 2; dn.position.set(-1.65 + (i % 4) * 0.28, 1.14 + Math.floor(i / 4) * 0.2, -0.05); ctr.add(dn); }
  box(ctr, '#3a3a44', 0.4, 0.3, 0.3, 0.6, 1.06, 0); box(ctr, '#9ad0e8', 0.3, 0.12, 0.01, 0.6, 1.2, 0.16, 0, { emissive: '#9ad0e8', ei: 0.6 });
  box(ctr, '#b8bcc4', 0.6, 0.55, 0.4, 1.4, 1.06, -0.05); for (const x of [1.25, 1.55]) cyl(ctr, '#2a2a32', 0.03, 0.03, 0.12, x, 1.3, 0.12, 6); cyl(ctr, '#c8e0ea', 0.09, 0.08, 0.18, -0.1, 1.06, 0.1, 10, { opacity: 0.6 });
  const pennant = new THREE.Group(); const pt = tex(256, 96, (k, W, H) => { k.fillStyle = '#8a1a2a'; k.beginPath(); k.moveTo(0, 0); k.lineTo(W, H / 2); k.lineTo(0, H); k.closePath(); k.fill(); k.fillStyle = '#f2efe6'; k.font = '40px Lilita'; k.fillText('mit', 30, 62); }); plane(pennant, pt, 0.6, 0.22, 0, 0, 0.001); pennant.position.set(0.6, 1.5, 0.17); pennant.visible = false; ctr.add(pennant);
  ctr.position.set(-0.5, 0, -1.7); g.add(ctr); blob(g, -0.5, -1.7, 2.2, 0.5);
  // pendant lights, café tables with chairs (one table has 3 chairs: the empty third chair), window to the street, door + bell, plants, menu stand
  const lights = []; for (const x of [-1.8, -0.3, 1.2]) { box(g, '#1e1e24', 0.01, 1.0, 0.01, x, 2.6, -1.6, 0, { cast: false }); const sh = cone(g, '#f2c14e', 0.2, 0.22, x, 2.4, -1.6, 14); sh.rotation.x = Math.PI; sh.position.y = 2.55; const L = new THREE.PointLight('#ffcf8a', 2.2, 5, 1.6); L.position.set(x, 2.35, -1.6); S.add(L); const s = glowSprite('#ffcf8a', 0.8, 0.6); s.position.set(x, 2.4, -1.6); S.add(s); lights.push(L); }
  for (const [x, z, n] of [[2.6, 0.4, 3], [-2.8, 0.9, 2]]) { cyl(g, '#2a2a32', 0.04, 0.2, 0.74, x, 0, z, 10); cyl(g, '#f2efe6', 0.45, 0.45, 0.04, x, 0.74, z, 18); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + 0.4; chair(g, x + Math.cos(a) * 0.7, z + Math.sin(a) * 0.7, { ry: -a - Math.PI / 2, c: '#2a2a32', seat: '#c8643a' }); } cyl(g, '#f2efe6', 0.045, 0.035, 0.09, x + 0.12, 0.78, z, 10); blob(g, x, z, 1.0); }
  const win = cityWindow(g, -4.47, 1.7, 0.4, 2.4, 1.8, { ry: Math.PI / 2, day: true, frame: '#2a2a32' }); plane(g, tex(256, 64, (k, W, H) => { k.fillStyle = '#f2efe6'; k.font = '40px Lilita'; k.fillText('open', 70, 46); }), 0.6, 0.15, -4.44, 2.4, 0.4, { ry: Math.PI / 2, basic: true });
  lightShaft(S, -3.6, 2.4, 0.4, { w: 2.2, h: 3, color: '#fff0c8', opacity: 0.12, ry: Math.PI / 2, rz: -0.5 });
  box(g, '#5a3a22', 1.0, 2.4, 0.06, 3.4, 0, -2.97); box(g, '#9ad0e8', 0.6, 1.0, 0.02, 3.4, 1.2, -2.93, 0, { opacity: 0.5 }); sph(g, '#e8b84a', 0.06, 3.4, 2.5, -2.88);
  plant(g, 4.0, -2.4, { s: 1.4 }); plant(g, -4.0, -2.5, { s: 1.0, pot: '#3a3a44' }); sign(g, 1.0, 0.0, 1.6, 'today: glazed', { w: 0.8, h: 0.5, bg: '#2a2e2a' });
  const steam = smokeColumn(S, 0.9, 1.65, -1.7, { n: 6, size: 0.1, rise: 0.25, opacity: 0.25, color: '#ffffff', wind: 0.04, seed: 5 }); B.ups.push(t => steam.update(t));
  return { ...up(B), refs: { pennant, window: win, lights } };
}

// ---------- 6. statue: a big generic green statue under scaffolding at night, multiverse cracks in the sky ----------
export function statue() {
  const B = base({ sky: ['#0a0e28', '#2a2a5a'], fog: '#141a3a', near: 30, far: 200, hemi: ['#6a7ad0', '#2a2a3a', 0.9], key: ['#9ab4ff', 0.9, [8, 14, 6]], shadowBox: 14 });
  const S = B.scene, g = new THREE.Group(); S.add(g); stars(S, 260, 9);
  const W = water(g, { c: '#1a2a4a', w: 300, d: 300, y: -3.0, seg: 50 }); B.ups.push(t => waves(W, t, 0.06));
  // stone pedestal + green figure (simple robed silhouette: tapered body, head, raised arm with a flame-shaped light; no crown, no tablet)
  const st = new THREE.Group(); const G = '#5aa890', G2 = '#4a9480';
  box(st, '#8a8478', 7, 3, 7, 0, -3, 0); box(st, '#9a9488', 5.4, 0.6, 5.4, 0, 0, 0);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.9, 9, 14), mat(G)); body.position.y = 5.1; body.castShadow = true; body.receiveShadow = true; st.add(body);
  for (let i = 0; i < 10; i++) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 8.6, 6), mat(G2)); const a = i / 10 * Math.PI * 2; f.position.set(Math.cos(a) * 1.55, 5, Math.sin(a) * 1.55); f.rotation.z = Math.cos(a) * 0.08; f.rotation.x = -Math.sin(a) * 0.08; st.add(f); }
  sph(st, G, 0.9, 0, 10.4, 0, { seg: 18 }); const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 4.2, 10), mat(G)); arm.position.set(1.1, 11.4, 0); arm.rotation.z = -0.18; st.add(arm);
  cyl(st, '#c8a040', 0.4, 0.25, 0.6, 1.5, 13.4, 0, 10); const fl = cone(st, '#ffd27a', 0.38, 0.9, 1.5, 14.0, 0, 10, { emissive: '#ffb84a', ei: 1.2 }); const fg = glowSprite('#ffb84a', 3.6, 0.8); fg.position.set(1.5, 14.4, 0); st.add(fg);
  st.position.set(0, 0, -6); g.add(st);
  // scaffolding (pipes + planks + ladders + safety netting) wrapped around the statue, plus foreground walkways where the cast stands
  const P = '#c8c4bc', PL = '#a8784a'; const sc = new THREE.Group();
  for (let lv = 0; lv < 5; lv++) { const y = lv * 3; for (const [x, z] of [[-3, -3], [3, -3], [-3, 3], [3, 3], [0, 3], [-3, 0], [3, 0]]) cyl(sc, P, 0.06, 0.06, 3, x, y, z, 6);
    for (const [x0, z0, x1, z1] of [[-3, 3, 3, 3], [-3, -3, -3, 3], [3, -3, 3, 3]]) { const L = Math.hypot(x1 - x0, z1 - z0); const r = box(sc, P, x0 === x1 ? 0.08 : L, 0.08, z0 === z1 ? 0.08 : L, (x0 + x1) / 2, y + 2.9, (z0 + z1) / 2); }
    box(sc, PL, 6.4, 0.08, 0.9, 0, y + 2.98, 3.2); box(sc, PL, 0.9, 0.08, 6.4, -3.2, y + 2.98, 0); box(sc, PL, 0.9, 0.08, 6.4, 3.2, y + 2.98, 0);
    const d = box(sc, P, 0.05, 0.05, 4.2, 1.5, y + 1.5, 3.05); d.rotation.x = 0.78; }
  for (let i = 0; i < 6; i++) box(sc, '#d8463a', 0.04, 0.04, 0.04, -2.4 + i, 2.95, 3.6);
  const net = tex(256, 256, (k, W, H) => { k.strokeStyle = 'rgba(150,200,240,.16)'; k.lineWidth = 2; for (let i = 0; i < W; i += 16) { k.beginPath(); k.moveTo(i, 0); k.lineTo(i, H); k.stroke(); k.beginPath(); k.moveTo(0, i); k.lineTo(W, i); k.stroke(); } }); plane(sc, net, 6, 5, 0, 10, 3.45, { basic: true });
  sc.position.set(0, 0.6, -6); g.add(sc);
  // foreground deck (where Ned/MJ crouch): planks, crates, a work light, cable reel, toolbox, hard hat
  const deck = new THREE.Group(); for (let i = 0; i < 12; i++) box(deck, i % 2 ? PL : '#9a6a40', 0.5, 0.1, 6, -2.75 + i * 0.5, 0, 0); deck.position.set(0, 0, 1.5); g.add(deck);
  for (const x of [-3, 3]) { cyl(g, P, 0.06, 0.06, 1.1, x, 0.1, -1.4, 6); cyl(g, P, 0.06, 0.06, 1.1, x, 0.1, 4.4, 6); box(g, P, 0.07, 0.07, 5.8, x, 1.1, 1.5); }
  crate(g, -2.0, 0.6, 1.1, 0.3, '#a8763e', 0.1); crate(g, -1.4, 1.2, 0.8, -0.2, '#b8864a', 0.1); cyl(g, '#d8463a', 0.35, 0.35, 0.25, 2.2, 0.1, 0.4, 14); box(g, '#f2c14e', 0.5, 0.25, 0.25, 1.6, 0.1, 2.4, 0.3); sph(g, '#f2c14e', 0.17, 2.5, 0.25, 1.6).scale.set(1, 0.6, 1);
  const wl = new THREE.Group(); cyl(wl, '#3a3a44', 0.03, 0.03, 1.6, 0, 0, 0, 6); box(wl, '#f2c14e', 0.4, 0.3, 0.12, 0, 1.6, 0); const wlL = new THREE.SpotLight('#fff0d0', 30, 20, 0.6, 0.5, 1.4); wlL.position.set(0, 1.75, 0); wlL.target.position.set(0, 6, -6); wl.add(wlL); wl.add(wlL.target); const ws = glowSprite('#fff0d0', 1.0, 0.8); ws.position.set(0, 1.75, 0.08); wl.add(ws); wl.position.set(2.6, 0.1, -0.8); g.add(wl);
  // distant skyline + multiverse cracks across the sky (refs.cracks; glow pulses)
  for (let i = 0; i < 26; i++) { const x = -90 + i * 7 + hash(i, 4) * 3, h = 8 + hash(i, 5) * 26; tower(g, x, -90 - hash(i, 6) * 10, 5, h, 5, { wall: '#2a2a4a', lit: '#ffd27a', seed: i + 40, emissive: 0.7, roof: '#1e1e34' }); }
  const cracks = new THREE.Group(); for (let c = 0; c < 5; c++) { const pts = []; let x = -70 + c * 34 + hash(c, 1) * 10, y = 70 + hash(c, 2) * 25; for (let i = 0; i < 10; i++) { pts.push(new THREE.Vector3(x, y, -130)); x += (hash(c * 9 + i, 3) - 0.5) * 14; y -= 2.5 + hash(c * 9 + i, 4) * 3; } const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.1), 60, 0.22, 5), new THREE.MeshBasicMaterial({ color: '#ffd8ff', fog: false })); cracks.add(tube); const halo = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.1), 60, 1.1, 6), new THREE.MeshBasicMaterial({ color: '#b860ff', transparent: true, opacity: 0.25, fog: false, blending: THREE.AdditiveBlending, depthWrite: false })); cracks.add(halo); }
  S.add(cracks); B.ups.push(t => cracks.children.forEach((m, i) => { if (i % 2) m.material.opacity = 0.18 + 0.12 * Math.sin(t * 3 + i); }));
  const dust = motes(S, { n: 140, box: [14, 8, 8], center: [0, 3, 0], color: '#c8d8ff', size: 0.05, seed: 17, opacity: 0.6 }); B.ups.push(t => dust.userData.update(t));
  return { ...up(B), refs: { cracks, statue: st, workLight: wlL } };
}

// ================= batch 2 =================
function monitorBox(g, x, y, z, { ry = 0, screen = '#9ad0ff', w = 0.5, h = 0.38, beige = false } = {}) { const b = new THREE.Group(); if (beige) { rbox(b, '#d8d0bc', w, h, 0.4, 0, 0, -0.12, 0, 0.03); } else box(b, '#2a2a32', w, h, 0.04, 0, 0, 0); const sc = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.86, h * 0.8), mat(screen, { basic: true })); sc.position.set(0, h / 2, beige ? 0.085 : 0.022); b.add(sc); box(b, '#2a2a32', 0.06, 0.12, 0.06, 0, -0.12, beige ? -0.12 : -0.04); box(b, '#2a2a32', 0.22, 0.02, 0.16, 0, -0.12, beige ? -0.12 : -0.04); b.position.set(x, y + 0.12, z); b.rotation.y = ry; g.add(b); return b; }
function locker(g, x, z, c, { ry = 0, n = 6 } = {}) { for (let i = 0; i < n; i++) { const b = new THREE.Group(); box(b, i % 2 ? c : shade(c), 0.5, 2.0, 0.5, 0, 0, 0); for (let j = 0; j < 3; j++) box(b, '#2a2a32', 0.3, 0.02, 0.01, 0, 1.6 + j * 0.06, 0.255, 0, { cast: false }); box(b, '#c8c8d0', 0.03, 0.12, 0.02, 0.17, 1.0, 0.26); b.position.set(x + Math.cos(ry) * i * 0.52, 0, z - Math.sin(ry) * i * 0.52); b.rotation.y = ry; g.add(b); } }
function lunchTable(g, x, z, { ry = 0, c = '#e8e2d4' } = {}) { const b = new THREE.Group(); box(b, c, 2.2, 0.05, 0.8, 0, 0.74, 0); for (const sx of [-0.9, 0.9]) box(b, '#6a6a72', 0.06, 0.74, 0.6, sx, 0, 0); for (const sz of [-0.62, 0.62]) { box(b, '#3f7fb8', 2.0, 0.05, 0.3, 0, 0.44, sz); box(b, '#6a6a72', 0.05, 0.44, 0.05, -0.8, 0, sz); box(b, '#6a6a72', 0.05, 0.44, 0.05, 0.8, 0, sz); } b.position.set(x, 0, z); b.rotation.y = ry; g.add(b); blob(g, x, z, 1.3, 0.8); return b; }
function tray(g, x, y, z, ry = 0) { const b = new THREE.Group(); box(b, '#d8463a', 0.45, 0.02, 0.32, 0, 0, 0); box(b, '#f2c14e', 0.14, 0.05, 0.1, -0.1, 0.02, 0); sph(b, '#6aa84a', 0.05, 0.1, 0.06, 0.04); cyl(b, '#f2efe6', 0.035, 0.03, 0.1, 0.14, 0.02, -0.08, 8); b.position.set(x, y, z); b.rotation.y = ry; g.add(b); }
function fluoro(S, g, xs, z, y, { c = '#f2f6ff', i = 1.6 } = {}) { for (const x of xs) { box(g, '#e8ecf2', 1.2, 0.04, 0.3, x, y - 0.04, z, 0, { emissive: '#ffffff', ei: 0.9, cast: false }); const L = new THREE.PointLight(c, i, 6, 1.6); L.position.set(x, y - 0.2, z); S.add(L); } }

// ---------- computer lab (school, night of the dance) ----------
export function computerLab() {
  const B = base({ sky: ['#0e1430', '#1e2448'], fog: '#141a30', near: 12, far: 40, hemi: ['#7a8ad0', '#2a2a3a', 0.55], key: ['#8aa0ff', 0.4, [3, 6, 5]], shadowBox: 6 });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  room(g, { tiles: true, floor: '#a8a8b0', floor2: '#9a9aa2', wall: '#c8ccb8', wall2: '#b8bca8', ceil: '#d8d8d0', ceilY: 3.2 });
  for (let r = 0; r < 3; r++) { const z = -2.2 + r * 1.4; box(g, '#d8d0bc', 6.4, 0.05, 0.7, -0.6, 0.74, z); for (const x of [-3.6, 2.4]) box(g, '#6a6a72', 0.05, 0.74, 0.6, x, 0, z); for (let i = 0; i < 5; i++) { const x = -3.2 + i * 1.3; monitorBox(g, x, 0.78, z - 0.1, { beige: true, screen: (r + i) % 3 ? '#2a3a6a' : '#3a8ac8' }); box(g, '#e8e2d4', 0.45, 0.02, 0.15, x, 0.79, z + 0.18); chair(g, x, z + 0.6, { ry: Math.PI, c: '#3a3a44', seat: '#3f6a8a' }); } }
  const ned = monitorBox(g, -0.6, 0.78, -2.3, { beige: true, screen: '#6ad49a' }); const glow = new THREE.PointLight('#8ad0ff', 2.2, 4, 1.8); glow.position.set(-0.6, 1.3, -1.8); S.add(glow);
  poster(g, 2.6, 2.1, -2.97, 1.4, 0.9, (k, w, h) => { rect(k, '#f2efe6', 0, 0, w, h); k.fillStyle = '#2a2a40'; k.font = '34px Lilita'; k.fillText('code club', 20, 50); for (let i = 0; i < 6; i++) { k.fillStyle = ['#3f7fb8', '#6aa84a', '#d8463a'][i % 3]; k.fillRect(20 + i * 6, 70 + i * 16, 120 + hash(i, 2) * 80, 8); } });
  box(g, '#5a3a22', 1.0, 2.3, 0.06, -3.4, 0, -2.97); box(g, '#9ad0e8', 0.35, 0.5, 0.02, -3.4, 1.4, -2.93, 0, { opacity: 0.6 });   // door with window (the teacher's doorway)
  const hall = new THREE.PointLight('#fff0c8', 2.5, 5, 1.6); hall.position.set(-3.4, 1.8, -2.4); S.add(hall);
  const clk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 20), mat('#f2efe6')); clk.rotation.x = Math.PI / 2; clk.position.set(0.6, 2.7, -2.97); g.add(clk);
  cityWindow(g, -4.47, 1.8, 0.4, 2.2, 1.2, { ry: Math.PI / 2 }); for (let i = 0; i < 3; i++) box(g, '#5a5a62', 0.5, 0.4, 0.5, -4.0, 0, 1.8 + i * 0.55);
  const headset = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 6, 14, Math.PI), mat('#3f7fb8')); headset.position.set(-0.2, 0.86, -2.0); headset.rotation.x = -1.2; g.add(headset);
  return { ...up(B), refs: { nedScreen: ned, door: hall } };
}

// ---------- newsSet: an original loud news desk + studio screen (refs.screen texture swaps per beat) ----------
export function newsSet() {
  const B = base({ sky: ['#1a1030', '#2a1a40'], fog: '#1a1428', near: 14, far: 40, hemi: ['#c8a0ff', '#2a1a2a', 0.7], key: ['#ffe8d0', 1.1, [2, 6, 6]], shadowBox: 6 });
  const S = B.scene, g = new THREE.Group(); S.add(g); ground(g, '#2a2438', 20, 14, 0);
  const back = plane(g, tex(1024, 512, (k, W, H) => { const gr = k.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#3a1a5a'); gr.addColorStop(1, '#8a1a3a'); k.fillStyle = gr; k.fillRect(0, 0, W, H); k.strokeStyle = 'rgba(255,255,255,.08)'; k.lineWidth = 3; for (let i = 0; i < 30; i++) { k.beginPath(); k.arc(W * 0.7, H * 0.5, 30 + i * 22, 0, 7); k.stroke(); } }), 14, 6, 0, 3, -3, { emissive: 0.5 });
  const screen = new THREE.Group(); box(screen, '#1e1e24', 3.3, 1.95, 0.08, 0, 0, 0); const scT = tex(640, 360, (k, W, H) => { rect(k, '#1a2a4a', 0, 0, W, H); k.fillStyle = '#d22a36'; k.fillRect(0, H - 70, W, 70); k.fillStyle = '#fff'; k.font = '44px Lilita'; k.fillText('breaking', 24, H - 22); k.fillStyle = 'rgba(255,255,255,.2)'; k.beginPath(); k.arc(W / 2, H / 2 - 30, 70, 0, 7); k.fill(); });
  const scM = plane(screen, scT, 3.1, 1.75, 0, 0.97, 0.045, { emissive: 0.9 }); screen.position.set(1.6, 1.0, -2.6); g.add(screen);
  const desk2 = new THREE.Group(); rbox(desk2, '#d8d8e0', 3.2, 0.95, 0.9, 0, 0, 0, 0, 0.06); box(desk2, '#d22a36', 3.22, 0.18, 0.92, 0, 0.6, 0); plane(desk2, tex(512, 64, (k, W, H) => { rect(k, '#d22a36', 0, 0, W, H); k.fillStyle = '#fff'; k.font = '40px Lilita'; k.fillText('the daily noise', 120, 46); }), 3.0, 0.16, 0, 0.69, 0.465); box(desk2, '#2a2a32', 3.4, 0.05, 1.0, 0, 0.95, 0);
  box(desk2, '#3a3a44', 0.3, 0.02, 0.2, 0.6, 0.98, 0.1); cyl(desk2, '#f2efe6', 0.05, 0.04, 0.12, -0.9, 0.98, 0.2, 10); box(desk2, '#c8c8d0', 0.02, 0.3, 0.02, 0.2, 0.98, -0.1); sph(desk2, '#2a2a32', 0.04, 0.2, 1.3, -0.1);
  desk2.position.set(-1.0, 0, -0.6); g.add(desk2); blob(g, -1.0, -0.6, 1.8, 0.6);
  for (const [x, c] of [[-4, '#ff6a8a'], [4, '#6ab8ff']]) { const sp = new THREE.SpotLight(c, 25, 14, 0.5, 0.6, 1.3); sp.position.set(x, 4, 2); sp.target.position.set(0, 1, -1); S.add(sp); S.add(sp.target); }
  for (let i = 0; i < 8; i++) { const b = box(g, '#2a2a3a', 0.05, 0.05, 0.05, -5 + i * 1.4, 3.8, 1.2); const s = glowSprite(['#ff6a8a', '#ffd27a', '#6ab8ff'][i % 3], 0.6, 0.8); s.position.set(-5 + i * 1.4, 3.8, 1.2); S.add(s); }
  box(g, '#3a3a48', 14, 0.12, 0.6, 0, 0, -2.4);
  return { ...up(B), refs: { screen: scM, screenTex: scT } };
}

// ---------- monument (generic white obelisk, DC daytime) + its elevator interior ----------
export function monument() {
  const B = base({ sky: ['#4a8ad8', '#cfe6f6'], fog: '#cfe2f0', near: 40, far: 260, hemi: ['#f2f6ff', '#6a8a5a', 1.2], key: ['#fff4e0', 1.5, [-10, 14, 8]], shadowBox: 16 });
  const S = B.scene, g = new THREE.Group(); S.add(g); ground(g, '#7ab05a', 300, 300, 0);
  for (let i = 0; i < 4; i++) { const p = box(g, '#e8e2d4', 60, 0.02, 2, 0, 0, -6 + i * 0 - 3 + i * 12, Math.PI / 4 * (i % 2 ? 1 : -1), { cast: false }); }
  const ob = new THREE.Group(); const sh = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.4, 40, 4, 1), mat('#f2ece0')); sh.rotation.y = Math.PI / 4; sh.position.y = 20; sh.castShadow = true; sh.receiveShadow = true; ob.add(sh); const tip = new THREE.Mesh(new THREE.ConeGeometry(1.6 * 1.0, 3.2, 4), mat('#ece6da')); tip.rotation.y = Math.PI / 4; tip.position.y = 41.6; ob.add(tip);
  box(ob, '#d8d2c4', 7, 0.4, 7, 0, 0, 0); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; box(ob, '#f2ece0', 0.6, 0.4, 0.1, Math.cos(a) * 2.3, 32, Math.sin(a) * 2.3, -a + Math.PI / 2, { cast: false }); }
  ob.position.set(0, 0, -18); g.add(ob);
  for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; cyl(g, '#d8d2c4', 0.05, 0.05, 5, Math.cos(a) * 11, 0, -18 + Math.sin(a) * 11, 6); if (i % 3 === 0) { const f = box(g, ['#d22a36', '#f2efe6', '#2f5aa8'][i % 3 / 1 | 0 % 3], 0.6, 0.35, 0.02, Math.cos(a) * 11 + 0.3, 4.4, -18 + Math.sin(a) * 11); } }
  for (let i = 0; i < 14; i++) { const x = (hash(i, 3) - 0.5) * 60, z = -4 - hash(i, 4) * 40; if (Math.hypot(x, z + 18) < 13) continue; cyl(g, '#6a4a2a', 0.15, 0.2, 1.4, x, 0, z, 6); sph(g, i % 2 ? '#4f9a4a' : '#5aa850', 1.2, x, 2.2, z, { seg: 10 }); }
  for (let i = 0; i < 6; i++) { const c = new THREE.Group(); for (let j = 0; j < 4; j++) sph(c, '#ffffff', 2 + hash(i * 4 + j, 9) * 1.5, j * 2.5, hash(j, i) * 1.2, 0, { seg: 10, cast: false }); c.position.set(-60 + i * 25, 40 + hash(i, 2) * 10, -120); S.add(c); }
  const kids = new THREE.Group(); box(kids, '#f2c14e', 1.4, 1.2, 3.4, 0, 0, 0); box(kids, '#2a2a32', 1.42, 0.4, 2.8, 0, 0.6, 0.2); kids.position.set(6, 0, -6); kids.rotation.y = 0.4; g.add(kids);   // school bus (generic yellow)
  box(g, '#e8e2d4', 3, 0.02, 30, 1.5, 0, -3, 0, { cast: false }); for (let i = 0; i < 6; i++) { const z = 6 - i * 3.6, x = i % 2 ? 4.2 : -1.6; const bn = new THREE.Group(); box(bn, '#6a4428', 1.4, 0.06, 0.4, 0, 0.42, 0); box(bn, '#6a4428', 1.4, 0.4, 0.06, 0, 0.48, -0.18); for (const sx of [-0.6, 0.6]) box(bn, '#2a2a32', 0.05, 0.42, 0.4, sx, 0, 0); bn.position.set(x, 0, z); bn.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2; g.add(bn); }
  for (let i = 0; i < 16; i++) { const x = (i % 2 ? 3.4 : -0.4) + (hash(i, 3) - 0.5) * 0.3, z = 8 - i * 1.5; for (let j = 0; j < 3; j++) sph(g, ['#e8463a', '#f2c14e', '#f2a0c0', '#ffffff'][(i + j) % 4], 0.1, x + (j - 1) * 0.15, 0.12, z + (hash(i, j) - 0.5) * 0.3, { seg: 8 }); sph(g, '#4f9a4a', 0.22, x, 0.06, z, { seg: 8 }).scale.set(1.6, 0.4, 1); }
  const PC = ['#d8463a', '#3f7fb8', '#f2c14e', '#6aa84a', '#8a5a9a', '#e8a070']; for (let i = 0; i < 18; i++) person(g, -6 + hash(i, 7) * 14, 2 - hash(i, 8) * 12, { c: PC[i % 6], skin: ['#e8b48c', '#c48e66', '#8a5a3a'][i % 3], h: 0.9 + hash(i, 9) * 0.25, ry: hash(i, 10) * 6 });
  for (let i = 0; i < 18; i++) { const x = -110 + i * 13 + hash(i, 4) * 4, h = 6 + hash(i, 5) * 10; box(g, ['#c8c0b4', '#d8d0c4', '#b8b0a4'][i % 3], 8, h, 6, x, 0, -150 - hash(i, 6) * 20); }
  const dome = sph(g, '#f2ece0', 6, 30, 6, -140, { seg: 20 }); cyl(g, '#f2ece0', 8, 8, 6, 30, 0, -140, 20);
  for (const x of [-8, 9]) { cyl(g, '#6a4a2a', 0.2, 0.26, 2.2, x, 0, 6, 6); sph(g, '#4f9a4a', 1.6, x, 3.2, 6, { seg: 10 }); }   // foreground framing trees
  return { ...up(B), refs: { obelisk: ob } };
}
export function monumentElevator() {
  const B = base({ sky: ['#2a2a2a', '#2a2a2a'], fog: '#1e1a18', near: 8, far: 30, hemi: ['#ffe0c0', '#3a2a20', 0.7], key: ['#ffd8a8', 0.6, [1, 4, 3]], shadowBox: 4 });
  const S = B.scene, g = new THREE.Group(); S.add(g); ground(g, '#5a5048', 6, 6, 0);
  const panel = tex(256, 512, (k, W, H) => { const gr = k.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#9a9088'); gr.addColorStop(0.5, '#c8beb4'); gr.addColorStop(1, '#9a9088'); k.fillStyle = gr; k.fillRect(0, 0, W, H); k.strokeStyle = 'rgba(0,0,0,.2)'; k.lineWidth = 3; k.strokeRect(20, 20, W - 40, H - 40); });
  plane(g, panel, 2.4, 2.6, 0, 1.3, -1.2); plane(g, panel, 2.4, 2.6, -1.2, 1.3, 0, { ry: Math.PI / 2 }); plane(g, panel, 2.4, 2.6, 1.2, 1.3, 0, { ry: -Math.PI / 2 });
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), mat('#3a3430')); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 2.6, 0); g.add(ceil);
  const hatch = box(g, '#2a2420', 0.8, 0.02, 0.8, 0.2, 2.58, -0.2, 0, { cast: false }); const hatchLight = new THREE.PointLight('#bcd8ff', 0, 3, 1.6); hatchLight.position.set(0.2, 2.5, -0.2); S.add(hatchLight);
  box(g, '#c8a040', 2.4, 0.06, 0.04, 0, 0.95, -1.18); box(g, '#2a2a32', 0.3, 0.6, 0.02, 1.18, 1.0, 0.6, -Math.PI / 2); for (let i = 0; i < 6; i++) sph(g, i === 5 ? '#ff6a4a' : '#e8d8b0', 0.025, 1.17, 1.15 + (i % 3) * 0.12, 0.52 + Math.floor(i / 3) * 0.14, { material: mat(i === 5 ? '#ff6a4a' : '#e8d8b0', { basic: true }) });
  const bulb = new THREE.PointLight('#ffd8a8', 2.4, 4, 1.6); bulb.position.set(0, 2.45, 0.3); S.add(bulb); const bs = glowSprite('#ffd8a8', 0.8, 0.7); bs.position.set(0, 2.5, 0.3); S.add(bs);
  const purple = new THREE.PointLight('#b060ff', 0, 3, 1.5); purple.position.set(-0.6, 0.6, 0.2); S.add(purple);   // the backpack glow beat
  B.ups.push(t => { bulb.intensity = 2.4 * (0.8 + 0.2 * (Math.sin(t * 13) > 0.6 ? 0.2 : 1)); });
  const ind = plane(g, tex(256, 64, (k, W, H) => { rect(k, '#1e1a18', 0, 0, W, H); k.fillStyle = '#ff9a3a'; k.font = '40px Lilita'; k.fillText('▲ 500 ft', 40, 46); }), 0.6, 0.15, 0, 2.42, -1.18, { emissive: 0.9 });
  for (let i = 0; i < 2; i++) box(g, '#c8c0b4', 1.18, 2.3, 0.02, -0.6 + i * 1.2, 0, -1.17, 0, { cast: false }); box(g, '#3a3430', 0.02, 2.3, 0.03, 0, 0, -1.16);
  for (const sx of [-1.18, 1.18]) box(g, '#c8a040', 0.04, 0.06, 2.2, sx * 0.98, 0.95, 0); for (const z of [-0.9, 0.9]) box(g, '#c8a040', 0.04, 0.12, 0.04, -1.15, 0.85, z);
  plane(g, tex(128, 128, (k, W, H) => { rect(k, '#2a2420', 0, 0, W, H); k.strokeStyle = '#5a5048'; k.lineWidth = 4; for (let i = 8; i < W; i += 14) { k.beginPath(); k.moveTo(i, 10); k.lineTo(i, H - 10); k.stroke(); } }), 0.4, 0.2, -0.8, 2.3, -1.17);
  const lp = box(g, '#fff4e0', 1.2, 0.02, 0.6, -0.1, 2.57, 0.4, 0, { emissive: '#fff0d0', ei: 0.9, cast: false });
  plane(g, tex(256, 96, (k, W, H) => { rect(k, '#f2efe6', 0, 0, W, H); k.fillStyle = '#d22a36'; k.font = '26px Lilita'; k.fillText('capacity 12 persons', 14, 40); k.fillStyle = '#3a3430'; k.font = '20px Lilita'; k.fillText('in emergency press alarm', 14, 74); }), 0.32, 0.12, 1.17, 1.5, 0.6, { ry: -Math.PI / 2 });
  box(g, '#b8aea4', 0.8, 0.2, 0.3, -0.7, 0, 0.9, 0.3); backpack(g, -0.5, 0.4, '#8a5a9a', 0.5);   // foreground framing: tour group backpacks
  const pf = new THREE.PointLight('#ffe8c8', 1.2, 3, 1.8); pf.position.set(0.6, 1.0, 1.0); S.add(pf);
  return { ...up(B), refs: { hatchLight, purple, bulb } };
}

// ---------- kitchen (May's apartment): table with three envelopes ----------
export function kitchen() {
  const B = base({ sky: ['#f2e2c8', '#f2e2c8'], fog: '#4a3a30', near: 12, far: 36, hemi: ['#fff0d8', '#6a5040', 1.05], key: ['#fff0d0', 1.0, [-4, 6, 5]], shadowBox: 6 });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  room(g, { tiles: true, floor: '#d8d0c0', floor2: '#c8b8a0', wall: '#e8d8a8', wall2: '#d8c898', ceil: '#f2ead8', ceilY: 3.4 });
  const cab = new THREE.Group(); box(cab, '#6a8a9a', 4.2, 0.9, 0.6, 0, 0, 0); box(cab, '#e8e2d4', 4.3, 0.05, 0.66, 0, 0.9, 0); box(cab, '#6a8a9a', 4.2, 0.7, 0.35, 0, 1.6, -0.12); for (let i = 0; i < 6; i++) { box(cab, '#5a7a8a', 0.62, 0.6, 0.01, -1.75 + i * 0.7, 0.15, 0.305); box(cab, '#c8c8d0', 0.1, 0.02, 0.02, -1.75 + i * 0.7, 0.75, 0.32); }
  box(cab, '#c8ccd2', 0.7, 0.02, 0.45, -0.8, 0.92, 0); cyl(cab, '#c8ccd2', 0.02, 0.02, 0.3, -0.8, 0.92, -0.2, 6); box(cab, '#2a2a32', 0.6, 0.5, 0.5, 1.2, 0.95, -0.05); box(cab, '#9ad0e8', 0.4, 0.3, 0.01, 1.15, 1.05, 0.21, 0, { opacity: 0.5 });
  cyl(cab, '#d8463a', 0.12, 0.1, 0.2, 0.3, 0.95, 0, 12); for (let i = 0; i < 3; i++) cyl(cab, ['#f2c14e', '#6aa84a', '#d8463a'][i], 0.05, 0.05, 0.16, -1.8 + i * 0.14, 0.95, -0.1, 8);
  cab.position.set(-0.6, 0, -2.65); g.add(cab);
  box(g, '#f2efe6', 0.9, 1.9, 0.7, 2.6, 0, -2.6); box(g, '#c8c8d0', 0.04, 0.4, 0.04, 2.2, 1.0, -2.24); for (let i = 0; i < 5; i++) box(g, ['#f2c14e', '#d8463a', '#3f7fb8'][i % 3], 0.1, 0.1, 0.01, 2.4 + (i % 3) * 0.15, 1.3 + Math.floor(i / 3) * 0.2, -2.24);
  const tb = new THREE.Group(); cyl(tb, '#e8d8b8', 0.7, 0.7, 0.05, 0, 0.74, 0, 24); cyl(tb, '#6a5040', 0.06, 0.25, 0.74, 0, 0, 0, 10); tb.position.set(0, 0, 0); g.add(tb); blob(g, 0, 0, 1.0);
  const env = []; for (let i = 0; i < 3; i++) { const e = new THREE.Group(); box(e, '#f6efe0', 0.34, 0.012, 0.22, 0, 0, 0); sph(e, '#8a1a2a', 0.025, 0.12, 0.012, 0.06, { seg: 8 }); e.position.set(-0.4 + i * 0.4, 0.795, 0.1 - (i % 2) * 0.18); e.rotation.y = (i - 1) * 0.3; g.add(e); env.push(e); }
  for (let i = 0; i < 3; i++) chair(g, Math.cos(i * 2.1 + 0.6) * 0.95, Math.sin(i * 2.1 + 0.6) * 0.95, { ry: -i * 2.1 - 0.6 - Math.PI / 2, c: '#8a5a34', seat: '#c8643a' });
  cityWindow(g, -4.47, 1.9, 0.0, 1.4, 1.2, { ry: Math.PI / 2, day: true }); plant(g, -4.2, -1.2, { s: 0.7, y: 0 }); frames(g, 1.0, 2.4, -2.97, 2, { seed: 11 });
  const lampK = new THREE.PointLight('#ffe0b0', 3, 5, 1.6); lampK.position.set(0, 2.6, 0); S.add(lampK); cone(g, '#f2c14e', 0.3, 0.25, 0, 2.7, 0, 16).rotation.x = Math.PI; const ks = glowSprite('#ffe0b0', 1.0, 0.6); ks.position.set(0, 2.62, 0); S.add(ks);
  return { ...up(B), refs: { envelopes: env } };
}

// ---------- sanctum (big round window, snow, stairs) + basement with glowing cells ----------
export function sanctum() {
  const B = base({ sky: ['#2a2440', '#4a3a5a'], fog: '#2a2030', near: 14, far: 50, hemi: ['#d8c8f0', '#6a4a30', 1.25], key: ['#d8e0ff', 1.0, [2, 8, 6]], shadowBox: 8 });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  room(g, { floor: '#6a4a3a', floor2: '#5e4032', wall: '#7a5a4a', wall2: '#6a4a3e', ceil: '#3a2a24', ceilY: 6, right: true });
  rug(g, 0, 0.2, 4, 3, 0);
  const win = new THREE.Group(); const ring = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.16, 10, 48), mat('#3a2a22')); win.add(ring); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI; const bar = box(win, '#3a2a22', 3.6, 0.08, 0.08, 0, -0.04, 0); bar.rotation.z = a; bar.position.set(0, 0, 0); }
  const glass = plane(win, tex(256, 256, (k, W, H) => { const gr = k.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W / 2); gr.addColorStop(0, '#e8eeff'); gr.addColorStop(1, '#8a98c8'); k.fillStyle = gr; k.beginPath(); k.arc(W / 2, H / 2, W / 2, 0, 7); k.fill(); }), 3.6, 3.6, 0, 0, -0.02, { emissive: 0.8 }); win.position.set(0, 3.6, -2.95); g.add(win);
  lightShaft(S, 0, 3.4, -2.2, { w: 2.6, h: 5, color: '#dfe6ff', opacity: 0.14, rz: 0 });
  const snow = motes(S, { n: 160, box: [3.2, 3.2, 0.2], center: [0, 3.6, -3.2], color: '#ffffff', size: 0.05, seed: 7, opacity: 0.9, rise: -0.4 }); B.ups.push(t => snow.userData.update(t));
  for (let i = 0; i < 8; i++) box(g, '#5a3a2a', 2.2, 0.2, 0.4, 3.0, i * 0.2, -2.6 + i * 0.4); box(g, '#3a2a22', 0.08, 1.0, 3.2, 1.9, 1.0, -1.0);
  const ped = new THREE.Group(); cyl(ped, '#5a3a2a', 0.25, 0.32, 1.0, 0, 0, 0, 8); const bk = box(ped, '#8a2a2a', 0.5, 0.08, 0.38, 0, 1.0, 0); bk.rotation.x = -0.25; box(ped, '#f2e6cc', 0.46, 0.02, 0.34, 0, 1.08, 0.02).rotation.x = -0.25; ped.position.set(-2.4, 0, -1.6); g.add(ped); blob(g, -2.4, -1.6, 0.5);
  for (const x of [-3.8, 3.8]) { cyl(g, '#5a3a2a', 0.22, 0.26, 5.5, x, 0, -2.6, 10); } for (const x of [-1.6, 1.6]) { const c = lantern(g, x, 2.8, -2.6, { color: '#ffb84a', intensity: 2, dist: 6 }); }
  const art = []; for (const [x, y] of [[-3.0, 2.6], [3.0, 2.8]]) { const fr = box(g, '#c8a040', 0.9, 1.1, 0.05, x, y - 0.55, -2.95); art.push(fr); plane(g, tex(128, 160, (k, W, H) => { rect(k, '#2a1a3a', 0, 0, W, H); k.strokeStyle = '#e8b84a'; k.lineWidth = 3; for (let i = 0; i < 4; i++) { k.beginPath(); k.arc(W / 2, H / 2, 14 + i * 12, 0, 7); k.stroke(); } }), 0.76, 0.96, x, y, -2.92); }
  return { ...up(B), refs: { window: win } };
}
export function sanctumBasement() {
  const B = base({ sky: ['#1a1420', '#1a1420'], fog: '#1a1420', near: 10, far: 32, hemi: ['#c8b8e8', '#5a4030', 1.2], key: ['#ffd8a8', 0.7, [2, 6, 4]], shadowBox: 6 });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  room(g, { floor: '#3a3438', floor2: '#34303a', wall: '#4a4048', wall2: '#40384a', ceil: '#2a2430', ceilY: 3.4, right: true });
  plane(g, tex(512, 256, (k, W, H) => { rect(k, '#4a4048', 0, 0, W, H); k.strokeStyle = 'rgba(0,0,0,.25)'; k.lineWidth = 3; for (let j = 0; j < 8; j++) for (let i = 0; i < 12; i++) k.strokeRect(i * 44 + (j % 2) * 22, j * 32, 44, 32); }), 12, 3.4, 0, 1.7, -2.99);
  const cells = []; const CC = ['#6ad49a', '#ffb84a', '#6ab8ff', '#c860ff', '#ff6a5a'];
  for (let i = 0; i < 5; i++) { const x = -3.2 + i * 1.6; const c = new THREE.Group(); box(c, '#2a2430', 1.4, 2.4, 0.3, 0, 0, -0.15); const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.0), new THREE.MeshBasicMaterial({ color: CC[i], transparent: true, opacity: 0.45 })); gl.position.set(0, 1.2, 0.02); c.add(gl);
    const sil = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), new THREE.MeshBasicMaterial({ color: '#100c18' })); sil.position.set(0, 1.55, 0.01); c.add(sil); const bd = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.9), new THREE.MeshBasicMaterial({ color: '#100c18' })); bd.position.set(0, 0.95, 0.01); c.add(bd);
    for (let r = 0; r < 4; r++) box(c, '#c8a040', 1.1, 0.03, 0.03, 0, 0.4 + r * 0.5, 0.05, 0, { cast: false }); const L = new THREE.PointLight(CC[i], 1.6, 3, 1.8); L.position.set(0, 1.2, 0.5); c.add(L); const s = glowSprite(CC[i], 1.8, 0.35); s.position.set(0, 1.2, 0.1); c.add(s);
    c.position.set(x, 0, -2.7); g.add(c); cells.push(c); }
  B.ups.push(t => cells.forEach((c, i) => { c.children[1].material.opacity = 0.4 + 0.1 * Math.sin(t * 2 + i); }));
  const crack = new THREE.Group(); const pts = []; for (let i = 0; i < 8; i++) pts.push(new THREE.Vector3((hash(i, 2) - 0.5) * 0.5, 0.5 + i * 0.25, 0)); crack.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.03, 5), new THREE.MeshBasicMaterial({ color: '#ffe8ff' }))); const cg = glowSprite('#c860ff', 2.4, 0.6); cg.position.set(0, 1.4, 0); crack.add(cg); crack.position.set(0.4, 0, -0.6); crack.visible = false; g.add(crack);
  for (const x of [-4, 4]) { cyl(g, '#5a5a62', 0.06, 0.06, 3.4, x, 0, -2.6, 6); } for (let i = 0; i < 6; i++) box(g, '#5a5a62', 0.06, 0.06, 8, -3.8 + i * 1.5, 3.2, 1, 0, { cast: false });
  const flick = []; for (const sx of [-4.2, 4.2]) { for (let r = 0; r < 3; r++) { box(g, '#5a3a22', 0.4, 0.05, 2.0, sx, 0.6 + r * 0.7, 0.4); for (let i = 0; i < 4; i++) { const z = -0.4 + i * 0.5, y = 0.65 + r * 0.7, k = (r * 4 + i) % 4; if (k === 0) { cyl(g, ['#8ad0b0', '#c890e8', '#e8c060'][i % 3], 0.07, 0.07, 0.2, sx, y, z, 10, { opacity: 0.8 }); } else if (k === 1) { sph(g, ['#6ab8ff', '#ffb84a'][i % 2], 0.08, sx, y + 0.08, z, { material: mat(['#6ab8ff', '#ffb84a'][i % 2], { emissive: ['#6ab8ff', '#ffb84a'][i % 2], ei: 0.6 }) }); } else if (k === 2) { const sc = cyl(g, '#e8d8b0', 0.04, 0.04, 0.3, sx, y + 0.04, z, 8); sc.rotation.x = Math.PI / 2; } else books(g, sx, y, z, 3, { ry: Math.PI / 2, seed: r + i }); } } }
  for (const [x, y, z] of [[-3.0, 0, 1.6], [-2.8, 0, 1.75], [3.0, 0, 1.5], [3.15, 0, 1.7], [-1.0, 0, -2.3], [1.0, 0, -2.3]]) candle(S, g, x, y, z, { h: 0.2 + hash(x * 10, 2) * 0.2, flick });
  for (const [x, z] of [[-3.5, 0.4], [3.5, 0.4]]) { const L = new THREE.PointLight('#ffb84a', 1.8, 5, 1.6); L.position.set(x, 1.6, z); S.add(L); flick.push(L); }
  B.ups.push(t => flick.forEach((f, i) => { if (f.isPointLight) f.intensity = 1.8 * (0.85 + 0.15 * Math.sin(t * 9 + i * 2)); else f.material.opacity = 0.75 + 0.2 * Math.sin(t * 11 + i); }));
  rug(g, 0, 0.8, 3.4, 2.2, 0.0); rug(g, -2.6, 2.4, 1.6, 1.0, 0.4);
  const ch = new THREE.Group(); box(ch, '#6a4428', 0.9, 0.5, 0.55, 0, 0, 0); box(ch, '#c8a040', 0.92, 0.06, 0.57, 0, 0.5, 0); box(ch, '#c8a040', 0.1, 0.16, 0.02, 0, 0.32, 0.28); ch.position.set(2.2, 0, 2.6); ch.rotation.y = -0.4; g.add(ch); blob(g, 2.2, 2.6, 0.6);
  for (const x of [-5.2, 5.2]) box(g, '#4a4044', 0.45, 3.4, 0.45, x, 0, 3.2); { const L = new THREE.PointLight('#ffc888', 3, 9, 1.4); L.position.set(0, 2.6, 1.0); S.add(L); }   // foreground pillars for framing
  return { ...up(B), refs: { cells, crack } };
}

// ---------- interrogation room ----------
export function interrogation() {
  const B = base({ sky: ['#1a1a1a', '#1a1a1a'], fog: '#141418', near: 8, far: 30, hemi: ['#b8c0d0', '#3a3a3a', 1.05], key: ['#fff0d0', 0.55, [0, 6, 2]], shadowBox: 5 });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  room(g, { tiles: true, floor: '#5a5a62', floor2: '#52525a', wall: '#7a8078', wall2: '#6e746c', ceil: '#3a3a3e', ceilY: 3.2, right: true });
  box(g, '#8a8e94', 1.8, 0.05, 0.9, 0, 0.74, -0.4); for (const sx of [-0.85, 0.85]) for (const sz of [-0.82, 0.02]) box(g, '#5a5e64', 0.05, 0.74, 0.05, sx, 0, sz); blob(g, 0, -0.4, 1.2, 0.7);
  chair(g, 0, -1.2, { c: '#5a5e64', seat: '#7a7e84' }); chair(g, 0, 0.4, { ry: Math.PI, c: '#5a5e64', seat: '#7a7e84' });
  const lampG = new THREE.Group(); box(lampG, '#1e1e22', 0.01, 1.0, 0.01, 0, 0, 0, 0, { cast: false }); const sh = cone(lampG, '#3a3a3e', 0.3, 0.25, 0, -0.25, 0, 14); sh.rotation.x = Math.PI; sh.position.y = 0; lampG.position.set(0, 2.2, -0.4); g.add(lampG);
  const L = new THREE.SpotLight('#fff0d0', 40, 6, 0.6, 0.4, 1.4); L.position.set(0, 2.15, -0.4); L.target.position.set(0, 0, -0.4); L.castShadow = true; S.add(L); S.add(L.target); const ls = glowSprite('#fff0d0', 0.6, 0.9); ls.position.set(0, 2.12, -0.4); S.add(ls);
  const mirror = plane(g, tex(256, 128, (k, W, H) => { const gr = k.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#2a2e3a'); gr.addColorStop(0.5, '#4a5060'); gr.addColorStop(1, '#2a2e3a'); k.fillStyle = gr; k.fillRect(0, 0, W, H); }), 2.8, 1.2, 1.0, 1.8, -2.97, { emissive: 0.1 }); box(g, '#2a2a2e', 2.9, 0.08, 0.06, 1.0, 1.16, -2.95);
  const papers = new THREE.Group(); for (let i = 0; i < 3; i++) box(papers, '#f2efe6', 0.24, 0.005, 0.32, (i - 1) * 0.28, 0, 0, (i - 1) * 0.2); const stamp = plane(papers, tex(128, 64, (k, W, H) => { k.strokeStyle = '#d22a36'; k.lineWidth = 6; k.strokeRect(6, 6, W - 12, H - 12); k.fillStyle = '#d22a36'; k.font = '30px Lilita'; k.fillText('dropped', 14, 44); }), 0.2, 0.1, 0.28, 0.01, 0.0, { rx: -Math.PI / 2, basic: true }); stamp.visible = false; papers.position.set(0, 0.77, -0.3); g.add(papers);
  box(g, '#3a3a3e', 1.0, 2.3, 0.06, -3.2, 0, -2.97); cyl(g, '#1e1e22', 0.12, 0.12, 0.05, 3.6, 2.9, -2.6, 8);
  const files = new THREE.Group(); for (let i = 0; i < 6; i++) box(files, ['#e8c878', '#d8b868', '#f2efe6'][i % 3], 0.34, 0.035, 0.26, (hash(i, 2) - 0.5) * 0.04, i * 0.035, 0, (hash(i, 3) - 0.5) * 0.2); files.position.set(-0.6, 0.77, -0.55); g.add(files);
  cyl(g, '#f2efe6', 0.05, 0.04, 0.11, 0.62, 0.77, -0.6, 12); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.01, 6, 12), mat('#f2efe6')); ring.position.set(0.68, 0.83, -0.6); g.add(ring); box(g, '#2a2a32', 0.12, 0.02, 0.18, 0.3, 0.77, -0.2, 0.3);
  const clk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 20), mat('#f2efe6')); clk.rotation.x = Math.PI / 2; clk.position.set(-1.6, 2.6, -2.97); g.add(clk); for (const a of [0.6, 2.4]) { const hnd = box(g, '#1e1e22', 0.012, 0.13, 0.01, -1.6, 2.6, -2.94, 0, { cast: false }); hnd.rotation.z = a; hnd.geometry.translate(0, 0.0, 0); }
  for (let i = 0; i < 2; i++) { box(g, '#5a6068', 0.6, 1.3, 0.55, 3.6 + i * 0.62, 0, -2.6); for (let j = 0; j < 3; j++) box(g, '#c8c8d0', 0.14, 0.03, 0.02, 3.6 + i * 0.62, 0.3 + j * 0.4, -2.32); }
  poster(g, -2.4, 1.9, -2.97, 0.9, 0.7, (k, w, h) => { rect(k, '#c8b88a', 0, 0, w, h); for (let i = 0; i < 4; i++) { k.fillStyle = '#f2efe6'; k.fillRect(14 + (i % 2) * 120, 14 + Math.floor(i / 2) * 90, 100, 76); k.fillStyle = '#3a3a44'; for (let l = 0; l < 4; l++) k.fillRect(24 + (i % 2) * 120, 28 + Math.floor(i / 2) * 90 + l * 14, 70, 4); } });
  const cam = new THREE.Group(); box(cam, '#2a2a32', 0.22, 0.14, 0.12, 0, 0, 0); cyl(cam, '#1e1e22', 0.04, 0.04, 0.06, 0, 0.04, 0.08, 10).rotation.x = Math.PI / 2; const red = sph(cam, '#ff3a3a', 0.015, 0.08, 0.1, 0.06, { material: mat('#ff3a3a', { basic: true }) }); cam.position.set(4.3, 2.9, -2.8); cam.rotation.y = -0.7; g.add(cam); B.ups.push(t => red.visible = Math.sin(t * 4) > 0);
  cyl(g, '#d8e0e8', 0.16, 0.16, 0.45, -3.9, 0.9, -2.5, 12, { opacity: 0.6 }); box(g, '#c8ccd2', 0.4, 0.9, 0.4, -3.9, 0, -2.5);
  chair(g, -1.3, 2.8, { ry: 0.6, c: '#3a3a3e', seat: '#4a4a4e' });   // foreground framing chair
  return { ...up(B), refs: { stamp, lamp: L } };
}

// ---------- nedApt: Ned & MJ's new NYC apartment, housewarming (BND) ----------
export function nedApt() {
  const B = base({ sky: ['#f2d8b0', '#f2d8b0'], fog: '#4a3a30', near: 14, far: 40, hemi: ['#fff0d8', '#6a5040', 1.05], key: ['#ffe0b0', 1.0, [-4, 6, 5]], shadowBox: 7 });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  room(g, { floor: '#c89a6a', floor2: '#bc8e60', wall: '#f2ead8', wall2: '#e8dcc4', ceil: '#f6f0e4', ceilY: 3.6 });
  plane(g, tex(512, 256, (k, W, H) => { rect(k, '#b8603a', 0, 0, W, H); k.strokeStyle = 'rgba(240,220,200,.5)'; k.lineWidth = 3; for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) k.strokeRect(i * 46 + (j % 2) * 23, j * 22, 46, 22); }), 3, 3.6, 2.6, 1.8, -2.985);   // exposed brick feature wall
  const sofa = new THREE.Group(); rbox(sofa, '#3f6a8a', 2.4, 0.42, 0.9, 0, 0, 0, 0, 0.08); rbox(sofa, '#3f6a8a', 2.4, 0.55, 0.22, 0, 0.42, -0.34, 0, 0.08); for (const x of [-1.25, 1.25]) rbox(sofa, '#34586f', 0.22, 0.6, 0.9, x, 0, 0, 0, 0.06); rbox(sofa, '#f2c14e', 0.4, 0.36, 0.12, -0.8, 0.55, -0.18, 0, 0.05); sofa.position.set(-1.2, 0, -2.1); g.add(sofa); blob(g, -1.2, -2.1, 1.5, 0.7);
  for (let i = 0; i < 7; i++) { const x = -3.8 + hash(i, 2) * 2.2 + (i > 3 ? 4.6 : 0), z = -0.5 + hash(i, 3) * 2.5; const sz = 0.45 + hash(i, 4) * 0.25, y0 = i % 3 === 0 ? 0.42 : 0; rbox(g, '#c8a070', sz * 1.2, sz * 0.8, sz, x, y0, z, hash(i, 5), 0.015); box(g, '#d8c8a0', sz * 1.21, 0.004, 0.08, x, y0 + sz * 0.8, z, hash(i, 5), { cast: false }); if (!y0) blob(g, x, z, sz * 0.8); }
  plane(g, tex(128, 64, (k, W, H) => { rect(k, '#c8a070', 0, 0, W, H); k.fillStyle = '#3a2a1a'; k.font = '28px Lilita'; k.fillText('lego!!', 20, 42); }), 0.4, 0.2, -3.2, 0.35, 0.26);
  const ss = []; for (let i = 0; i < 12; i++) { const u = i / 11, x = -3.6 + 7.2 * u; const b = box(g, ['#d8463a', '#f2c14e', '#3f7fb8', '#6aa84a'][i % 4], 0.22, 0.3, 0.01, x, 2.9 - Math.sin(u * Math.PI) * 0.4, -2.9); ss.push(b); }
  plane(g, tex(512, 96, (k, W, H) => { rect(k, '#f2efe6', 0, 0, W, H); k.fillStyle = '#d8463a'; k.font = '56px Lilita'; k.fillText('welcome home!', 70, 68); }), 2.2, 0.42, -0.4, 3.25, -2.96);
  box(g, '#8a5a34', 1.2, 0.05, 0.6, 1.5, 0.74, -1.6); for (const sx of [0.95, 2.05]) box(g, '#6a4428', 0.05, 0.74, 0.5, sx, 0, -1.6); for (let i = 0; i < 4; i++) cyl(g, ['#d8463a', '#f2efe6'][i % 2], 0.045, 0.035, 0.1, 1.1 + i * 0.25, 0.79, -1.55, 8); box(g, '#f2c14e', 0.4, 0.06, 0.3, 1.8, 0.79, -1.7);
  for (let i = 0; i < 5; i++) { const b = sph(g, ['#d8463a', '#f2c14e', '#3f7fb8', '#6aa84a', '#e8a0b0'][i], 0.16, -2.8 + i * 0.2, 2.6 + hash(i, 1) * 0.3, -2.6); b.scale.set(1, 1.2, 1); box(g, '#f2efe6', 0.004, 0.6, 0.004, -2.8 + i * 0.2, 2.0, -2.6, 0, { cast: false }); }
  box(g, '#5a3a22', 1.0, 2.4, 0.06, 4.2, 0, -2.97); plant(g, 3.4, -2.5, { s: 1.2 }); floorLamp(S, g, -3.9, -2.4); shelf(g, -1.2, 1.8, -2.86, 1.6, { seed: 12 }); frames(g, -1.2, 2.4, -2.97, 3, { seed: 13 });
  return { ...up(B), refs: { streamers: ss } };
}

// ---------- gym (homecoming dance + blip return) ----------
export function gym() {
  const B = base({ sky: ['#2a1a40', '#3a2a50'], fog: '#2a1e38', near: 18, far: 60, hemi: ['#e8d8ff', '#6a4a3a', 1.15], key: ['#ffe8f0', 0.9, [0, 10, 4]], shadowBox: 10 });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  ground(g, '#c89a5a', 30, 20, 0); for (let i = 0; i < 24; i++) box(g, i % 2 ? '#bc8e50' : '#c89a5a', 0.8, 0.004, 20, -9.6 + i * 0.8, 0, 0, 0, { cast: false });
  const ct = new THREE.Mesh(new THREE.RingGeometry(1.8, 1.88, 48), mat('#f2efe6', { basic: true })); ct.rotation.x = -Math.PI / 2; ct.position.set(0, 0.006, -1); g.add(ct); box(g, '#f2efe6', 0.06, 0.003, 20, 0, 0.004, 0, 0, { cast: false });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(30, 10), mat('#5a4a7a')); back.position.set(0, 5, -7); g.add(back); for (let r = 0; r < 5; r++) box(g, '#8a6a4a', 16, 0.4, 0.6, 0, r * 0.4, -6.6 + r * 0.0 - r * 0.3);
  const hoop = new THREE.Group(); box(hoop, '#f2efe6', 1.8, 1.1, 0.05, 0, 0, 0); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.02, 6, 20), mat('#e86a2a')); rim.rotation.x = Math.PI / 2; rim.position.set(0, -0.0, 0.3); hoop.add(rim); hoop.position.set(0, 3.2, -6.9); g.add(hoop);
  const ball = new THREE.Group(); sph(ball, '#d8d8e0', 0.45, 0, 0, 0, { seg: 12 }); for (let i = 0; i < 40; i++) { const a = hash(i, 2) * 6.28, b = (hash(i, 3) - 0.5) * 3; box(ball, '#ffffff', 0.08, 0.08, 0.02, Math.cos(a) * Math.cos(b) * 0.45, Math.sin(b) * 0.45, Math.sin(a) * Math.cos(b) * 0.45, a, { emissive: '#ffffff', ei: 0.4, cast: false }); } ball.position.set(0, 5.2, -1); g.add(ball); B.ups.push(t => { ball.rotation.y = t * 0.6; });
  const spots = []; for (let i = 0; i < 4; i++) { const sp = new THREE.SpotLight(['#ff6ab8', '#6ab8ff', '#ffd27a', '#8aff9a'][i], 30, 18, 0.35, 0.5, 1.2); sp.position.set(-6 + i * 4, 6, 2); sp.target.position.set(-3 + i * 2, 0, -2); S.add(sp); S.add(sp.target); spots.push(sp); } B.ups.push(t => spots.forEach((sp, i) => { sp.target.position.x = -3 + i * 2 + Math.sin(t * 0.8 + i * 1.7) * 2.5; }));
  for (let i = 0; i < 20; i++) { const s = box(g, ['#ff6ab8', '#6ab8ff', '#ffd27a', '#f2efe6'][i % 4], 0.06, 2.0 + hash(i, 4), 0.01, -7.6 + i * 0.8, 5.6 - 2.0 - hash(i, 4), -6.5, 0, { cast: false }); s.rotation.z = (hash(i, 5) - 0.5) * 0.1; }
  const tb = new THREE.Group(); box(tb, '#f2efe6', 2.6, 0.75, 0.8, 0, 0, 0); for (let i = 0; i < 6; i++) cyl(tb, ['#d8463a', '#f2c14e', '#3f7fb8'][i % 3], 0.05, 0.04, 0.12, -1.0 + i * 0.4, 0.75, 0.1, 8); cyl(tb, '#e8a0b0', 0.25, 0.2, 0.14, 0.8, 0.75, -0.1, 14); tb.position.set(4.6, 0, -3.2); g.add(tb); blob(g, 4.6, -3.2, 1.6, 0.6);
  box(g, '#3a3a44', 1.0, 2.3, 0.06, -6.5, 0, -6.95); const ex = plane(g, tex(128, 48, (k, W, H) => { rect(k, '#d22a36', 0, 0, W, H); k.fillStyle = '#fff'; k.font = '34px Lilita'; k.fillText('exit', 32, 36); }), 0.5, 0.18, -6.5, 2.55, -6.92, { emissive: 1 });
  const parts = motes(S, { n: 240, box: [10, 3, 6], center: [0, 1.4, -1], color: '#ffe8c8', size: 0.06, seed: 51, opacity: 0, rise: 0.2 }); B.ups.push(t => parts.userData.update(t));   // blip-return particles (opacity animated per shot)
  for (let r = 0; r < 6; r++) { box(g, r % 2 ? '#c8a070' : '#b8905a', 14, 0.45, 0.7, 0, r * 0.45, -6.4 + r * 0.0 - r * 0.05); box(g, '#8a6a4a', 14, 0.04, 0.7, 0, r * 0.45 + 0.45, -6.75 + r * 0.7 * 0); }
  for (const [x, t, c] of [[-4.5, 'go midtown!', '#3f7fb8'], [4.5, 'homecoming', '#d22a36']]) plane(g, tex(512, 160, (k, W, H) => { rect(k, c, 0, 0, W, H); k.fillStyle = '#f2efe6'; k.font = '84px Lilita'; k.textAlign = 'center'; k.fillText(t, W / 2, 112); }), 3.6, 1.1, x, 4.4, -6.95, { emissive: 0.3 });
  for (let i = 0; i < 4; i++) rbox(g, '#2f5aa8', 1.2, 0.12, 2.0, -7 + i * 0.1, i * 0.12, 1.5, 0.05, 0.04);
  const bal = []; for (let i = 0; i < 14; i++) { const x = (i < 7 ? -6.5 : 5.6) + (i % 7) * 0.22, y = 1.6 + hash(i, 3) * 0.8; const b = sph(g, ['#ff6ab8', '#6ab8ff', '#ffd27a', '#f2efe6'][i % 4], 0.22, x, y, -4.8 + hash(i, 4) * 0.4); b.scale.set(1, 1.18, 1); bal.push(b); box(g, '#f2efe6', 0.004, y - 0.6, 0.004, x, 0.6, -4.8, 0, { cast: false }); }
  B.ups.push(t => bal.forEach((b, i) => b.position.y += Math.sin(t * 1.4 + i) * 0.0012));
  const dj = new THREE.Group(); box(dj, '#2a2a32', 2.0, 0.9, 0.7, 0, 0, 0); box(dj, '#3a3a44', 0.6, 0.06, 0.5, -0.5, 0.9, 0); box(dj, '#3a3a44', 0.6, 0.06, 0.5, 0.5, 0.9, 0); for (const x of [-0.5, 0.5]) cyl(dj, '#1e1e22', 0.18, 0.18, 0.03, x, 0.96, 0, 18); for (const x of [-1.6, 1.6]) { box(dj, '#1e1e22', 0.6, 1.4, 0.5, x, 0, 0); for (const y of [0.4, 1.0]) { const c = new THREE.Mesh(new THREE.CircleGeometry(0.18, 18), mat('#3a3a44')); c.position.set(x, y, 0.26); dj.add(c); } }
  dj.position.set(-3.2, 0, -4.4); g.add(dj); blob(g, -3.2, -4.4, 2.2, 0.6);
  for (const [x, z] of [[5.4, 3.2], [-5.6, 3.4]]) { box(g, '#c8c8d0', 0.5, 1.0, 0.5, x, 0, z); sph(g, ['#ff6ab8', '#6ab8ff'][x > 0 ? 0 : 1], 0.3, x, 1.35, z); }   // foreground framing: trash cans with balloons
  const fill = new THREE.PointLight('#ffd8c8', 6, 18, 1.4); fill.position.set(0, 5, 3); S.add(fill);
  return { ...up(B), refs: { ball, spots, particles: parts } };
}

// ---------- schoolExt: generic science-school front steps (day) / bus bay (night) ----------
export function schoolExt(variant = 'day') {
  const night = variant === 'night';
  const B = base(night ? { sky: ['#0e1430', '#2a2a5a'], fog: '#1a1e3a', near: 30, far: 160, hemi: ['#7a8ad0', '#2a2a3a', 0.7], key: ['#9ab4ff', 0.6, [6, 12, 6]], shadowBox: 14 } : { sky: ['#5a9ae0', '#d8ecf8'], fog: '#d8e8f2', near: 40, far: 200, hemi: ['#f2f6ff', '#6a7a5a', 1.15], key: ['#fff4e0', 1.5, [-10, 14, 8]], shadowBox: 14 });
  const S = B.scene, g = new THREE.Group(); S.add(g); if (night) stars(S, 200, 3);
  ground(g, '#8a8a92', 80, 60, 0); box(g, '#a8a8b0', 40, 0.15, 6, 0, 0, 1);
  const bld = new THREE.Group(); box(bld, '#c86a4a', 22, 8, 6, 0, 0, 0); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { if (i === 4 && r === 0) continue; box(bld, night && hash(i + r * 9, 3) > 0.5 ? '#ffd27a' : '#2a3a5a', 1.3, 1.4, 0.05, -9.6 + i * 2.4, 1.2 + r * 2.4, 3.01, 0, night && hash(i + r * 9, 3) > 0.5 ? { emissive: '#ffb860', ei: 0.8 } : undefined); }
  box(bld, '#f2ead8', 22.4, 0.4, 6.4, 0, 8, 0); box(bld, '#f2ead8', 4, 3, 0.5, 0, 0, 3.2); box(bld, '#5a3a22', 2.4, 2.4, 0.05, 0, 0, 3.46); for (const x of [-1.6, 1.6]) cyl(bld, '#f2ead8', 0.18, 0.2, 3, x, 0, 3.6, 10);
  plane(bld, tex(512, 96, (k, W, H) => { rect(k, '#f2ead8', 0, 0, W, H); k.fillStyle = '#3a2a22'; k.font = '50px Lilita'; k.fillText('school of science & tech', 18, 64); }), 3.8, 0.7, 0, 3.4, 3.47); bld.position.set(0, 0, -10); g.add(bld);
  for (let i = 0; i < 5; i++) box(g, '#c8c4bc', 6 - i * 0.4, 0.18, 0.4, 0, i * 0.18, -6.2 - i * 0.4);
  cyl(g, '#c8c8d0', 0.05, 0.05, 7, 6, 0, -5, 6); const fl = box(g, '#3f7fb8', 1.2, 0.7, 0.02, 6.6, 6.2, -5);
  for (const x of [-9, -6, 9]) { cyl(g, '#6a4a2a', 0.15, 0.2, 1.6, x, 0, -4, 6); sph(g, '#4f9a4a', 1.3, x, 2.6, -4, { seg: 10 }); }
  const buses = []; for (let i = 0; i < 2; i++) { const b = new THREE.Group(); rbox(b, '#f2c14e', 6, 2.4, 2.2, 0, 0.3, 0, 0, 0.2); box(b, '#2a2a32', 5.4, 0.7, 2.24, -0.2, 1.4, 0); for (const x of [-2.2, 2.0]) for (const z of [-1.1, 1.1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 14), mat('#1e1e22')); w.rotation.x = Math.PI / 2; w.position.set(x, 0.42, z); b.add(w); } box(b, '#2a2a32', 6.02, 0.12, 2.22, 0, 1.0, 0); b.position.set(-6 + i * 7.5, 0, 4.5); b.visible = night; g.add(b); buses.push(b); }
  for (let i = 0; i < 4; i++) { const x = -12 + i * 8; cyl(g, '#3a3a44', 0.06, 0.08, 4, x, 0, 2.5, 6); if (night) { const L = new THREE.PointLight('#ffd8a0', 6, 10, 1.6); L.position.set(x, 3.9, 2.5); S.add(L); const s = glowSprite('#ffd8a0', 1.6, 0.8); s.position.set(x, 4.0, 2.5); S.add(s); } else sph(g, '#f2efe6', 0.18, x, 4.0, 2.5); }
  return { ...up(B), refs: { buses } };
}
export const schoolNight = () => schoolExt('night');

// ---------- classroom (lab benches) + cafeteria ----------
export function classroom() {
  const B = base({ sky: ['#d8ecf8', '#d8ecf8'], fog: '#5a6070', near: 14, far: 40, hemi: ['#f2f6ff', '#6a6050', 1.1], key: ['#fff4e0', 1.1, [-5, 6, 4]], shadowBox: 7 });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  room(g, { tiles: true, floor: '#d8d4c8', floor2: '#c8c4b8', wall: '#e8e2c8', wall2: '#d8d2b8', ceil: '#f2f2ec', ceilY: 3.4 }); fluoro(S, g, [-2, 0.6, 3], -0.6, 3.4);
  const board = plane(g, tex(1024, 384, (k, W, H) => { rect(k, '#2a4a3a', 0, 0, W, H); k.strokeStyle = '#a8784a'; k.lineWidth = 18; k.strokeRect(0, 0, W, H); k.strokeStyle = 'rgba(240,240,230,.8)'; k.lineWidth = 4; k.font = '46px Lilita'; k.fillStyle = 'rgba(240,240,230,.85)'; k.fillText('F = m · a', 80, 110); k.beginPath(); k.moveTo(520, 300); k.quadraticCurveTo(700, 40, 900, 300); k.stroke(); k.fillText('pop quiz friday', 80, 260); }), 4.2, 1.5, -0.4, 1.9, -2.97);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) { const x = -2.0 + c * 3.0, z = -1.2 + r * 1.9; box(g, '#2a2a32', 2.2, 0.06, 0.8, x, 0.9, z); box(g, '#e8e2d4', 2.0, 0.86, 0.7, x, 0.02, z); cyl(g, '#c8c8d0', 0.015, 0.015, 0.4, x + 0.7, 0.96, z - 0.25, 6); box(g, '#c8c8d0', 0.02, 0.02, 0.18, x + 0.7, 1.34, z - 0.17); for (const s of [-0.5, 0.5]) { cyl(g, '#3a3a44', 0.16, 0.16, 0.6, x + s, 0, z + 0.65, 10); } cyl(g, '#9ad0e8', 0.05, 0.05, 0.16, x - 0.5, 0.96, z, 8, { opacity: 0.6 }); cyl(g, '#6ad49a', 0.04, 0.05, 0.12, x - 0.3, 0.96, z + 0.1, 8, { opacity: 0.7 }); }
  cityWindow(g, -4.47, 1.9, 0.6, 2.6, 1.4, { ry: Math.PI / 2, day: true }); lightShaft(S, -3.4, 2.6, 0.6, { w: 2.4, h: 3, color: '#fff4d8', opacity: 0.12, ry: Math.PI / 2, rz: -0.5 });
  poster(g, 3.0, 2.2, -2.97, 0.9, 1.1, (k, w, h) => { rect(k, '#f2efe6', 0, 0, w, h); for (let i = 0; i < 5; i++) { k.fillStyle = ['#3f7fb8', '#d8463a', '#6aa84a', '#f2c14e', '#8a5a9a'][i]; k.beginPath(); k.arc(w / 2 + Math.cos(i * 1.26) * 60, h / 2 + Math.sin(i * 1.26) * 60, 16, 0, 7); k.fill(); } k.fillStyle = '#2a2a40'; k.beginPath(); k.arc(w / 2, h / 2, 26, 0, 7); k.fill(); });
  box(g, '#8a5a34', 1.4, 0.8, 0.7, 2.8, 0, -1.9); sph(g, '#e83a3a', 0.08, 2.5, 0.88, -1.9); const sk = new THREE.Mesh(new THREE.TorusKnotGeometry(0.1, 0.03, 40, 6), mat('#6ab8ff')); sk.position.set(3.0, 1.0, -1.9); g.add(sk);
  const clk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 20), mat('#f2efe6')); clk.rotation.x = Math.PI / 2; clk.position.set(2.4, 3.0, -2.97); g.add(clk);
  // density pass: periodic table, bulletin board, backpacks, books on benches, teacher's desk clutter, cabinets, flags, foreground framing
  poster(g, 1.15, 2.35, -2.97, 1.0, 0.7, (k, w, h) => { rect(k, '#f2efe6', 0, 0, w, h); for (let i = 0; i < 18; i++) for (let j = 0; j < 7; j++) if (!(j < 3 && i > 1 && i < 16)) { k.fillStyle = ['#9ad0e8', '#f2c14e', '#f2a0a0', '#b8e0a0'][(i + j) % 4]; k.fillRect(6 + i * 13.6, 26 + j * 21, 12, 19); } k.fillStyle = '#2a2a40'; k.font = '18px Lilita'; k.fillText('periodic table', 70, 18); });
  poster(g, -4.47, 2.1, -1.6, 1.4, 0.9, (k, w, h) => { rect(k, '#b8864a', 0, 0, w, h); for (let i = 0; i < 8; i++) { k.fillStyle = ['#f2efe6', '#f2c14e', '#9ad0e8', '#f2a0a0'][i % 4]; k.save(); k.translate(20 + (i % 4) * 60, 22 + Math.floor(i / 4) * 80); k.rotate((hash(i, 5) - 0.5) * 0.4); k.fillRect(0, 0, 50, 56); k.restore(); } k.fillStyle = '#d8463a'; k.font = '22px Lilita'; k.fillText('decathlon!', 150, 170); }, Math.PI / 2);
  for (const [x, z, c, r] of [[-2.6, -0.4, '#d8463a', 0.3], [0.9, 1.3, '#6aa84a', -0.4], [-1.4, 1.4, '#f2c14e', 0.8], [3.4, 0.6, '#8a5a9a', 0.2]]) backpack(g, x, z, c, r);
  for (const [x, z] of [[-2.4, -1.2], [0.6, -1.2], [-1.6, 0.7], [1.4, 0.7]]) books(g, x, 0.96, z, 3, { seed: Math.round(x * 3 + 7) });
  for (let i = 0; i < 4; i++) box(g, '#f2efe6', 0.21, 0.01, 0.29, 2.4 + i * 0.05, 0.8 + i * 0.01, -1.85, i * 0.2); cyl(g, '#3f7fb8', 0.05, 0.04, 0.1, 3.2, 0.8, -1.7, 10); sph(g, '#3f8ac8', 0.12, 3.4, 0.92, -2.05); cyl(g, '#8a5a34', 0.03, 0.05, 0.1, 3.4, 0.8, -2.05, 8);
  for (let i = 0; i < 3; i++) { box(g, '#c8b48a', 0.9, 1.0, 0.5, -3.9, 0, -2.6 + i * 0.95, 0); box(g, '#a8946a', 0.02, 0.8, 0.4, -3.44, 0.1, -2.6 + i * 0.95); }
  bunting(g, -4, 4, 3.25, -2.9, ['#3f7fb8', '#f2c14e', '#d8463a']);
  box(g, '#2a2a32', 2.4, 0.06, 0.8, -0.2, 0.9, 3.4); box(g, '#e8e2d4', 2.2, 0.86, 0.7, -0.2, 0.02, 3.4); backpack(g, 0.9, 3.0, '#3a3a44', 0.4);   // foreground bench edge for framing
  return { ...up(B), refs: { board } };
}
export function cafeteria() {
  const B = base({ sky: ['#d8ecf8', '#d8ecf8'], fog: '#5a6070', near: 16, far: 50, hemi: ['#f2f6ff', '#6a6050', 1.1], key: ['#fff4e0', 1.1, [-5, 7, 4]], shadowBox: 9 });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  room(g, { tiles: true, floor: '#e8e2d4', floor2: '#d8463a', wall: '#f2e6c8', wall2: '#e2d6b8', ceil: '#f2f2ec', ceilY: 3.8, w: 14 }); fluoro(S, g, [-3, 0, 3], 0, 3.8, { i: 1.2 });
  for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) { const x = -2.4 + c * 3.4, z = -1.4 + r * 2.4; lunchTable(g, x, z); tray(g, x - 0.4, 0.77, z + 0.15, 0.1); tray(g, x + 0.5, 0.77, z - 0.15, -0.2); }
  const line = new THREE.Group(); box(line, '#c8ccd2', 6, 0.95, 0.8, 0, 0, 0); box(line, '#c8e0ea', 5.8, 0.4, 0.3, 0, 1.2, -0.1, 0, { opacity: 0.35 }); for (let i = 0; i < 6; i++) box(line, ['#f2c14e', '#6aa84a', '#d8463a', '#e8a070'][i % 4], 0.6, 0.06, 0.4, -2.4 + i * 0.95, 0.95, 0); line.position.set(0, 0, -2.6); g.add(line);
  plane(g, tex(512, 128, (k, W, H) => { rect(k, '#3f7fb8', 0, 0, W, H); k.fillStyle = '#fff'; k.font = '64px Lilita'; k.fillText("today: tacos", 70, 86); }), 2.4, 0.6, 0, 2.6, -2.97);
  cityWindow(g, -4.47, 2.0, 1.0, 3.0, 1.6, { ry: Math.PI / 2, day: true }); plant(g, 4.0, -2.4, { s: 1.4 });
  for (let i = 0; i < 4; i++) cyl(g, ['#3f7fb8', '#6aa84a', '#5a5a62', '#d8463a'][i], 0.22, 0.2, 0.9, 5.6, 0, -2.0 + i * 0.6, 12);
  return { ...up(B), refs: {} };
}

// ---------- plane cabin (window seat pair, map line out the window) ----------
export function planeCabin() {
  const B = base({ sky: ['#7ab0e8', '#e8f2ff'], fog: '#c8d8e8', near: 10, far: 40, hemi: ['#f2f6ff', '#6a6a7a', 1.1], key: ['#fff4e0', 0.9, [-4, 5, 2]], shadowBox: 5 });
  const S = B.scene, g = new THREE.Group(); S.add(g); ground(g, '#5a5a7a', 10, 20, 0);
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 20, 28, 1, true), mat('#eceef2', { side: THREE.BackSide })); shell.rotation.x = Math.PI / 2; shell.position.set(0, 1.4, 0); g.add(shell);
  for (let i = 0; i < 6; i++) { const z = -6 + i * 1.6; for (const sx of [-1.4, -0.85, 0.85, 1.4]) { const s = new THREE.Group(); rbox(s, '#3a4a7a', 0.52, 0.5, 0.55, 0, 0.0, 0, 0, 0.06); rbox(s, '#3a4a7a', 0.52, 0.85, 0.16, 0, 0.45, -0.24, 0, 0.06); box(s, '#f2efe6', 0.4, 0.14, 0.04, 0, 1.12, -0.32); box(s, '#2a2a32', 0.5, 0.06, 0.4, 0, 0.6, 0.25).visible = false; s.position.set(sx, 0, z); g.add(s); } }
  for (let i = 0; i < 6; i++) { const z = -6 + i * 1.6 - 0.2; const w = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), mat('#cfe6ff', { basic: true })); w.scale.set(1, 1.35, 1); w.position.set(-2.18, 1.45, z); w.rotation.y = Math.PI / 2; g.add(w); const fr = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.26, 20), mat('#d8dce2')); fr.scale.set(1, 1.35, 1); fr.position.set(-2.17, 1.45, z); fr.rotation.y = Math.PI / 2; g.add(fr); }
  box(g, '#d8dce2', 1.0, 0.3, 20, -1.6, 2.4, 0); box(g, '#d8dce2', 1.0, 0.3, 20, 1.6, 2.4, 0); for (let i = 0; i < 10; i++) { box(g, '#f2f2f2', 0.04, 0.02, 0.6, 0, 3.3, -8 + i * 1.8, 0, { emissive: '#ffffff', ei: 0.8, cast: false }); }
  box(g, '#8a8ac0', 0.6, 0.005, 20, 0, 0, 0, 0, { cast: false });
  for (const z of [-9.5, 9.5]) { const cap = new THREE.Mesh(new THREE.CircleGeometry(2.3, 28), mat('#d8dce2', { side: THREE.DoubleSide })); cap.position.set(0, 1.4, z); g.add(cap); } box(g, '#c8ccd2', 0.8, 2.0, 0.04, 0, 0, -9.45); plane(g, tex(128, 48, (k, W, H) => { rect(k, '#2a2a32', 0, 0, W, H); k.fillStyle = '#6ad49a'; k.font = '30px Lilita'; k.fillText('exit', 36, 34); }), 0.3, 0.11, 0, 2.3, -9.4, { emissive: 1 });
  return { ...up(B), refs: {} };
}

// ---------- hotel room (the DC hack) ----------
export function hotelRoom() {
  const B = base({ sky: ['#1e2244', '#3a3060'], fog: '#2a2430', near: 12, far: 36, hemi: ['#e0d0c0', '#5a4030', 0.8], key: ['#ffd8a8', 0.6, [3, 6, 5]], shadowBox: 6 });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  room(g, { floor: '#6a5a7a', floor2: '#62526e', wall: '#e8d8b8', wall2: '#d8c8a8', ceil: '#f2ead8', ceilY: 3.2 });
  plane(g, tex(512, 128, (k, W, H) => { rect(k, '#e8d8b8', 0, 0, W, H); k.strokeStyle = 'rgba(160,120,80,.3)'; k.lineWidth = 2; for (let i = 0; i < 40; i++) { k.beginPath(); k.moveTo(i * 14, 0); k.lineTo(i * 14, H); k.stroke(); } }), 12, 3.2, 0, 1.6, -2.985);
  bed(g, -0.8, -1.6, { blanket: '#f2efe6', w: 1.8, l: 2.0, frame: '#5a3a22' }); box(g, '#8a2a3a', 1.9, 0.02, 0.4, -0.8, 0.62, -1.0); box(g, '#5a3a22', 2.2, 1.1, 0.08, -0.8, 0.4, -2.95);
  for (const x of [-2.1, 0.5]) { box(g, '#5a3a22', 0.5, 0.55, 0.45, x, 0, -2.6); tableLamp(S, g, x, 0.55, -2.65, { i: 1.6 }); }
  laptop(g, -0.6, 0.62, -1.2, { ry: 0.3, screen: '#6ad49a' }); const cables = new THREE.Group(); for (let i = 0; i < 3; i++) { const pts = [new THREE.Vector3(-0.6, 0.64, -1.2), new THREE.Vector3(-0.2 + i * 0.1, 0.66, -0.9), new THREE.Vector3(0.4 + i * 0.1, 0.62, -0.7)]; cables.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.01, 4), mat(['#d22a36', '#3f7fb8', '#2a2a32'][i]))); } g.add(cables);
  box(g, '#d22a36', 0.5, 0.05, 0.4, 0.4, 0.62, -0.7, 0.2); box(g, '#2f5aa8', 0.4, 0.04, 0.3, 0.42, 0.67, -0.7, 0.2);   // the suit laid out
  frames(g, -0.8, 2.2, -2.97, 1, { seed: 21 }); cityWindow(g, 2.6, 1.8, -2.97, 1.6, 1.4); for (const d of [-1, 1]) box(g, '#8a2a3a', 0.4, 2.2, 0.06, 2.6 + d * 1.05, 0.6, -2.9);
  box(g, '#5a3a22', 1.2, 0.8, 0.5, 3.6, 0, -1.0, -Math.PI / 2); box(g, '#2a2a32', 0.9, 0.55, 0.04, 3.85, 0.8, -1.0, -Math.PI / 2); chair(g, 2.6, 0.4, { ry: -0.8, c: '#5a3a22', seat: '#8a2a3a' });
  return { ...up(B), refs: { cables } };
}

// ---------- bridgeNight: a generic night bridge over a river, drones + the giant illusion monster (refs.monster) ----------
export function bridgeNight() {
  const B = base({ sky: ['#0a0e28', '#3a2a5a'], fog: '#1a1a3a', near: 30, far: 200, hemi: ['#7a7ad0', '#2a2a3a', 0.8], key: ['#9ab4ff', 0.8, [6, 12, 8]], shadowBox: 14 });
  const S = B.scene, g = new THREE.Group(); S.add(g); stars(S, 200, 12);
  const W = water(g, { c: '#14204a', w: 300, d: 300, y: -4, seg: 40 }); B.ups.push(t => waves(W, t, 0.08));
  const deck = new THREE.Group(); box(deck, '#5a5a6a', 60, 0.5, 6, 0, -0.5, 0); box(deck, '#3a3a44', 60, 0.02, 4, 0, 0, 0); for (let i = 0; i < 30; i++) box(deck, '#f2efe6', 0.8, 0.005, 0.1, -29 + i * 2, 0.012, 0, 0, { cast: false });
  for (const z of [-3, 3]) { box(deck, '#4a4a58', 60, 1.0, 0.25, 0, 0, z); for (let i = 0; i < 30; i++) box(deck, '#6a6a7a', 0.1, 1.1, 0.1, -29 + i * 2, 0, z); }
  for (const x of [-14, 14]) { const tw = new THREE.Group(); box(tw, '#6a6a7a', 3, 14, 3, 0, 0, -3.2); box(tw, '#6a6a7a', 3, 14, 3, 0, 0, 3.2); box(tw, '#5a5a6a', 3, 1.2, 9.4, 0, 12, 0); for (let r = 0; r < 3; r++) box(tw, '#ffd27a', 0.6, 1.2, 0.05, 0, 3 + r * 3, 1.68, 0, { emissive: '#ffb860', ei: 0.7 }); cone(tw, '#5a5a6a', 1.6, 2.5, 0, 14, -3.2, 4); cone(tw, '#5a5a6a', 1.6, 2.5, 0, 14, 3.2, 4); tw.position.set(x, -0.5, 0); deck.add(tw); }
  for (const z of [-3, 3]) { const pts = []; for (let i = 0; i <= 20; i++) { const x = -14 + i * 1.4; pts.push(new THREE.Vector3(x, 12.5 - Math.sin(i / 20 * Math.PI) * 9, z)); } deck.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.08, 5), mat('#8a8a9a'))); }
  deck.position.set(0, 0, -4); g.add(deck);
  for (let i = 0; i < 10; i++) { const x = -12 + i * 2.8; const s = glowSprite('#ffd8a0', 1.2, 0.8); s.position.set(x, 1.6, -1.0); S.add(s); cyl(g, '#3a3a44', 0.04, 0.05, 1.6, x, 0, -1.0, 6); }
  for (let i = 0; i < 24; i++) { const x = -80 + i * 7 + hash(i, 4) * 3, h = 10 + hash(i, 5) * 28; tower(g, x, -70 - hash(i, 6) * 15, 5, h, 5, { wall: '#2a2a4a', lit: '#ffd27a', seed: i + 60, emissive: 0.7, roof: '#1e1e34' }); }
  const drones = new THREE.Group(); for (let i = 0; i < 30; i++) { const d = new THREE.Group(); box(d, '#3a3a44', 0.6, 0.12, 0.6, 0, 0, 0); const e = sph(d, '#8af0c0', 0.07, 0, -0.06, 0.3, { material: mat('#8af0c0', { basic: true }) }); const s = glowSprite('#8af0c0', 0.8, 0.6); s.position.set(0, -0.06, 0.3); d.add(s); d.position.set(-14 + hash(i, 2) * 28, 4 + hash(i, 3) * 9, -10 - hash(i, 4) * 10); drones.add(d); } S.add(drones);
  B.ups.push(t => drones.children.forEach((d, i) => { d.position.y += Math.sin(t * 2 + i) * 0.004; }));
  const monster = new THREE.Group(); for (let i = 0; i < 30; i++) { const s = glowSprite(i % 3 ? '#6ad49a' : '#c860ff', 6 + hash(i, 2) * 6, 0.35); s.position.set((hash(i, 3) - 0.5) * 10, 4 + hash(i, 4) * 14, (hash(i, 5) - 0.5) * 4); monster.add(s); } for (const d of [-1, 1]) { const e = glowSprite('#f6ffe0', 2.6, 0.95); e.position.set(d * 2, 15, 2); monster.add(e); } monster.position.set(0, 0, -24); S.add(monster);
  B.ups.push(t => monster.children.forEach((s, i) => { s.position.y += Math.sin(t * 1.2 + i) * 0.01; s.material.opacity = (i >= 30 ? 0.95 : 0.3 + 0.1 * Math.sin(t * 2 + i)); }));
  return { ...up(B), refs: { drones, monster } };
}

// =====================================================================================================
// Captain America episode sets ("Where Is Old Steve Rogers?"). Appended to sets_ep1.js by build_sets.py (shares its helpers).
// Contract: { scene, update(t), refs: { ins:[x,y,z] insert target, fx(name, t, k) per-shot toggles } }. Our own generic designs only.
// =====================================================================================================
function shieldTex() { return tex(256, 256, (k, W) => { const c = W / 2; for (const [r, col] of [[128, '#c8323c'], [100, '#f2efe6'], [74, '#c8323c'], [50, '#2f5aa8']]) { k.fillStyle = col; k.beginPath(); k.arc(c, c, r, 0, 7); k.fill(); }
  k.fillStyle = '#f2efe6'; k.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 18 : 44; k.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); } k.fill();
  const gl = k.createLinearGradient(0, 0, W, W); gl.addColorStop(0, 'rgba(255,255,255,.35)'); gl.addColorStop(0.5, 'rgba(255,255,255,0)'); k.fillStyle = gl; k.beginPath(); k.arc(c, c, 128, 0, 7); k.fill(); }); }
function shield3d(g, x, y, z, r = 0.38, { rx = Math.PI / 2, ry = 0 } = {}) { const t = shieldTex(); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.04, 40), [mat('#9aa0aa'), new THREE.MeshLambertMaterial({ map: t }), new THREE.MeshLambertMaterial({ map: t })]);
  m.rotation.set(rx, ry, 0); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; }
function bench(g, x, z, { ry = 0, c = '#7a5232', w = 1.8 } = {}) { const b = new THREE.Group(); for (let i = 0; i < 3; i++) box(b, i % 2 ? c : shade(c), w, 0.04, 0.13, 0, 0.43, -0.16 + i * 0.15); for (let i = 0; i < 2; i++) box(b, c, w, 0.12, 0.035, 0, 0.62 + i * 0.16, 0.25, 0, {});
  for (const sx of [-w / 2 + 0.12, w / 2 - 0.12]) { box(b, '#2a2a32', 0.05, 0.43, 0.42, sx, 0, 0); box(b, '#2a2a32', 0.05, 0.5, 0.05, sx, 0.43, 0.25); } b.position.set(x, 0, z); b.rotation.y = ry; g.add(b); blob(g, x, z, w * 0.6, 0.4); return b; }
function pine(g, x, z, h = 3, snow = false) { cyl(g, '#4a3424', 0.08, 0.12, h * 0.3, x, 0, z, 6); for (let i = 0; i < 3; i++) cone(g, i % 2 ? '#2e5a3e' : '#244a32', h * (0.42 - i * 0.1), h * 0.42, x, h * (0.22 + i * 0.22), z, 7); if (snow) cone(g, '#f2f6fa', h * 0.12, h * 0.16, x, h * 0.84, z, 7); }
function flatHero(g, x, z, c, s = 1, seed = 0) { const b = new THREE.Group(); const m = mat(c); const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.7, 4, 8), m); body.position.y = 0.6; b.add(body); const h = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), m); h.position.y = 1.32; b.add(h);
  if (hash(seed, 3) > 0.5) { const cp = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.9), mat(shade(c), { side: THREE.DoubleSide })); cp.position.set(0, 0.75, -0.2); b.add(cp); } b.position.set(x, 0, z); b.scale.setScalar(s); g.add(b); return b; }
function photoTex(kind) { return tex(256, 320, (k, W, H) => { rect(k, '#c89a5a', 0, 0, W, H); rect(k, '#f2ead8', 18, 18, W - 36, H - 36); rect(k, '#cfe0e8', 30, 30, W - 60, H - 60);
  const fig = (x, hair, s = 1) => { k.fillStyle = '#3a4a6a'; k.beginPath(); k.ellipse(x, 250, 46 * s, 70 * s, 0, Math.PI, 0); k.fill(); k.fillStyle = '#ecc19c'; k.beginPath(); k.arc(x, 150 + (1 - s) * 60, 34 * s, 0, 7); k.fill(); k.fillStyle = hair; k.beginPath(); k.arc(x, 140 + (1 - s) * 60, 34 * s, Math.PI, 0); k.fill(); };
  if (kind === 'q') { fig(128, '#7a5a3a'); k.fillStyle = '#c8322e'; k.font = '120px Lilita'; k.textAlign = 'center'; k.fillText('?', 128, 190); }
  else if (kind === 'away') { k.fillStyle = '#3a4a6a'; k.beginPath(); k.ellipse(128, 250, 50, 70, 0, Math.PI, 0); k.fill(); k.fillStyle = '#6a3e22'; k.beginPath(); k.arc(128, 150, 38, 0, 7); k.fill(); }
  else { fig(kind === 'baby' ? 100 : 128, '#e8c66a'); if (kind === 'baby') { k.fillStyle = '#d8e6f2'; k.beginPath(); k.ellipse(170, 230, 34, 24, 0, 0, 7); k.fill(); k.fillStyle = '#f2c8a8'; k.beginPath(); k.arc(150, 222, 14, 0, 7); k.fill(); } } }); }

// ---- lakeBench: the bench by a lake at sunset ----
export function lakeBench() {
  const B = base({ sky: ['#5a7ab8', '#ffb87a'], fog: '#f2b890', near: 20, far: 120, hemi: ['#ffe2c0', '#5a6a4a', 1.15], key: ['#ffb070', 1.6, [-6, 4, -12]], shadowBox: 10 });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  ground(g, '#7a9a52', 60, 30, 0).position.z = 8; for (let i = 0; i < 80; i++) cone(g, i % 2 ? '#8aaa5a' : '#6a8a42', 0.04, 0.18 + hash(i, 2) * 0.12, -6 + hash(i, 3) * 12, 0, -1.6 + hash(i, 4) * 5, 3);
  box(g, '#c8b48a', 30, 0.06, 1.6, 0, 0, -2.2); const w = water(g, { c: '#e89a6a', w: 120, d: 60, y: -0.1, seg: 50 }); w.position.z = -33; B.ups.push(t => waves(w, t, 0.04));
  disc(S, '#ffd890', 5, -14, 6, -90, 3.2); for (let i = 0; i < 7; i++) { const x = -40 + i * 13; cone(g, i % 2 ? '#7a6a8a' : '#6a5a7a', 9 + hash(i, 5) * 4, 4 + hash(i, 6) * 3, x, 0, -70, 6); }
  for (const [x, z] of [[-4.2, -1.2], [4.6, -0.6], [6, 1.5]]) { cyl(g, '#5a4030', 0.14, 0.2, 2.4, x, 0, z, 7); sph(g, '#4f7a3a', 1.1, x, 2.9, z); sph(g, '#5a8a42', 0.8, x + 0.5, 2.5, z + 0.3); }
  const bn = bench(g, 0, 0, { ry: 0 });   // seat faces the camera (+z); 'benchBack' turns it to face the lake for back views
  const shield = shield3d(g, 0.55, 0.47, 0.05, 0.3, { rx: 0 }); shield.rotation.set(-Math.PI / 2, 0, 0); shield.visible = false;
  const glow = lightShaft(g, -3, 4, -6, { w: 3, h: 9, color: '#ffd090', opacity: 0.1, rz: 0.5 });
  const dust = motes(S, { n: 90, box: [10, 3, 6], center: [0, 1.5, -1], color: '#ffe2b0', size: 0.04, seed: 21, opacity: 0.6 }); B.ups.push(t => dust.userData.update(t));
  return { ...up(B), refs: { ins: [0, 0.9, 0], fx: (n) => { shield.visible = n === 'benchShield'; bn.rotation.y = n === 'benchBack' ? Math.PI : 0; } } };
}
// ---- theater: dark cinema; audience faces the screen (screen at -z) ----
export function theater() {
  const B = base({ sky: ['#120a18', '#120a18'], fog: '#120a18', near: 10, far: 40, hemi: ['#6a7aa8', '#1a0e14', 0.6], key: ['#a8c0ff', 0.9, [0, 4, -8]], shadowBox: 8 });
  const S = B.scene, g = new THREE.Group(); S.add(g); ground(g, '#3a1e28', 30, 30, 0);
  for (let r = 0; r < 4; r++) { box(g, '#2a1218', 12, 0.25 * r, 1.2, 0, 0, r * 1.2 + 0.6); for (let i = 0; i < 9; i++) { const x = -4 + i, z = r * 1.2 + 0.25, y = 0.25 * r; rbox(g, '#8a1e2a', 0.8, 0.4, 0.55, x, y + 0.05, z); rbox(g, '#a8263a', 0.8, 0.85, 0.12, x, y + 0.05, z + 0.32); } }
  const scr = tex(1024, 432, (k, W, H) => { rect(k, '#0a0a0e', 0, 0, W, H); }); const screen = plane(g, scr, 14, 5.9, 0, 3.6, -7, { emissive: 1 });
  const teaser = tex(1024, 432, (k, W, H) => { rect(k, '#050507', 0, 0, W, H); k.fillStyle = '#f2efe6'; k.font = '72px Lilita'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('STEVE ROGERS WILL RETURN', W / 2, H / 2); });
  const bright = tex(64, 32, (k, W, H) => { const gr = k.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#9ac8ff'); gr.addColorStop(1, '#ffd8a0'); k.fillStyle = gr; k.fillRect(0, 0, W, H); });
  const L = new THREE.PointLight('#9ac0ff', 6, 18, 1.4); L.position.set(0, 3, -5); S.add(L);
  for (const x of [-6.5, 6.5]) { box(g, '#5a1a24', 0.6, 7, 0.4, x, 0, -6.8); for (let j = 0; j < 4; j++) { const s = glowSprite('#ffb870', 0.5, 0.6); s.position.set(x * 0.98, 1.5 + j * 1.4, -4 + j); S.add(s); } }
  return { ...up(B), refs: { ins: [0, 3.6, -7], fx: (n, t) => { screen.material.map = n === 'teaser' ? (t > 0.5 ? teaser : scr) : n === 'dark' ? scr : bright; screen.material.emissiveMap = screen.material.map; screen.material.needsUpdate = true; L.intensity = n === 'teaser' || n === 'dark' ? 1.2 : 6 + Math.sin(t * 5) * 1.5; } } };
}
// ---- ice: arctic whiteout; frozen shadow; the plane dives ----
export function ice() {
  const B = base({ sky: ['#9ab8d8', '#eef4fa'], fog: '#e4eef6', near: 12, far: 80, hemi: ['#f2f8ff', '#8aa0b8', 1.3], key: ['#e8f2ff', 0.9, [-6, 10, 4]], shadowBox: 10 });
  const S = B.scene, g = new THREE.Group(); S.add(g); ground(g, '#dfeaf2', 120, 120, 0);
  for (let i = 0; i < 26; i++) { const x = -20 + hash(i, 2) * 40, z = -30 + hash(i, 3) * 26; ico(g, i % 2 ? '#cfe0ee' : '#e8f2fa', 0.6 + hash(i, 4) * 1.6, x, 0.2, z); }
  const slab = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.5, 2.2), new THREE.MeshLambertMaterial({ color: '#a8d0ea', transparent: true, opacity: 0.85 })); slab.position.set(0, 0.25, 0); g.add(slab);
  const sil = plane(g, tex(256, 512, (k, W, H) => { k.fillStyle = 'rgba(30,50,80,.75)'; k.beginPath(); k.arc(W / 2, 80, 46, 0, 7); k.fill(); k.beginPath(); k.roundRect(W / 2 - 70, 130, 140, 220, 30); k.fill(); k.fillRect(W / 2 - 60, 330, 50, 170); k.fillRect(W / 2 + 10, 330, 50, 170); }), 0.7, 1.4, 0, 0.18, 0, { rx: -Math.PI / 2, basic: true });
  const clock = plane(g, tex(256, 256, (k, W) => { k.strokeStyle = 'rgba(40,70,110,.8)'; k.lineWidth = 10; k.beginPath(); k.arc(W / 2, W / 2, 110, 0, 7); k.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 7; k.fillStyle = 'rgba(40,70,110,.8)'; k.fillRect(W / 2 + Math.cos(a) * 90 - 4, W / 2 + Math.sin(a) * 90 - 4, 8, 8); } }), 1.1, 1.1, 0.9, 0.52, 0.3, { rx: -Math.PI / 2, basic: true });
  const hand = box(g, '#284a78', 0.04, 0.01, 0.42, 0.9, 0.53, 0.3); hand.geometry.translate(0, 0, -0.18);
  const pl = new THREE.Group(); rbox(pl, '#7a8a6a', 0.7, 0.5, 4.2, 0, 0, 0, 0, 0.2); box(pl, '#6a7a5a', 6, 0.08, 1.0, 0, 0.2, 0.2); box(pl, '#6a7a5a', 2, 0.06, 0.6, 0, 0.3, 1.9); box(pl, '#6a7a5a', 0.06, 0.8, 0.6, 0, 0.3, 1.9); pl.position.set(-8, 8, -16); S.add(pl);
  const snow = motes(S, { n: 260, box: [16, 8, 12], center: [0, 12, -2], color: '#ffffff', size: 0.06, rise: -0.6, seed: 9, opacity: 0.9 }); B.ups.push(t => snow.userData.update(t));
  return { ...up(B), refs: { ins: [0, 0.3, 0], fx: (n, t, k) => { pl.visible = n === 'dive'; if (pl.visible) { pl.position.set(-10 + k * 14, 9 - k * 9.5, -18 + k * 8); pl.rotation.set(0.5 + k * 0.3, 0.9, 0.15); } clock.visible = hand.visible = n === 'clock'; hand.rotation.y = -t * 9; sil.visible = n !== 'dive'; } } };
}
// ---- timeline: deep-blue space stage under the 2D timeline graphics ----
export function timeline() {
  const B = base({ sky: ['#070b22', '#1a2458'], fog: '#0c1232', near: 30, far: 160, hemi: ['#6a7ad0', '#140a24', 0.8], key: ['#a8b8ff', 0.6, [0, 8, 6]], shadowBox: 8 });
  const S = B.scene; stars(S, 500, 11); const m = motes(S, { n: 160, box: [20, 10, 10], center: [0, 2, -4], color: '#8ab0ff', size: 0.05, seed: 31, opacity: 0.7 }); B.ups.push(t => m.userData.update(t));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.03, 8, 80), mat('#4a6ad0', { basic: true })); ring.position.set(0, 1.6, -6); S.add(ring); B.ups.push(t => { ring.rotation.z = t * 0.1; });
  return { ...up(B), refs: { ins: [0, 1.6, 0] } };
}
// ---- museum: marble hall, the glass case ----
export function museum() {
  const B = base({ sky: ['#e8e2d8', '#e8e2d8'], fog: '#e2dacc', near: 16, far: 60, hemi: ['#fff6e8', '#8a7a6a', 1.0], key: ['#fff0d8', 1.0, [-4, 9, 5]], shadowBox: 10 });
  const S = B.scene, g = new THREE.Group(); S.add(g); room(g, { floor: '#d8d0c4', floor2: '#c8c0b2', wall: '#e8e0d2', wall2: '#ddd4c4', ceil: '#f2ece2', tiles: true, right: true, ceilY: 6, w: 16 });
  for (const x of [-5, -2.5, 2.5, 5]) { cyl(g, '#f2ece2', 0.3, 0.3, 6, x, 0, -2.6, 16); box(g, '#e2dacc', 0.8, 0.2, 0.8, x, 0, -2.6); }
  for (const x of [-3.7, 3.7]) frames(g, x, 2.6, -2.95, 1, { seed: x > 0 ? 4 : 9 });
  box(g, '#3a3a42', 1.1, 0.9, 1.1, 0, 0, -1.0); box(g, '#2a2a32', 1.14, 0.06, 1.14, 0, 0.9, -1.0);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.1, 1.0), new THREE.MeshLambertMaterial({ color: '#d8eef8', transparent: true, opacity: 0.32, emissive: '#9ac8e0', emissiveIntensity: 0.25, depthWrite: false })); glass.position.set(0, 1.51, -1.0); g.add(glass);
  for (const [x, z] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) box(g, '#c9ccd4', 0.025, 1.1, 0.025, x, 0.96, -1.0 + z); for (const y of [0.96, 2.04]) { box(g, '#c9ccd4', 1.02, 0.025, 0.025, 0, y, -1.5); box(g, '#c9ccd4', 1.02, 0.025, 0.025, 0, y, -0.5); box(g, '#c9ccd4', 0.025, 0.025, 1.02, -0.5, y, -1.0); box(g, '#c9ccd4', 0.025, 0.025, 1.02, 0.5, y, -1.0); }
  const shield = shield3d(g, 0, 1.42, -1.0, 0.36, { rx: Math.PI / 2 - 0.12 }); const sh = lightShaft(g, 0, 5.8, -1.0, { w: 1.2, h: 5, color: '#fff2d0', opacity: 0.18, rz: 0 });
  const L = new THREE.SpotLight('#fff2d0', 18, 9, 0.35, 0.5, 1.4); L.position.set(0, 5.8, -1); L.target.position.set(0, 1.3, -1); S.add(L, L.target);
  for (let i = 0; i < 4; i++) { cyl(g, '#c8a050', 0.03, 0.03, 0.9, -1.6 + (i % 2) * 3.2, 0, -0.2 + Math.floor(i / 2) * 0.01, 8); } box(g, '#8a1e2a', 3.2, 0.05, 0.02, 0, 0.82, -0.2);
  return { ...up(B), refs: { ins: [0, 1.42, -1.0], fx: (n) => { shield.visible = n !== 'empty'; } } };
}
// ---- brooklyn: 1940s alley + recruitment office posters ----
export function brooklyn() {
  const B = base({ sky: ['#8aa0b8', '#e8d2b0'], fog: '#d8c4a4', near: 14, far: 60, hemi: ['#ffeed8', '#5a4a3a', 1.05], key: ['#ffd8a8', 1.2, [-5, 9, 4]], shadowBox: 9 });
  const S = B.scene, g = new THREE.Group(); S.add(g); ground(g, '#7a7068', 40, 40, 0);
  const brick = tex(512, 512, (k, W, H) => { rect(k, '#8a4a3a', 0, 0, W, H); for (let j = 0; j < 32; j++) for (let i = 0; i < 9; i++) { k.fillStyle = ['#9a5442', '#7e4234', '#a45e48'][(i * 5 + j * 3) % 3]; k.fillRect(i * 60 + (j % 2) * 30 - 30, j * 16, 56, 13); } });
  brick.wrapS = brick.wrapT = THREE.RepeatWrapping; brick.repeat.set(3, 2);
  for (const x of [-2.4, 2.4]) { const w = plane(g, brick, 12, 8, x, 4, 0, { ry: x < 0 ? Math.PI / 2 : -Math.PI / 2 }); }
  plane(g, brick, 6, 8, 0, 4, -6);
  for (let i = 0; i < 3; i++) { box(g, '#2a2a30', 1.4, 0.05, 0.7, -2.0, 1.8 + i * 1.6, -2 + i * 0.4); for (let j = 0; j < 5; j++) box(g, '#2a2a30', 0.03, 0.5, 0.03, -2.6 + j * 0.3, 1.8 + i * 1.6, -1.65 + i * 0.4); }
  for (const [x, z] of [[1.8, -1.2], [1.9, -0.4]]) { cyl(g, '#6a6e72', 0.28, 0.25, 0.7, x, 0, z, 12); cyl(g, '#5a5e62', 0.3, 0.3, 0.06, x, 0.7, z, 12); }
  crate(g, -1.7, 0.6, 0.8, 0.3); for (const [y, z, txt, bg] of [[2.0, -3.5, 'ENLIST', '#2f5aa8'], [2.2, -1.0, 'WAR BONDS', '#c8323c']]) sign(g, 2.37, y, z, txt, { w: 1.1, h: 0.6, bg, fg: '#f2efe6', ry: -Math.PI / 2 });
  const lamp = sph(g, '#fff0c0', 0.12, -2.2, 3.2, 0.6, { material: mat('#fff0c0', { basic: true }) }); const s = glowSprite('#ffc870', 1.3, 0.6); s.position.set(-2.2, 3.2, 0.6); S.add(s);
  const st = smokeColumn(S, 1.9, 0.75, -0.8, { n: 6, color: '#c8c0b8', size: 0.3, rise: 0.4, opacity: 0.35, seed: 5 }); B.ups.push(t => st.update(t));
  return { ...up(B), refs: { ins: [0, 1.2, 0] } };
}
// ---- lab: the serum lab (pod, exam table, shield table) ----
export function lab() {
  const B = base({ sky: ['#2a3a4a', '#2a3a4a'], fog: '#1e2a36', near: 14, far: 50, hemi: ['#a8d0e8', '#2a2a32', 0.95], key: ['#cfe8ff', 1.0, [-3, 8, 5]], shadowBox: 9 });
  const S = B.scene, g = new THREE.Group(); S.add(g); room(g, { floor: '#5a6470', floor2: '#525c68', wall: '#7a8a96', wall2: '#6a7a86', ceil: '#4a5560', tiles: true, right: true, ceilY: 5, w: 14 });
  for (let i = 0; i < 6; i++) { box(g, '#4a5560', 0.3, 5, 0.2, -6 + i * 2.4, 0, -2.88); const b = box(g, '#9ad0ff', 0.6, 0.08, 0.04, -6 + i * 2.4 + 1.2, 3.6, -2.95, 0, { emissive: '#9ad0ff', ei: 1, cast: false }); }
  const pod = new THREE.Group(); cyl(pod, '#9aa4b2', 0.8, 0.85, 0.35, 0, 0, 0, 24); cyl(pod, '#9aa4b2', 0.85, 0.8, 0.35, 0, 2.55, 0, 24);
  const glassM = new THREE.MeshLambertMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.25, emissive: '#9ad0ff', emissiveIntensity: 0.1, depthWrite: false }); const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 2.2, 24, 1, true), glassM); gl.position.y = 1.45; pod.add(gl);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; box(pod, '#7a8494', 0.08, 2.2, 0.08, Math.cos(a) * 0.76, 0.35, Math.sin(a) * 0.76); } pod.position.set(-1.6, 0, -1.3); g.add(pod);
  const podL = new THREE.PointLight('#bfe4ff', 0, 8, 1.4); podL.position.set(-1.6, 1.5, -0.6); S.add(podL); const podG = glowSprite('#dff2ff', 6, 0); podG.position.set(-1.6, 1.5, -0.8); S.add(podG);
  box(g, '#d8dce2', 2.0, 0.08, 0.8, 1.6, 0.75, -0.9); for (const sx of [0.8, 2.4]) box(g, '#7a8494', 0.06, 0.75, 0.6, sx, 0, -0.9);
  for (let i = 0; i < 4; i++) monitorBox(g, -4 + i * 0.6, 1.0, -2.6, { screen: ['#7ad0a0', '#9ad0ff', '#f2c14e', '#9ad0ff'][i], beige: true }); desk(g, -3.1, -2.5, { w: 2.6, c: '#8a94a0' });
  const tbl = box(g, '#5a4a3a', 1.4, 0.06, 0.8, 3.4, 0.85, -1.6); for (const sx of [2.8, 4.0]) box(g, '#3a3028', 0.06, 0.85, 0.06, sx, 0, -1.6);
  const shield = shield3d(g, 3.4, 0.93, -1.6, 0.36, { rx: 0 }); shield.rotation.set(-Math.PI / 2 + 0.05, 0, 0);
  const stG = new THREE.Group(); S.add(stG); const steam = smokeColumn(stG, -1.6, 0.4, -1.0, { n: 14, color: '#f2f6fa', size: 0.8, rise: 0.7, opacity: 0.45, seed: 15 }); B.ups.push(t => steam.update(t));
  return { ...up(B), refs: { ins: [3.4, 0.95, -1.6], pod: [-1.6, 1.5, -1.3], fx: (n, t, k) => { const glow = n === 'podGlow' ? Math.min(1, t / 0.6) : 0; podL.intensity = glow * 30; podG.material.opacity = glow * 0.9; glassM.emissiveIntensity = 0.1 + glow * 2; stG.visible = n === 'steam'; } } };
}
// ---- stage: a 1940s war-bond show / modern rally stage ----
export function stage() {
  const B = base({ sky: ['#1a0e18', '#1a0e18'], fog: '#1a0e18', near: 14, far: 40, hemi: ['#ffd8b0', '#2a1018', 0.85], key: ['#ffe0b0', 1.4, [2, 7, 6]], shadowBox: 8 });
  const S = B.scene, g = new THREE.Group(); S.add(g); ground(g, '#2a1a1e', 30, 30, 0); box(g, '#8a5a34', 10, 0.5, 4, 0, -0.5, -0.5);
  const back = plane(g, tex(1024, 512, (k, W, H) => { rect(k, '#2f5aa8', 0, 0, W, H); for (let i = 0; i < 7; i++) rect(k, i % 2 ? '#f2efe6' : '#c8323c', 0, H * 0.55 + i * 33, W, 33); k.fillStyle = '#f2efe6'; for (let i = 0; i < 24; i++) { k.save(); k.translate(60 + (i % 12) * 85, 50 + Math.floor(i / 12) * 110); k.beginPath(); for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, r = j % 2 ? 10 : 26; k.lineTo(Math.cos(a) * r, Math.sin(a) * r); } k.fill(); k.restore(); } }), 9, 4.5, 0, 2.25, -2.4);
  for (const x of [-4.8, 4.8]) { const c = box(g, '#8a1e2a', 1.6, 6, 0.3, x, 0, -2.2); } box(g, '#8a1e2a', 11, 1.0, 0.3, 0, 5, -2.2);
  bunting(g, -4, 4, 4.6, -2.0, ['#c8323c', '#f2efe6', '#2f5aa8'], 0.4);
  for (let i = 0; i < 9; i++) { const x = -4 + i; cyl(g, '#3a3a42', 0.1, 0.12, 0.12, x, 0, 1.3, 8); const s = glowSprite('#ffd8a0', 0.8, 0.7); s.position.set(x, 0.18, 1.3); S.add(s); }
  const fw = []; for (let i = 0; i < 5; i++) { const s = glowSprite(['#ff6a5a', '#fff0a0', '#7ab0ff'][i % 3], 3, 0); s.position.set(-4 + i * 2, 5 + hash(i, 2) * 2, -3.5); S.add(s); fw.push(s); }
  return { ...up(B), refs: { ins: [0, 1.3, 0], fx: (n, t) => fw.forEach((s, i) => { const ph = (t * 1.3 + i * 0.37) % 1; s.material.opacity = n === 'fireworks' ? Math.max(0, 1 - ph) * 0.9 : 0; s.scale.setScalar(1 + ph * 4); }) } };
}
// ---- warForest: snowy WWII pine forest, factory door, field radio ----
export function warForest() {
  const B = base({ sky: ['#5a6a88', '#d8c8b8'], fog: '#c8c4c4', near: 10, far: 50, hemi: ['#e8ecf2', '#5a5048', 1.0], key: ['#ffe0c0', 1.0, [-6, 8, 3]], shadowBox: 10 });
  const S = B.scene, g = new THREE.Group(); S.add(g); ground(g, '#e8eef2', 80, 80, 0);
  for (let i = 0; i < 40; i++) { const x = -14 + hash(i, 5) * 28, z = -18 + hash(i, 6) * 16; if (Math.abs(x) < 2 && z > -4) continue; pine(g, x, z, 3 + hash(i, 7) * 3, true); }
  for (let i = 0; i < 6; i++) pine(g, (i % 2 ? 1 : -1) * (3.5 + i), 1.5 + hash(i, 9) * 2, 3.5, true);
  box(g, '#5a5a5a', 6, 4, 0.6, 6, 0, -5); box(g, '#2a2a2e', 1.2, 2.2, 0.1, 5, 0, -4.68); sign(g, 6.8, 2.8, -4.68, 'FACTORY', { w: 1.4, h: 0.4, bg: '#2a2a2e', fg: '#c8323c' });
  const spG = new THREE.Group(); S.add(spG); const spk = smokeColumn(spG, 5, 1.2, -4.3, { n: 10, color: '#ffb84a', size: 0.12, rise: 1.4, opacity: 0.9, life: 1.2, wind: 0.8, seed: 41 }); B.ups.push(t => spk.update(t));
  box(g, '#5a4a3a', 0.8, 0.05, 0.5, -1.5, 0.7, -1.2); box(g, '#3a4a3a', 0.4, 0.3, 0.25, -1.5, 0.75, -1.2); cyl(g, '#2a2a2e', 0.01, 0.01, 0.7, -1.38, 1.05, -1.2, 4);
  const snow = motes(S, { n: 200, box: [14, 6, 10], center: [0, 9, -2], color: '#ffffff', size: 0.05, rise: -0.4, seed: 8, opacity: 0.85 }); B.ups.push(t => snow.userData.update(t));
  return { ...up(B), refs: { ins: [-1.5, 0.9, -1.2], fx: (n) => { spG.visible = n === 'sparks'; } } };
}
// ---- hospital: vintage-style bedroom (fake 1940s room / Peggy's room), photo frames on the bedside table ----
export function hospital() {
  const B = base({ sky: ['#e8dcc8', '#e8dcc8'], fog: '#e2d4bc', near: 14, far: 40, hemi: ['#fff2dc', '#7a6a58', 1.05], key: ['#ffe2b8', 1.2, [4, 7, 5]], shadowBox: 8 });
  const S = B.scene, g = new THREE.Group(); S.add(g); room(g, { floor: '#9a6e48', floor2: '#8e6440', wall: '#d8c8a8', wall2: '#c8b898', ceilY: 4, w: 12 });
  bed(g, -0.2, -1.6, { blanket: '#d8e2ea', frame: '#d8d4cc' }); cityWindow(g, -2.6, 1.0, -2.98, 1.4, 1.6, { day: true });
  box(g, '#8a5a34', 0.6, 0.6, 0.45, 1.25, 0, -2.2); tableLamp(S, g, 1.4, 0.6, -2.35); box(g, '#5a3a22', 0.36, 0.26, 0.22, -1.45, 0.6, -2.3);
  const fr = []; for (let i = 0; i < 2; i++) { const p = plane(g, photoTex('away'), 0.2, 0.25, 1.05 + i * 0.22, 0.75, -2.05 + i * 0.02, { ry: 0.12 - i * 0.24 }); fr.push(p); }
  const T = { away: photoTex('away'), q: photoTex('q'), blond: photoTex('blond'), baby: photoTex('baby') };
  box(g, '#6a4428', 0.4, 0.3, 0.3, -1.4, 0.6, -2.3); plant(g, 2.6, -2.4, { s: 1.1 }); frames(g, 1.0, 2.4, -2.95, 2, { seed: 7 });
  return { ...up(B), refs: { ins: [1.15, 0.75, -2.05], fx: (n) => fr.forEach(p => { p.material.map = n === 'photoBlond' ? T.blond : n === 'photoBaby' ? T.baby : T.away; p.material.needsUpdate = true; }) } };
}
// ---- airport: grey runway, hangar, tower; the dropped shield ----
export function airport() {
  const B = base({ sky: ['#7a8aa0', '#d8dce2'], fog: '#c8ccd2', near: 16, far: 90, hemi: ['#e8ecf2', '#5a5a5a', 1.05], key: ['#f2f2f2', 1.1, [-6, 10, 5]], shadowBox: 12 });
  const S = B.scene, g = new THREE.Group(); S.add(g); ground(g, '#6a6e72', 120, 120, 0);
  for (let i = 0; i < 12; i++) box(g, '#f2efe6', 0.25, 0.005, 2.2, 0, 0, 6 - i * 5, 0, { cast: false }); box(g, '#f2c14e', 0.12, 0.005, 80, -4.5, 0, -20, 0, { cast: false });
  box(g, '#8a8e96', 16, 7, 8, -14, 0, -24); box(g, '#3a3e46', 10, 5, 0.1, -14, 0, -19.95); cyl(g, '#c8ccd2', 1, 1.2, 12, 16, 0, -40, 10); cyl(g, '#5a7a9a', 2, 2, 1.6, 16, 12, -40, 10);
  for (let i = 0; i < 6; i++) cone(g, '#e8743a', 0.12, 0.4, 3 + i * 0.8, 0, 2 - i * 1.5, 8);
  const shield = shield3d(g, 0.4, 0.03, 0.6, 0.38, { rx: 0 }); shield.rotation.set(-Math.PI / 2, 0, 0.4); shield.visible = false;
  return { ...up(B), refs: { ins: [0.4, 0.05, 0.6], fx: (n) => { shield.visible = n === 'dropShield'; } } };
}
// ---- battlefield: ash, dust, ruins, a cut-out army; the time platform ----
export function battlefield() {
  const B = base({ sky: ['#5a3a3a', '#e8a06a'], fog: '#c88a64', near: 10, far: 70, hemi: ['#ffd0a0', '#4a2a22', 1.0], key: ['#ffb070', 1.3, [-8, 6, 4]], shadowBox: 12 });
  const S = B.scene, g = new THREE.Group(); S.add(g); ground(g, '#8a7464', 120, 120, 0);
  for (let i = 0; i < 40; i++) { const x = -14 + hash(i, 2) * 28, z = -20 + hash(i, 3) * 14; ico(g, i % 2 ? '#6a5a50' : '#7a6a5e', 0.3 + hash(i, 4) * 0.9, x, 0.1, z); }
  for (let i = 0; i < 4; i++) { const sm = smokeColumn(S, -10 + i * 6.5, 0.5, -16, { n: 9, color: '#5a4a44', size: 1.6, rise: 0.5, opacity: 0.5, seed: 50 + i }); B.ups.push(t => sm.update(t)); }
  const army = new THREE.Group(); const C = ['#c8323c', '#2f5aa8', '#4a8a5a', '#d8a040', '#7a4a9a', '#3a3a44', '#e8743a']; for (let i = 0; i < 34; i++) flatHero(army, -7 + (i % 12) * 1.25 + hash(i, 6) * 0.4, -3.5 - Math.floor(i / 12) * 1.4 - hash(i, 7) * 0.5, C[i % 7], 1 + hash(i, 8) * 0.25, i); S.add(army);
  const pad = new THREE.Group(); cyl(pad, '#9aa4b2', 1.4, 1.5, 0.18, 0, 0, 0, 32); const ringM = mat('#7ad0ff', { emissive: '#7ad0ff', ei: 1.2 }); const rg = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.04, 8, 48), ringM); rg.rotation.x = Math.PI / 2; rg.position.y = 0.2; pad.add(rg); pad.position.set(0, 0, 0.2); S.add(pad);
  const dust = motes(S, { n: 160, box: [14, 5, 10], center: [0, 2, -3], color: '#ffd0a0', size: 0.05, seed: 17, opacity: 0.6 }); B.ups.push(t => dust.userData.update(t));
  return { ...up(B), refs: { ins: [0, 1.2, 0], fx: (n) => { army.visible = n === 'army'; pad.visible = n === 'pad'; } } };
}
// ---- porch: farmhouse at golden hour (porch, swing, roses, motorcycle, record player inside the door) ----
export function porch() {
  const B = base({ sky: ['#7a9ad0', '#ffc890'], fog: '#f2c8a0', near: 18, far: 110, hemi: ['#ffe8c8', '#6a5a3a', 1.15], key: ['#ffc080', 1.5, [-8, 6, 6]], shadowBox: 12 });
  const S = B.scene, g = new THREE.Group(); S.add(g); ground(g, '#8aa25a', 120, 120, 0);
  const wall = tex(256, 256, (k, W, H) => { rect(k, '#f2e8d4', 0, 0, W, H); for (let j = 0; j < 16; j++) rect(k, 'rgba(120,90,60,.18)', 0, j * 16, W, 2); });
  const hs = new THREE.Group(); box(hs, '#f2e8d4', 9, 3.2, 5, 0, 0, -4.6); plane(hs, wall, 9, 3.2, 0, 1.6, -2.09); const roof = cone(hs, '#8a3a2a', 6.6, 2.2, 0, 3.2, -4.6, 4); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.75);
  box(hs, '#c8b090', 9, 0.18, 2.2, 0, 0, -1.0); for (const x of [-4.3, -1.4, 1.4, 4.3]) box(hs, '#f2efe6', 0.14, 2.8, 0.14, x, 0.18, 0.0); box(hs, '#a8463a', 9.4, 0.12, 2.4, 0, 2.95, -1.0);
  box(hs, '#5a3a22', 1.0, 2.1, 0.06, 0, 0.18, -2.08); for (const x of [-2.6, 2.6]) { box(hs, '#3a5a7a', 1.1, 1.1, 0.04, x, 1.1, -2.06, 0, { emissive: '#ffd890', ei: 0.4 }); }
  for (let i = 0; i < 4; i++) box(hs, '#c8b090', 1.8, 0.12, 0.3, 0, 0.0, 0.25 + i * 0.01); g.add(hs);
  const sw = new THREE.Group(); box(sw, '#8a5a34', 1.4, 0.06, 0.45, 0, 0.5, 0); box(sw, '#8a5a34', 1.4, 0.45, 0.05, 0, 0.55, -0.2); for (const sx of [-0.65, 0.65]) cyl(sw, '#c8c0b0', 0.008, 0.008, 2.3, sx, 0.55, 0, 4); sw.position.set(-2.8, 0, -1.2); g.add(sw); B.ups.push(t => { sw.rotation.x = Math.sin(t * 1.1) * 0.04; });
  for (let i = 0; i < 22; i++) { const x = -16 + i * 1.5; box(g, '#d8c8a8', 0.08, 1.0, 0.08, x, 0, 4.5); } box(g, '#d8c8a8', 33, 0.08, 0.06, -0.3, 0.8, 4.5); box(g, '#d8c8a8', 33, 0.08, 0.06, -0.3, 0.45, 4.5);
  for (let i = 0; i < 6; i++) { sph(g, '#3f7a3a', 0.35, 3.2 + i * 0.55, 0.3, -0.6 + (i % 2) * 0.2); sph(g, '#d8463a', 0.08, 3.2 + i * 0.55, 0.62, -0.45); }
  for (let i = 0; i < 30; i++) { const x = -30 + hash(i, 2) * 60, z = -30 - hash(i, 3) * 30; if (Math.abs(x) < 8) continue; cone(g, '#c8a858', 0.6, 0.9, x, 0, z, 5); }
  const bike = new THREE.Group(); for (const x of [-0.6, 0.6]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.08, 8, 20), mat('#1e1e22')); w.position.set(x, 0.36, 0); bike.add(w); } rbox(bike, '#3a4a3a', 0.9, 0.3, 0.3, 0, 0.45, 0, 0, 0.1); box(bike, '#2a2a30', 0.5, 0.08, 0.26, -0.25, 0.8, 0); box(bike, '#9aa0aa', 0.05, 0.4, 0.6, 0.55, 0.7, 0); bike.position.set(5.5, 0, 2.2); bike.rotation.y = -0.4; g.add(bike);
  const rp = new THREE.Group(); box(rp, '#6a4428', 0.5, 0.15, 0.4, 0, 0, 0); const rec = cyl(rp, '#141418', 0.18, 0.18, 0.01, -0.03, 0.15, 0, 24); cyl(rp, '#c8323c', 0.05, 0.05, 0.012, -0.03, 0.15, 0, 12); box(g, '#8a5a34', 0.7, 0.7, 0.5, 2.2, 0.18, -1.5); rp.position.set(2.2, 0.88, -1.5); g.add(rp); B.ups.push(t => { rec.rotation.y = t * 3.5; });
  const toy = cyl(g, '#c8323c', 0.12, 0.12, 0.1, 0.6, 0.18, 0.45, 12);
  const dust = motes(S, { n: 100, box: [14, 4, 8], center: [0, 2, -1], color: '#ffe0a0', size: 0.045, seed: 23, opacity: 0.6 }); B.ups.push(t => dust.userData.update(t));
  return { ...up(B), refs: { ins: [2.2, 1.0, -1.5], fx: (n) => { bike.visible = n !== 'noBike'; } } };
}
// ---- tva: orange/tan time office, endless filing cabinets, glowing wall diagram ----
export function tva() {
  const B = base({ sky: ['#c8823a', '#c8823a'], fog: '#b87a42', near: 10, far: 45, hemi: ['#ffd8a0', '#5a3a1a', 1.0], key: ['#ffc880', 1.1, [-3, 8, 5]], shadowBox: 10 });
  const S = B.scene, g = new THREE.Group(); S.add(g); room(g, { floor: '#8a5a32', floor2: '#7e522e', wall: '#d8a060', wall2: '#c89050', ceil: '#b8844a', tiles: true, right: true, ceilY: 5, w: 16 });
  for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const x = -7 + i * 0.75, z = -2.6 + r * 0; box(g, i % 2 ? '#a87a4a' : '#9a6e42', 0.7, 2.0 + r * 1.2, 0.6, (r ? 1 : -1) * 0 + x - (r ? 0 : 0), r * 2.0, z); for (let j = 0; j < 3; j++) box(g, '#e8c890', 0.2, 0.04, 0.02, x, 0.4 + j * 0.6 + r * 2.0, z + 0.31, 0, { cast: false }); }
  const diagT = tex(1024, 512, (k, W, H, t) => { rect(k, '#3a2410', 0, 0, W, H); k.strokeStyle = '#ffd890'; k.lineWidth = 10; k.shadowColor = '#ffb84a'; k.shadowBlur = 20; k.beginPath(); k.moveTo(30, H / 2); k.lineTo(W - 30, H / 2); k.stroke();
    k.strokeStyle = '#ff5a3a'; k.lineWidth = 6; for (let i = 0; i < 9; i++) { const x = 90 + i * 100, d = i % 2 ? 1 : -1; k.beginPath(); k.moveTo(x, H / 2); k.quadraticCurveTo(x + 30, H / 2 + d * 60, x + 50 + (i % 3) * 20, H / 2 + d * (90 + (i % 3) * 30)); k.stroke(); } });
  const diag = plane(g, diagT, 6, 3, 2.6, 2.4, -2.95, { emissive: 0.9 }); desk(g, 0.4, -1.0, { w: 1.6, c: '#a8784a' }); for (let i = 0; i < 4; i++) box(g, '#e8d8b0', 0.3, 0.02 + i * 0.03, 0.22, 0.0 + i * 0.05, 0.78, -1.0);
  monitorBox(g, 0.85, 0.78, -1.15, { screen: '#ffb84a', beige: true });
  for (const x of [-4, 0, 4]) { const s = glowSprite('#ffd8a0', 1.5, 0.5); s.position.set(x, 4.6, 0); S.add(s); cyl(g, '#e8d0a0', 0.35, 0.25, 0.15, x, 4.7, 0, 12); }
  return { ...up(B), refs: { ins: [0.2, 0.85, -1.0] } };
}
// ---- comicShop: shelves of comics, counter, posters ----
export function comicShop() {
  const B = base({ sky: ['#e8dcc8', '#e8dcc8'], fog: '#e2d4bc', near: 14, far: 40, hemi: ['#fff2dc', '#6a5a48', 1.05], key: ['#ffe8c8', 1.1, [3, 7, 5]], shadowBox: 8 });
  const S = B.scene, g = new THREE.Group(); S.add(g); room(g, { floor: '#5a4a6a', floor2: '#524462', wall: '#e8d8b0', wall2: '#d8c8a0', ceilY: 4, w: 14, right: true });
  const comics = tex(1024, 512, (k, W, H) => { rect(k, '#6a4428', 0, 0, W, H); const C = ['#d8463a', '#3f7fb8', '#f2c14e', '#6aa84a', '#8a5a9a', '#e2a63a', '#f2efe6', '#2a2a32']; for (let r = 0; r < 4; r++) for (let i = 0; i < 14; i++) { const x = 8 + i * 72, y = 10 + r * 126; k.fillStyle = C[(i * 3 + r * 5) % 8]; k.fillRect(x, y, 64, 100); k.fillStyle = 'rgba(255,255,255,.75)'; k.fillRect(x + 6, y + 8, 52, 14); k.fillStyle = 'rgba(0,0,0,.25)'; k.beginPath(); k.arc(x + 32, y + 62, 18, 0, 7); k.fill(); } });
  plane(g, comics, 7, 3.4, -0.5, 1.9, -2.95); plane(g, comics, 6, 3.4, -4.45, 1.9, -0.2, { ry: Math.PI / 2 });
  rbox(g, '#8a5a34', 3.2, 1.0, 0.8, 2.6, 0, -0.6, 0, 0.04); box(g, '#3a3a42', 0.5, 0.3, 0.4, 3.4, 1.0, -0.6); for (let i = 0; i < 5; i++) box(g, ['#d8463a', '#3f7fb8', '#f2c14e'][i % 3], 0.3, 0.02, 0.45, 1.8 + i * 0.32, 1.0 + i * 0.002, -0.55);
  for (const [x, c] of [[3.2, '#c8323c'], [5.0, '#2f5aa8']]) poster(g, x, 2.5, -2.95, 1.1, 1.5, (k, W, H) => { k.fillStyle = c; k.fillRect(0, 0, W, H); k.fillStyle = '#f2efe6'; k.font = '64px Lilita'; k.textAlign = 'center'; k.fillText('POW!', W / 2, H / 2); });
  for (const x of [-3, 0, 3]) { const s = glowSprite('#fff0d0', 1.2, 0.4); s.position.set(x, 3.7, 0); S.add(s); }
  return { ...up(B), refs: { ins: [0, 1.4, 0] } };
}
// ---- whiteRoom: empty white space, a bench, one hanging lamp ----
export function whiteRoom() {
  const B = base({ sky: ['#f4f2ee', '#f4f2ee'], fog: '#f4f2ee', near: 8, far: 30, hemi: ['#ffffff', '#c8c4bc', 1.25], key: ['#fff4e0', 0.7, [0, 9, 2]], shadowBox: 6 });
  const S = B.scene, g = new THREE.Group(); S.add(g); ground(g, '#ece8e0', 60, 60, 0); bench(g, 0, 0, { ry: 0, c: '#6a4a32' });
  cyl(g, '#2a2a30', 0.006, 0.006, 3.0, 0, 2.6, 0, 4); const shade_ = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.25, 16, 1, true), mat('#2a2a30', { side: THREE.DoubleSide })); shade_.position.set(0, 2.55, 0); g.add(shade_);
  const L = new THREE.SpotLight('#fff0d0', 14, 7, 0.6, 0.6, 1.2); L.position.set(0, 2.5, 0); L.target.position.set(0, 0, 0); L.castShadow = true; S.add(L, L.target); lightShaft(g, 0, 2.5, 0, { w: 1.6, h: 2.5, color: '#fff2d0', opacity: 0.14, rz: 0 }); const s = glowSprite('#fff0c0', 0.8, 0.8); s.position.set(0, 2.45, 0); S.add(s);
  return { ...up(B), refs: { ins: [0, 0.9, 0] } };
}
