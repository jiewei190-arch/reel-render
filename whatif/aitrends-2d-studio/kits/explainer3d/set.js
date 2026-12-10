// kits/explainer3d/set.js — cutaway set pieces for "what happens if" explainers (reusable across episodes).
// The format's look: the world sliced like a cake at z = 0, the camera at +Z looking at the cut face.
//   groundLayers()  grass / topsoil / clay / gravel block, cut at z = 0
//   cutHouse()      one-story flat-roof house cut open at z = 0 (layered walls, joists in the ceiling section,
//                   living room + kitchen), with a bendable roof (.setSag(k)) and walls that can lean (.setLean(k))
//   waterBox()      a body of water with a live wavy surface and a cut face (.setLevel(h), .update(t))
//   car(), ibeam(), column(), tree(), fence(), lawnChair(), ringFloat(), ladder(), hotel(), dust()
// Units: metres. All return THREE.Group-like objects. No text, letters or numbers anywhere.
import * as THREE from 'three';
import { mat, rbox, box, cyl, ball, capsule, torus, plane, ground, group, blob, canvasTex, rng, noise, clamp, lerp } from '/kits/explainer3d/stage.js';

// ---------- textures (drawn in code, seeded) ----------
const texCache = new Map();
function tex(name, w, h, draw, repeat) { const k = name + (repeat || ''); if (!texCache.has(k)) texCache.set(k, canvasTex(w, h, draw, repeat ? { repeat } : {})); return texCache.get(k); }
const specks = (base, cols, n, rmin, rmax, seed) => (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed);
  for (let i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(r() * cols.length)]; g.beginPath(); g.ellipse(r() * w, r() * h, rmin + r() * (rmax - rmin), (rmin + r() * (rmax - rmin)) * (0.6 + r() * 0.4), r() * 3, 0, 7); g.fill(); } };
export const TEX = {
  gravel: (rep) => tex('gravel', 512, 256, specks('#8f8d88', ['#a7a49e', '#77746f', '#b9b5ad', '#6a6763', '#9c958a'], 900, 4, 13, 11), rep),
  clay: (rep) => tex('clay', 512, 256, (g, w, h) => { specks('#c8743a', ['#d78a4c', '#b8652e', '#e09a5c'], 500, 2, 7, 5)(g, w, h); g.globalAlpha = 0.25; g.strokeStyle = '#a95a26'; g.lineWidth = 3; for (let y = 20; y < h; y += 34) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.05 + y) * 5); g.stroke(); } }, rep),
  soil: (rep) => tex('soil', 512, 256, specks('#6e4a2e', ['#5a3b24', '#7d5636', '#4e321f', '#8a6444'], 1300, 1.5, 4.5, 7), rep),
  grass: (rep) => tex('grass', 256, 256, specks('#6cbb47', ['#79c653', '#5fae3e', '#86cf5f'], 1600, 1, 3, 3), rep),
  planks: (rep) => tex('planks', 512, 512, (g, w, h) => { g.fillStyle = '#c99a63'; g.fillRect(0, 0, w, h); const r = rng(4); for (let y = 0; y < h; y += 32) { g.fillStyle = `hsl(30,${40 + r() * 15}%,${52 + r() * 10}%)`; g.fillRect(0, y, w, 31); g.fillStyle = 'rgba(80,50,20,.35)'; g.fillRect(0, y + 31, w, 1); const o = r() * w; g.fillRect(o, y, 1.5, 31); } }, rep),
  tiles: (rep) => tex('tiles', 256, 256, (g, w, h) => { g.fillStyle = '#bfe7f4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#94cfe2'; g.lineWidth = 3; for (let i = 0; i <= w; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } }, rep),
  waterCut: () => tex('waterCut', 64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6fd3f2'); gr.addColorStop(0.5, '#2fa6d8'); gr.addColorStop(1, '#1b6fb0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }),
  insulation: (rep) => tex('insul', 256, 128, (g, w, h) => { g.fillStyle = '#f3a7b4'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(200,110,130,.45)'; g.lineWidth = 3; for (let x = -h; x < w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 10, h / 2, x, h); g.stroke(); } }, rep),
  concrete: (rep) => tex('concrete', 256, 256, specks('#b9b6b0', ['#a9a6a0', '#c9c6c0', '#9e9b95'], 700, 1, 3, 9), rep),
  rug: () => tex('rug', 256, 256, (g, w, h) => { g.fillStyle = '#c95f55'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2d7a8'; g.lineWidth = 10; g.strokeRect(18, 18, w - 36, h - 36); g.lineWidth = 4; g.strokeRect(40, 40, w - 80, h - 80); }),
  picture: (seed) => tex('pic' + seed, 128, 96, (g, w, h) => { const r = rng(seed); g.fillStyle = `hsl(${200 + r() * 30},60%,75%)`; g.fillRect(0, 0, w, h); g.fillStyle = `hsl(${90 + r() * 40},45%,45%)`; g.beginPath(); g.moveTo(0, h); g.lineTo(w * 0.35, h * 0.45); g.lineTo(w * 0.6, h * 0.75); g.lineTo(w * 0.8, h * 0.4); g.lineTo(w, h); g.fill(); g.fillStyle = '#ffe28a'; g.beginPath(); g.arc(w * 0.78, h * 0.25, 10, 0, 7); g.fill(); }),
};
const tmat = (t, o = {}) => new THREE.MeshStandardMaterial({ map: t, roughness: o.rough ?? 0.9, metalness: 0, ...(o.color ? { color: new THREE.Color(o.color) } : {}) });

// ---------- ground block, cut at z = 0 ----------
// groundLayers({ w: 46, d: 40, x: 0, layers: [[thickness, colour, texture], ...], holes: [[x0, x1]] })
export function groundLayers(o = {}) {
  const w = o.w || 46, d = o.d || 40, x = o.x || 0, g = new THREE.Group();
  const L = o.layers || [[0.14, '#6cbb47', 'grass'], [0.9, '#6e4a2e', 'soil'], [1.6, '#c8743a', 'clay'], [6.5, '#8f8d88', 'gravel']];
  let y = 0; g.userData.layers = [];
  for (const [th, col, tx] of L) {
    const m = box(w, th, d, col, x, y - th / 2, -d / 2); m.castShadow = false; g.add(m);
    if (tx === 'grass') m.material = [mat(col), mat(col), tmat(TEX.grass([w / 3, d / 3])), mat(col), mat('#4f9a35'), mat(col)];
    else { const face = plane(w, th, tmat(TEX[tx]([w / 6, th / 2])), x, y - th / 2, 0.004); g.add(face); }
    // a thin darker seam between layers reads as "cake"
    if (y < 0) { const seam = plane(w, 0.03, mat('#000000', { opacity: 0.12 }), x, y, 0.006); g.add(seam); }
    g.userData.layers.push([y, y - th]); y -= th;
  }
  g.userData.bottom = y;
  return g;
}

// ---------- bendable geometry helpers ----------
// remember original vertex positions of every mesh under root, so setSag() can re-bend from scratch each frame
function bendPrep(root) { root.traverse(m => { if (m.isMesh && !m.userData.orig) m.userData.orig = m.geometry.attributes.position.array.slice(); }); }
// bend: y -= amp * f(xWorldLocal) where f = 1 - (x/halfW)^2 (clamped); xOff = mesh x in the bend frame
function bendMesh(m, amp, halfW, xOff = 0, extra = null) {
  const p = m.geometry.attributes.position, o = m.userData.orig, sx = m.scale.x;
  for (let i = 0; i < p.count; i++) { const x = o[i * 3] * sx + xOff, f = clamp(1 - (x / halfW) ** 2, 0, 1); p.array[i * 3 + 1] = o[i * 3 + 1] - (amp * f) / m.scale.y; if (extra) extra(p.array, i, o, x); }
  p.needsUpdate = true; m.geometry.computeVertexNormals();
}
export const sagAt = (x, amp, halfW) => amp * clamp(1 - (x / halfW) ** 2, 0, 1);

// ---------- water ----------
// waterBox({ w, d, h, x, y, z, cut: true }) — the box spans x±w/2, z from z-d to z (front at z), floor at y. .setLevel(h) .update(t, { slosh, amp, sag, halfW })
export function waterBox(o = {}) {
  const w = o.w || 4, d = o.d || 3, H = o.h || 1.2, g = new THREE.Group(); g.position.set(o.x || 0, o.y || 0, o.z || 0);
  const nx = 40, nz = 28;
  const topGeo = new THREE.PlaneGeometry(w, d, nx, nz); topGeo.rotateX(-Math.PI / 2); topGeo.translate(0, 0, -d / 2);
  const top = new THREE.Mesh(topGeo, new THREE.MeshStandardMaterial({ color: new THREE.Color(o.color || '#48c4ea'), roughness: 0.08, metalness: 0.05, transparent: true, opacity: 0.88, envMapIntensity: 1.4 }));
  top.receiveShadow = true; g.add(top);
  const cutGeo = new THREE.PlaneGeometry(w, 1, nx, 1); cutGeo.translate(0, 0.5, 0);
  const cut = new THREE.Mesh(cutGeo, new THREE.MeshStandardMaterial({ map: TEX.waterCut(), roughness: 0.2, transparent: true, opacity: 0.9, depthWrite: false }));
  cut.position.z = 0.012; cut.renderOrder = 2; if (o.cut !== false) g.add(cut);
  const api = { group: g, level: H, top, cut, w, d,
    setLevel(h) { api.level = h; g.visible = h > 0.01; return api; },
    update(t, q = {}) {
      const h = api.level, amp = q.amp ?? 0.03, sl = q.slosh || 0, sag = q.sag || 0, halfW = q.halfW || w / 2, gx = g.position.x;
      const P = topGeo.attributes.position;
      for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i);
        const y = h + Math.sin(x * 2.1 + t * 2.3) * amp * 0.6 + Math.sin(z * 2.7 - t * 1.9 + x) * amp * 0.5 + sl * Math.sin(t * 3.2) * (x / w) * 0.5 - sagAt(x + gx, sag, halfW);
        P.setY(i, y); }
      P.needsUpdate = true; topGeo.computeVertexNormals();
      const C = cutGeo.attributes.position;
      for (let i = 0; i < C.count; i++) { const x = C.getX(i); const top_ = C.getY(i) > 0.5 || i <= nx;
        const yt = h + Math.sin(x * 2.1 + t * 2.3) * amp * 0.6 + Math.sin(-t * 1.9 + x) * amp * 0.5 + sl * Math.sin(t * 3.2) * (x / w) * 0.5 - sagAt(x + gx, sag, halfW);
        C.setY(i, i <= nx ? yt : -sagAt(x + gx, sag, halfW)); }
      C.needsUpdate = true;
      return api;
    } };
  api.setLevel(H); api.update(0);
  return api;
}

// ---------- the cutaway house ----------
// cutHouse({ w: 7.6, d: 7, wallH: 3, x: 0, wallColor, trim, interior, roofPool: true, pool: { w: 4, d: 3, depth: 1.35 } })
// Returns { group, roof (group of the ceiling/roof assembly), pool, water, setSag(k), setLean(k), update(t), spots }
export function cutHouse(o = {}) {
  const W = o.w || 7.6, D = o.d || 7, H = o.wallH || 3, X = o.x || 0, hw = W / 2;
  const FL = 0.15;                 // floor level (top of slab)
  const C0 = FL + H, CJ = 0.26;    // ceiling underside, joist depth
  const RT = C0 + 0.02 + CJ + 0.05; // roof top
  const g = new THREE.Group(); g.position.x = X;
  const ext = o.wallColor || '#f1e4c8', intc = o.interior || '#dfe9dc', trim = o.trim || '#ffffff';
  // slab (cut face = concrete)
  const slab = box(W + 0.2, 0.5, D + 0.2, mat('#bdb9b2'), 0, FL - 0.25, -D / 2 - 0.1 + 0.004); g.add(slab);
  slab.material = [mat('#bdb9b2'), mat('#bdb9b2'), mat('#bdb9b2'), mat('#bdb9b2'), tmat(TEX.concrete([3, 0.3])), mat('#bdb9b2')];
  const floorM = tmat(TEX.planks([2, 2])); const fl = plane(W - 0.4, D - 0.2, floorM, 0, FL + 0.003, -D / 2); fl.rotation.x = -Math.PI / 2; g.add(fl);
  // layered walls: exterior siding / insulation / drywall (the cut face shows all three)
  const walls = { L: new THREE.Group(), R: new THREE.Group() };
  for (const [k, sx] of [['L', -1], ['R', 1]]) {
    const wg = walls[k]; wg.position.set(sx * hw, FL, 0); g.add(wg);
    wg.add(box(0.06, H, D, ext, -sx * 0.03, H / 2, -D / 2));
    wg.add(box(0.12, H, D, TEX.insulation ? tmat(TEX.insulation([2, 1])) : '#f3a7b4', -sx * 0.12, H / 2, -D / 2 - 0.001));
    wg.add(box(0.03, H, D, intc, -sx * 0.195, H / 2, -D / 2));
    const base = box(0.02, 0.12, D, trim, -sx * 0.22, 0.06, -D / 2); wg.add(base);
  }
  const back = new THREE.Group(); g.add(back); back.position.set(0, FL, -D);
  back.add(box(W, H, 0.06, ext, 0, H / 2, -0.03), box(W - 0.1, H, 0.12, tmat(TEX.insulation([4, 1])), 0, H / 2, 0.06), box(W - 0.42, H, 0.03, intc, 0, H / 2, 0.135));
  back.add(box(W - 0.42, 0.12, 0.02, trim, 0, 0.06, 0.16));
  // window in the back wall (sky + frame)
  const win = new THREE.Group(); win.position.set(o.windowX ?? -1.6, 1.0, 0.16); back.add(win);
  win.add(plane(1.5, 1.1, mat('#bfe3fa', { emissive: '#bfe3fa', ei: 0.6 }), 0, 0.55, 0.002));
  for (const [ww, hh, xx, yy] of [[1.62, 0.07, 0, 1.13], [1.62, 0.07, 0, -0.03], [0.07, 1.2, -0.78, 0.55], [0.07, 1.2, 0.78, 0.55], [0.04, 1.1, 0, 0.55]]) win.add(rbox(ww, hh, 0.06, trim, xx, yy, 0.02, 0.01));
  // ---- ceiling / roof assembly (bendable): drywall, joists in pink insulation, deck, membrane, parapet
  const roof = new THREE.Group(); g.add(roof);
  const seg = 40;
  const sheet = (h, col, y, zOff = 0, d = D) => { const m = new THREE.Mesh(new THREE.BoxGeometry(W, h, d, seg, 1, 1), typeof col === 'string' ? mat(col) : col); m.position.set(0, y, -d / 2 + zOff); m.castShadow = m.receiveShadow = true; roof.add(m); return m; };
  const drywall = sheet(0.025, '#f7f5f0', C0 + 0.0125);
  const insul = sheet(CJ, tmat(TEX.insulation([6, 1])), C0 + 0.025 + CJ / 2, -0.004);
  const deck = sheet(0.04, '#c9a46e', C0 + 0.025 + CJ + 0.02);
  const membrane = sheet(0.02, o.roofColor || '#9aa3ad', RT - 0.01);
  const joists = [];
  for (let x = -hw + 0.25; x <= hw - 0.2; x += 0.4) { const j = box(0.045, CJ, D, '#b98a52', x, C0 + 0.025 + CJ / 2, -D / 2 + 0.002); roof.add(j); joists.push(j); }
  const parapet = []; for (const sx of [-1, 1]) { const p = box(0.22, 0.3, D, ext, sx * (hw - 0.11), RT + 0.15, -D / 2); roof.add(p); parapet.push(p); }
  const pb = box(W, 0.3, 0.22, ext, 0, RT + 0.15, -D + 0.11); roof.add(pb); parapet.push(pb);
  const gutter = box(W + 0.1, 0.08, 0.08, trim, 0, RT - 0.05, -D - 0.02); roof.add(gutter);
  bendPrep(roof);
  // ---- pool on the roof (optional): tiled box, front wall cut away
  let pool = null, water = null;
  if (o.roofPool !== false) {
    const P = { w: 4, d: 3, depth: 1.35, ...(o.pool || {}) };
    pool = new THREE.Group(); pool.position.y = RT; g.add(pool);
    const tiles = tmat(TEX.tiles([P.w * 2, P.d * 2]));
    const pfloor = new THREE.Mesh(new THREE.BoxGeometry(P.w + 0.3, 0.12, P.d + 0.15, seg, 1, 1), [mat('#d9dde0'), mat('#d9dde0'), tiles, mat('#d9dde0'), mat('#cfd4d8'), mat('#d9dde0')]);
    pfloor.position.set(0, 0.06, -P.d / 2 - 0.075 + 0.003); pfloor.castShadow = pfloor.receiveShadow = true; pool.add(pfloor);
    const pw = []; const wallM = [mat('#eef1f2'), mat('#eef1f2'), mat('#eef1f2'), mat('#eef1f2'), mat('#dfe4e7'), mat('#eef1f2')];
    for (const sx of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.15, P.depth, P.d + 0.15, 1, 4, 1), wallM); m.position.set(sx * (P.w / 2 + 0.075), 0.12 + P.depth / 2, -P.d / 2 - 0.075 + 0.003); m.castShadow = m.receiveShadow = true; m.userData.shift = true; pool.add(m); pw.push(m);
      const tl = plane(P.d, P.depth, tmat(TEX.tiles([P.d * 2, P.depth * 2]))); tl.rotation.y = -sx * Math.PI / 2; tl.position.set(sx * (P.w / 2 - 0.002), 0.12 + P.depth / 2, -P.d / 2); tl.userData.shift = true; pool.add(tl); pw.push(tl); }
    const bwM = new THREE.Mesh(new THREE.BoxGeometry(P.w + 0.3, P.depth, 0.15, seg, 1, 1), mat('#eef1f2')); bwM.position.set(0, 0.12 + P.depth / 2, -P.d - 0.075); bwM.castShadow = bwM.receiveShadow = true; pool.add(bwM); pw.push(bwM);
    const bt = new THREE.Mesh(new THREE.PlaneGeometry(P.w, P.depth, seg, 1), tmat(TEX.tiles([P.w * 2, P.depth * 2]))); bt.position.set(0, 0.12 + P.depth / 2, -P.d + 0.002); pool.add(bt); pw.push(bt);
    const coping = []; for (const sx of [-1, 1]) { const c = rbox(0.3, 0.06, P.d + 0.3, '#f6f2ea', sx * (P.w / 2 + 0.08), 0.12 + P.depth + 0.03, -P.d / 2 - 0.15 + 0.003, 0.02); c.userData.shift = true; pool.add(c); coping.push(c); }
    const cb = new THREE.Mesh(new THREE.BoxGeometry(P.w + 0.46, 0.06, 0.3, seg, 1, 1), mat('#f6f2ea')); cb.position.set(0, 0.12 + P.depth + 0.03, -P.d - 0.08); cb.castShadow = cb.receiveShadow = true; pool.add(cb); coping.push(cb);
    water = waterBox({ w: P.w, d: P.d, h: P.depth - 0.15, x: 0, y: 0.12, z: 0 }); pool.add(water.group);
    bendPrep(pool);
    pool.userData = { ...pool.userData, P, walls: pw, floor: pfloor, coping, build: 1 };
  }
  // ---- interior: living room (left) and kitchen (right)
  const inside = new THREE.Group(); inside.position.y = FL; g.add(inside);
  if (o.furnish !== false) furnish(inside, W, D, o);
  const api = { group: g, roof, pool, water, walls, back, inside, W, D, H, FL, C0, RT, hw, joists, sag: 0, lean: 0,
    spots: { roof: [0, RT, -1.5], living: [-1.8, FL, -2.5], kitchen: [2, FL, -3] },
    // k in metres of mid-span drop
    setSag(k) {
      api.sag = k;
      roof.traverse(m => { if (m.isMesh && m.userData.orig) { if (joists.includes(m) || parapet.includes(m)) { m.position.y = (m.userData.y0 ??= m.position.y) - sagAt(m.position.x, k, hw); } else bendMesh(m, k, hw, m.position.x); } });
      if (pool) { pool.traverse(m => { if (m.isMesh && m.userData.orig && m !== water.top && m !== water.cut) { if (m.userData.shift) { m.position.y = (m.userData.y0 ??= m.position.y) - sagAt(m.position.x, k, hw); } else bendMesh(m, k, hw, m.position.x); } }); }
      return api;
    },
    // walls lean out (radians), the roof drops a little with them
    setLean(a) { api.lean = a; walls.L.rotation.z = a; walls.R.rotation.z = -a; roof.position.y = -Math.abs(a) * 1.2; if (pool) pool.position.y = RT - Math.abs(a) * 1.2; return api; },
    // build the pool walls up from the roof (0..1)
    setBuild(k) { if (!pool) return api; const u = pool.userData; u.build = k;
      [...u.walls, ...u.coping].forEach((m, i) => { const kk = clamp(k * 1.6 - i * 0.09, 0, 1); m.scale.y = Math.max(0.001, kk); m.visible = kk > 0.002; if (m.userData.baseY == null) m.userData.baseY = m.position.y; m.position.y = 0.12 + (m.userData.baseY - 0.12) * kk; });
      return api; },
    update(t, q = {}) { if (water) water.update(t, { ...q, sag: api.sag, halfW: hw }); return api; },
  };
  return api;
}
const coping_ = (pool, m) => pool.userData.coping?.includes(m);

function furnish(G, W, D, o) {
  const hw = W / 2;
  // living room: rug, sofa, coffee table, lamp, plant, framed pictures (images only)
  const rug = plane(2.6, 1.8, tmat(TEX.rug()), -1.7, 0.006, -3.2); rug.rotation.x = -Math.PI / 2; G.add(rug);
  const sofa = new THREE.Group(); sofa.position.set(-1.8, 0, -D + 0.75); G.add(sofa);
  const sc = o.sofaColor || '#4f7fb8';
  sofa.add(rbox(2.3, 0.42, 0.9, sc, 0, 0.3, 0, 0.08), rbox(2.3, 0.6, 0.22, sc, 0, 0.7, -0.36, 0.08), rbox(0.24, 0.62, 0.9, sc, -1.12, 0.45, 0, 0.08), rbox(0.24, 0.62, 0.9, sc, 1.12, 0.45, 0, 0.08));
  sofa.add(rbox(0.95, 0.14, 0.7, '#6a96cc', -0.5, 0.57, 0.05, 0.06), rbox(0.95, 0.14, 0.7, '#6a96cc', 0.5, 0.57, 0.05, 0.06), rbox(0.42, 0.38, 0.14, '#f2c14e', -0.75, 0.78, -0.2, 0.06));
  const tbl = new THREE.Group(); tbl.position.set(-1.7, 0, -3.1); G.add(tbl);
  tbl.add(rbox(1.2, 0.06, 0.6, '#a8774a', 0, 0.42, 0, 0.02)); for (const [x, z] of [[-0.52, -0.24], [0.52, -0.24], [-0.52, 0.24], [0.52, 0.24]]) tbl.add(cyl(0.025, 0.025, 0.4, '#8a5f3a', x, 0.2, z, 8));
  tbl.add(cyl(0.12, 0.1, 0.1, '#e8e2d6', 0.3, 0.5, 0), ball(0.07, '#e8743b', 0.3, 0.58, 0));
  const lamp = new THREE.Group(); lamp.position.set(-3.25, 0, -D + 0.6); G.add(lamp);
  lamp.add(cyl(0.18, 0.2, 0.04, '#333', 0, 0.02, 0), cyl(0.018, 0.018, 1.5, '#333', 0, 0.77, 0), cyl(0.18, 0.28, 0.34, mat('#fff3d6', { emissive: '#ffe2a8', ei: 0.35 }), 0, 1.58, 0));
  const plant = new THREE.Group(); plant.position.set(-0.35, 0, -D + 0.5); G.add(plant);
  plant.add(cyl(0.2, 0.15, 0.4, '#d9c7a8', 0, 0.2, 0)); for (let i = 0; i < 6; i++) { const lf = ball(0.17, '#4f9a46', Math.sin(i * 1.7) * 0.15, 0.55 + (i % 3) * 0.14, Math.cos(i * 1.7) * 0.12); lf.scale.set(0.7, 1.3, 0.7); plant.add(lf); }
  for (const [x, y, s] of [[-2.6, 1.9, 1], [-1.1, 2.0, 0.8]]) { const f = new THREE.Group(); f.position.set(x, y, -D + 0.17); G.add(f); f.add(rbox(0.7 * s, 0.52 * s, 0.04, '#4a3424', 0, 0, 0, 0.01)); f.add(plane(0.6 * s, 0.42 * s, tmat(TEX.picture(Math.round(x * 10))), 0, 0, 0.025)); }
  // kitchen: counters + cabinets along the back and right, fridge, stove, hanging lamp
  const kx0 = 0.6, kx1 = hw - 0.24;
  const kit = new THREE.Group(); G.add(kit);
  const cw = kx1 - kx0 - 0.9; kit.add(rbox(cw, 0.88, 0.62, '#f4f1ea', kx0 + cw / 2, 0.44, -D + 0.48, 0.02), rbox(cw + 0.04, 0.05, 0.66, '#5d6670', kx0 + cw / 2, 0.905, -D + 0.48, 0.01));
  for (let x = kx0 + 0.3; x < kx0 + cw; x += 0.6) kit.add(rbox(0.5, 0.7, 0.02, '#e6e1d6', x, 0.45, -D + 0.8, 0.01), ball(0.02, '#8a8f95', x + 0.18, 0.7, -D + 0.81));
  kit.add(rbox(cw, 0.7, 0.36, '#f4f1ea', kx0 + cw / 2, 2.05, -D + 0.38, 0.02));
  kit.add(rbox(0.62, 0.04, 0.5, '#2b2f35', kx0 + 0.6, 0.94, -D + 0.48, 0.01));   // stove top
  const fr = rbox(0.84, 1.95, 0.72, '#dfe5ea', kx1 - 0.45, 0.975, -D + 0.6, 0.06); kit.add(fr); kit.add(rbox(0.03, 0.5, 0.04, '#9aa3ad', kx1 - 0.2, 1.2, -D + 0.97, 0.01));
  const island = rbox(1.5, 0.9, 0.8, '#5f8fa8', 2.0, 0.45, -3.4, 0.03); kit.add(island, rbox(1.6, 0.05, 0.9, '#f6f2ea', 2.0, 0.925, -3.4, 0.01));
  kit.add(cyl(0.05, 0.06, 0.12, '#e8743b', 1.7, 1.01, -3.4), ball(0.08, '#f2c14e', 2.3, 1.0, -3.3), ball(0.07, '#d9443f', 2.15, 0.99, -3.5));
  const pend = cyl(0.17, 0.05, 0.18, mat('#2b2f35'), 2.0, 2.35, -3.4); kit.add(pend, cyl(0.006, 0.006, 0.6, '#2b2f35', 2.0, 2.7, -3.4));
}

// ---------- props ----------
export function car(color = '#d9443f', o = {}) {
  const g = new THREE.Group();
  const body = rbox(1.8, 0.62, 4.1, color, 0, 0.55, 0, 0.18); g.add(body);
  const cab = rbox(1.6, 0.55, 2.1, color, 0, 1.08, -0.2, 0.2); g.add(cab);
  const glass = mat('#2d3e52', { rough: 0.15, metal: 0.2 });
  g.add(rbox(1.62, 0.4, 0.06, glass, 0, 1.1, 0.86, 0.03), rbox(1.62, 0.4, 0.06, glass, 0, 1.1, -1.26, 0.03));
  for (const sx of [-1, 1]) g.add(rbox(0.04, 0.38, 1.8, glass, sx * 0.805, 1.1, -0.2, 0.02));
  for (const [x, z] of [[-0.82, 1.3], [0.82, 1.3], [-0.82, -1.3], [0.82, -1.3]]) { const w = cyl(0.34, 0.34, 0.26, '#26282b', x, 0.34, z, 20); w.rotation.z = Math.PI / 2; g.add(w); const hub = cyl(0.17, 0.17, 0.27, '#c9cdd2', x, 0.34, z, 16); hub.rotation.z = Math.PI / 2; g.add(hub); }
  for (const sx of [-1, 1]) { g.add(rbox(0.36, 0.14, 0.05, mat('#fff8d8', { emissive: '#fff2b0', ei: 0.4 }), sx * 0.6, 0.66, 2.04, 0.04)); g.add(rbox(0.36, 0.12, 0.05, mat('#e0473f', { emissive: '#b02020', ei: 0.3 }), sx * 0.6, 0.68, -2.04, 0.04)); }
  g.add(rbox(1.84, 0.16, 0.12, '#c9cdd2', 0, 0.38, 2.06, 0.05), rbox(1.84, 0.16, 0.12, '#c9cdd2', 0, 0.38, -2.06, 0.05));
  return g;
}
// steel I-beam along X, length L (centered), depth h
export function ibeam(L = 7.6, h = 0.3, color = '#c4572e') {
  const g = new THREE.Group(); const m = mat(color, { rough: 0.5, metal: 0.35 });
  g.add(box(L, 0.025, 0.16, m, 0, h / 2 - 0.0125, 0), box(L, 0.025, 0.16, m, 0, -h / 2 + 0.0125, 0), box(L, h - 0.05, 0.016, m, 0, 0, 0));
  return g;
}
export function column(h = 4, s = 0.22, color = '#6f8fb0') { const g = new THREE.Group(); const m = mat(color, { rough: 0.45, metal: 0.4 }); g.add(rbox(s, h, s, m, 0, h / 2, 0, 0.015)); g.add(rbox(s * 1.8, 0.04, s * 1.8, m, 0, h - 0.02, 0, 0.01), rbox(s * 1.8, 0.04, s * 1.8, m, 0, 0.02, 0, 0.01)); return g; }
export function tree(s = 1, seed = 1, color = '#4f9a46') {
  const g = new THREE.Group(); const r = rng(seed); g.add(cyl(0.12 * s, 0.18 * s, 1.6 * s, '#7a5232', 0, 0.8 * s, 0, 10));
  for (let i = 0; i < 7; i++) { const b = ball((0.7 + r() * 0.4) * s, i % 2 ? color : '#5aa84f', (r() - 0.5) * 1.1 * s, (2.0 + r() * 1.2) * s, (r() - 0.5) * 1.1 * s, 16); g.add(b); }
  return g;
}
export function bush(s = 1, seed = 2) { const g = new THREE.Group(); const r = rng(seed); for (let i = 0; i < 4; i++) g.add(ball((0.35 + r() * 0.2) * s, i % 2 ? '#4f9a46' : '#5fae4f', (r() - 0.5) * 0.8 * s, 0.3 * s, (r() - 0.5) * 0.5 * s, 14)); return g; }
export function fence(len = 10, h = 1.5, color = '#d8b48a') { const g = new THREE.Group(); for (let x = -len / 2; x <= len / 2; x += 0.16) g.add(rbox(0.13, h, 0.03, color, x, h / 2, 0, 0.01)); g.add(box(len, 0.08, 0.05, '#b8946a', 0, h * 0.25, -0.04), box(len, 0.08, 0.05, '#b8946a', 0, h * 0.78, -0.04)); return g; }
export function lawnChair(color = '#2f9e8f') {
  const g = new THREE.Group(); const fr = mat('#d9dde0', { metal: 0.6, rough: 0.35 }); const st = mat(color);
  const seat = rbox(0.62, 0.05, 0.55, st, 0, 0.42, 0.02, 0.02); g.add(seat);
  const back = rbox(0.62, 0.75, 0.05, st, 0, 0.8, -0.32, 0.02); back.rotation.x = -0.32; g.add(back);
  for (const sx of [-1, 1]) { g.add(cyl(0.018, 0.018, 0.6, fr, sx * 0.32, 0.22, 0.25, 8), cyl(0.018, 0.018, 0.6, fr, sx * 0.32, 0.22, -0.2, 8)); g.add(rbox(0.06, 0.04, 0.55, fr, sx * 0.34, 0.62, 0.0, 0.015)); }
  for (let i = 0; i < 4; i++) g.add(box(0.63, 0.02, 0.055, mat('#ffffff'), 0, 0.447, -0.18 + i * 0.13));
  return g;
}
export function ringFloat(color = '#ff6f61', r = 0.5) { const g = new THREE.Group(); const t = torus(r, r * 0.32, color); t.rotation.x = Math.PI / 2; g.add(t);
  for (let i = 0; i < 4; i++) { const s = torus(r, r * 0.325, '#ffffff', 0, 0, 0, Math.PI / 8); s.rotation.x = Math.PI / 2; s.rotation.z = i * Math.PI / 2; g.add(s); } return g; }
export function ladder(h = 3.8, color = '#d0a54a') { const g = new THREE.Group(); const m = mat(color, { metal: 0.3, rough: 0.5 }); for (const sx of [-1, 1]) g.add(rbox(0.05, h, 0.07, m, sx * 0.22, h / 2, 0, 0.01)); for (let y = 0.3; y < h; y += 0.3) g.add(rbox(0.44, 0.035, 0.05, m, 0, y, 0, 0.01)); return g; }
export function mug(color = '#ffffff') { const g = new THREE.Group(); g.add(cyl(0.045, 0.04, 0.1, color, 0, 0.05, 0, 14)); const h = torus(0.03, 0.009, color, 0.05, 0.05, 0); h.rotation.y = 0; g.add(h); g.add(cyl(0.04, 0.04, 0.005, '#5a3520', 0, 0.098, 0, 14)); return g; }
export function hose(points, color = '#3aa64a', r = 0.035) { const c = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 80, r, 8, false), mat(color, { rough: 0.5 })); m.castShadow = true; return m; }
// soft dust puffs (balls that swell and fade). .update(k 0..1)
export function dust(n = 10, spread = 1.5, seed = 5, color = '#d9cbb4') {
  const g = new THREE.Group(); const r = rng(seed); const P = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 1, transparent: true, opacity: 0.85, depthWrite: false }));
    m.userData.d = [(r() - 0.5) * spread, r() * spread * 0.8 + 0.2, (r() - 0.5) * spread * 0.6, 0.25 + r() * 0.35]; g.add(m); P.push(m); }
  g.userData.update = (k) => { P.forEach((m, i) => { const [dx, dy, dz, s] = m.userData.d; const kk = clamp(k * 1.3 - i * 0.02); m.position.set(dx * kk, dy * kk, dz * kk); m.scale.setScalar(Math.max(0.001, s * (0.3 + kk))); m.material.opacity = 0.85 * (1 - kk) ** 0.7; m.visible = kk > 0.001 && kk < 0.999; }); };
  g.userData.update(0); return g;
}
// a hotel tower cut open at z = 0: floors, a grid of columns, rooms, a rooftop pool. Returns { group, columns, pool, water, floors, H }
export function hotel(o = {}) {
  const n = o.floors || 12, fh = o.floorH || 3.2, W = o.w || 16, D = o.d || 14, g = new THREE.Group(); const H = n * fh;
  const slabM = [mat('#d7d3cc'), mat('#d7d3cc'), mat('#e9e4da'), mat('#c9c4bb'), tmat(TEX.concrete([6, 0.2])), mat('#d7d3cc')];
  const floors = [];
  for (let i = 0; i <= n; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(W, 0.35, D), slabM); s.position.set(0, i * fh + 0.175, -D / 2 + 0.003); s.castShadow = s.receiveShadow = true; g.add(s); floors.push(s); }
  // side + back walls (glass curtain wall outside, plaster inside)
  const glass = mat('#7fb6d9', { rough: 0.1, metal: 0.3 });
  for (const sx of [-1, 1]) g.add(box(0.25, H, D, glass, sx * (W / 2 - 0.125), H / 2, -D / 2));
  g.add(box(W, H, 0.25, mat('#efe6d6'), 0, H / 2, -D + 0.125));
  // rooms: soft coloured back walls + beds, alternating
  const r = rng(o.seed || 3), roomCols = ['#f4d9c6', '#dcebd8', '#d9e4f2', '#f2e6c4'];
  const nx = 4, rw = (W - 0.5) / nx;
  for (let i = 0; i < n; i++) for (let k = 0; k < nx; k++) {
    const x = -W / 2 + 0.25 + rw * (k + 0.5), y = i * fh + 0.35;
    g.add(plane(rw - 0.1, fh - 0.4, mat(roomCols[(i + k) % 4]), x, y + (fh - 0.4) / 2, -D + 0.26));
    if (i > 0) { g.add(rbox(1.6, 0.5, 2.0, '#ffffff', x - 0.3, y + 0.25, -D + 1.4, 0.06), rbox(1.6, 0.6, 0.15, roomCols[(i + k + 1) % 4], x - 0.3, y + 0.6, -D + 0.36, 0.04));
      g.add(rbox(0.6, 0.5, 0.5, '#a8774a', x + 0.9, y + 0.25, -D + 0.7, 0.04)); }
    if (k > 0) g.add(box(0.12, fh - 0.35, D * 0.6, '#f3efe8', -W / 2 + 0.25 + rw * k, y + (fh - 0.35) / 2, -D + D * 0.3));
  }
  // columns: a grid, the front row sits right at the cut so it reads
  const columns = [];
  const colM = mat(o.columnColor || '#7d8fa3', { rough: 0.45, metal: 0.3 });
  for (let k = 0; k <= nx; k++) for (const z of [-0.5, -D / 2, -D + 0.6]) { const x = -W / 2 + 0.25 + rw * k + (k === 0 ? 0.35 : k === nx ? -0.35 : 0); const c = rbox(0.6, H, 0.6, colM, x, H / 2, z, 0.03); g.add(c); if (z === -0.5) columns.push(c); }
  // foundations under the front columns: piles into the ground (y < 0)
  const piles = [];
  for (const c of columns) { const p = new THREE.Group(); p.position.set(c.position.x, 0, 0.45); p.add(rbox(1.6, 0.8, 1.6, '#b9b6b0', 0, -0.8, 0, 0.03), cyl(0.3, 0.3, 4.2, '#a9a6a0', 0, -3.1, 0, 16)); g.add(p); piles.push(p); }
  // rooftop pool with water + deck chairs
  const pool = new THREE.Group(); pool.position.y = H + 0.35; g.add(pool);
  const pw = W * 0.62, pd = D * 0.5;
  pool.add(box(pw + 0.6, 0.3, pd + 0.3, '#e6e9ec', 0, 0.15, -pd / 2 - 0.15 + 0.004));
  for (const sx of [-1, 1]) pool.add(box(0.3, 1.5, pd + 0.3, '#eef1f2', sx * (pw / 2 + 0.15), 0.75, -pd / 2 - 0.15 + 0.004));
  pool.add(box(pw + 0.6, 1.5, 0.3, '#eef1f2', 0, 0.75, -pd - 0.15));
  const tl = plane(pw, pd, tmat(TEX.tiles([pw, pd])), 0, 0.302, -pd / 2); tl.rotation.x = -Math.PI / 2; pool.add(tl);
  const water = waterBox({ w: pw, d: pd, h: 1.05, x: 0, y: 0.3, z: 0, color: '#3fc0ea' }); pool.add(water.group);
  for (const x of [-W / 2 + 1.2, W / 2 - 1.2]) { const ch = rbox(0.7, 0.12, 1.8, '#ffffff', x, 0.3, -2.5, 0.04); pool.add(ch); const um = new THREE.Group(); um.position.set(x, 0, -4.5); um.add(cyl(0.03, 0.03, 2.4, '#ddd', 0, 1.2, 0, 8), cyl(0.05, 1.1, 0.35, x < 0 ? '#ff6f61' : '#f2c14e', 0, 2.4, 0, 16)); pool.add(um); }
  return { group: g, columns, piles, pool, water, floors, H, W, D };
}
// a soft arrow (no text) pointing down: for pressure pulses
export function arrowDown(len = 1, color = '#ff8a3a', opacity = 0.9) { const g = new THREE.Group(); const m = mat(color, { opacity, emissive: color, ei: 0.35 }); g.add(cyl(0.06, 0.06, len, m, 0, len / 2 + 0.2, 0, 12)); const h = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.32, 16), m); h.rotation.x = Math.PI; h.position.y = 0.16; g.add(h); return g; }
