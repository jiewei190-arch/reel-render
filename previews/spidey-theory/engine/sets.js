// engine/sets.js — the set library. Each builder returns { scene, update(t), refs }.
// One mood light per set: warm key + hemisphere fill + fog; glow around lanterns/windows; 20–40 simple props each.
import { THREE, mat, box, cyl, cone, ico, ground, barrel, crate, cannon, ropeCoil, lantern, glowSprite, lightShaft, mast, ship, waveFlag, house, palm, hill, water, waves, skyDome, disc, motes, smokeColumn, hash, blob, balls, net, bunting, parrot, goldChest, table, bottles, sack, bucket, rug, sign, stall, laundry, cobbles, gulls, sunRays, cloud, island, fort, extra } from './world.js';
import { CAST } from './puppet.js';
import { LAND, DOTS } from './mapdata.js';

function base({ sky = ['#0b1230', '#2a3a6a'], fog = '#101830', near = 18, far = 90, hemi = ['#5a6aa0', '#2a1a10', 0.7], key = ['#9fb4ff', 0.9, [-8, 14, 6]], shadowBox = 14 }) {
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(fog, near, far); scene.background = new THREE.Color(fog);
  skyDome(scene, sky[0], sky[1]);
  scene.add(new THREE.HemisphereLight(hemi[0], hemi[1], hemi[2]));
  const k = new THREE.DirectionalLight(key[0], key[1]); k.position.set(...key[2]); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.radius = 6; k.shadow.bias = -0.0005;
  Object.assign(k.shadow.camera, { left: -shadowBox, right: shadowBox, top: shadowBox, bottom: -shadowBox, near: 0.5, far: 60 }); scene.add(k); scene.add(k.target);
  return { scene, key: k, ups: [] };
}
function stars(scene, n = 300, seed = 4) { const geo = new THREE.BufferGeometry(); const a = []; for (let i = 0; i < n; i++) { const th = hash(i, seed) * Math.PI * 2, ph = 0.08 + hash(i, seed + 1) * 0.9; a.push(Math.cos(th) * Math.cos(ph) * 140, Math.sin(ph) * 140, Math.sin(th) * Math.cos(ph) * 140); } geo.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: '#fff4dc', size: 0.6, fog: false }))); }

// ---------------- ship deck (night = Blackbeard's; day = a merchant ship) ----------------
export function deck(variant = 'night') {
  const night = variant === 'night';
  const B = night ? base({ sky: ['#121c4a', '#3a4c8a'], fog: '#1e2a5a', near: 18, far: 110, hemi: ['#7a88d0', '#6a4428', 1.0], key: ['#b8c8ff', 0.8, [-10, 14, -8]] })
    : base({ sky: ['#5aa0e0', '#cfe6f2'], fog: '#bcd8ea', near: 25, far: 140, hemi: ['#cfe6ff', '#8a6a40', 1.1], key: ['#fff0d0', 1.5, [8, 14, 8]] });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  const plank = night ? ['#a8784c', '#9c6e44'] : ['#d6ac78', '#caa06c'];
  for (let i = 0; i < 16; i++) box(g, plank[i % 2], 1.0, 0.3, 14, -8 + i, -0.3, -1, 0, { cast: false });
  for (let i = 0; i < 16; i++) box(g, night ? '#6a4428' : '#9a7444', 0.04, 0.02, 14, -7.5 + i, 0, -1, 0, { cast: false });
  // rail at the back + posts
  box(g, night ? '#9a6a40' : '#b88048', 16, 0.16, 0.22, 0, 1.05, -5.6); box(g, night ? '#7a5032' : '#a06c3a', 16, 0.9, 0.12, 0, 0, -5.5);
  for (let i = 0; i < 9; i++) box(g, night ? '#4a2c1c' : '#7a4e28', 0.18, 1.1, 0.18, -8 + i * 2, 0, -5.55);
  const sea = water(S, { c: night ? '#1c2c52' : '#3f86b8', y: -2.2 }); B.ups.push(t => waves(sea, t, 0.18));
  mast(g, -3.2, -2.6, 11, night ? '#5a3a22' : '#8a6034'); mast(g, 4.8, -3.6, 10, night ? '#5a3a22' : '#8a6034');
  // rigging ropes
  for (const [x0, x1] of [[-3.2, -7.5], [-3.2, 0.5], [4.8, 1.5], [4.8, 8]]) { const len = Math.hypot(x1 - x0, 10); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, len, 4), mat('#2a1e16')); r.position.set((x0 + x1) / 2, 5.5, -5.4); r.rotation.z = Math.atan2(x1 - x0, 10); g.add(r); }
  // props: barrels, crates, cannons, rope, bucket, wheel, chest
  barrel(g, 5.2, -1.2); barrel(g, 5.9, -1.6, 0.95); barrel(g, 5.5, -0.5, 1.05); barrel(g, 5.6, -1.0, 0.9).position.y = 0.8;
  crate(g, -5.6, -1.6, 1, 0.3); crate(g, -6.3, -0.8, 0.9, -0.2); crate(g, -5.8, -1.3, 0.8, 0.6, '#b8864a', 0.6);
  for (const x of (night ? [-5.4, -3.6, -1.8, 0, 1.8, 3.6] : [-1.5, 1.5])) cannon(g, x, -4.7, 0);
  ropeCoil(g, -4.2, 0.6); ropeCoil(g, 3.2, 0.9);
  cyl(g, '#7a5a3a', 0.2, 0.17, 0.35, -2.2, 0, 0.8, 8);
  const wh = new THREE.Group(); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 6, 16), mat('#6a4022')); wh.add(ring); for (let i = 0; i < 8; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.4, 0.04), mat('#6a4022')); sp.rotation.z = i * Math.PI / 8; wh.add(sp); } wh.position.set(7.2, 1.5, -2.6); g.add(wh); box(g, '#5a3a22', 0.25, 1.0, 0.25, 7.2, 0, -2.7);
  // overhead beam with lanterns
  box(g, night ? '#3a2418' : '#7a5030', 16, 0.18, 0.18, 0, 3.6, -1.8, 0, { cast: false });
  // ---- v2 dressing (30–50 props, each with a soft AO blob) ----
  for (const [x, z] of [[5.2, -1.2], [5.9, -1.6], [5.5, -0.5]]) blob(g, x, z, 0.45);
  for (const [x, z] of [[-5.6, -1.6], [-6.3, -0.8]]) blob(g, x, z, 0.55);
  balls(g, -0.9, -4.0); balls(g, 2.5, -4.0); balls(g, -4.4, -4.0);
  net(g, 6.6, 1.0, -5.3, 2.4, 1.6, 0); net(g, -7.2, 0.9, -5.3, 1.8, 1.2, 0);
  bunting(g, -7.5, 7.5, 5.2, -5.2, ['#d8463a', '#f2c14e', '#efe6d0', '#3a3a52']);
  parrot(g, 3.6, -3.2); goldChest(g, -3.3, 0.9, 0.4); table(g, -6.2, 1.6, { w: 1.4, d: 0.9 }); bottles(g, -6.6, 1.5, 3);
  rug(g, -4.6, 1.2, 2.2, 1.4, 0.15); sack(g, 6.6, 0.4); sack(g, 7.1, -0.2, 0.85); bucket(g, -1.6, 1.4); bucket(g, 4.4, 1.6);
  crate(g, 7.0, -3.6, 0.9, 0.2); blob(g, 7.0, -3.6, 0.5); barrel(g, -7.2, -3.4); blob(g, -7.2, -3.4, 0.4); ropeCoil(g, 1.0, 1.9); blob(g, 1.0, 1.9, 0.4);
  for (const x of [-5.4, -3.6, -1.8, 0, 1.8, 3.6]) blob(g, x, -4.7, 0.6, 0.5);
  const mop = box(g, '#8a6a44', 0.05, 1.5, 0.05, 2.0, 0, -4.9); mop.rotation.z = 0.25;
  if (night) { lightShaft(S, -3, 9, -2.5, { w: 2.2, h: 9, color: '#b8c8ff', opacity: 0.08, rz: 0.3 }); lightShaft(S, 2.5, 9, -2, { w: 1.6, h: 9, color: '#ffd9a0', opacity: 0.07, rz: -0.2 }); }
  const lights = night ? [lantern(g, -2.6, 2.3, -4.3, { intensity: 2.6, dist: 6, hang: false }), lantern(g, -2, 2.9, -1.8, { intensity: 4.5, dist: 9, glowSize: 3.2 }), lantern(g, 2.6, 2.9, -1.8, { intensity: 4.5, dist: 9, glowSize: 3.2 }), lantern(g, -6.5, 2.9, -1.8, { intensity: 3, dist: 7 }), lantern(g, 6.8, 2.9, -1.8, { intensity: 3, dist: 7 }), lantern(g, 0.6, 2.4, 1.8, { intensity: 2.2, dist: 6, glowSize: 2 })] : [];
  B.ups.push(t => lights.forEach((L, i) => { const f = 0.85 + 0.15 * Math.sin(t * 9 + i * 2) * Math.sin(t * 3.7 + i); L.light.intensity = L.base * f; L.sprite.material.opacity = 0.55 * f; }));
  if (night) { stars(S); disc(S, '#f4f2ff', 4, -40, 30, -110, 6); }
  else disc(S, '#fff6d8', 5, 50, 45, -100, 5);
  const dust = motes(S, { n: 220, box: [16, 5, 8], center: [0, 2.2, -1], color: night ? '#ffcf8a' : '#fff6d8', size: 0.07, seed: night ? 3 : 7, opacity: night ? 0.85 : 0.55 }); if (night) { const em = motes(S, { n: 60, box: [3, 3, 2], center: [0.6, 2.2, 0], color: '#ff9a3a', size: 0.06, rise: 0.4, seed: 21 }); B.ups.push(t => em.userData.update(t)); } B.ups.push(t => dust.userData.update(t));
  // distant ships on the horizon (navy sloops in the night variant are switched on per shot)
  const far1 = ship(S, { x: -16, z: -34, s: 1.5, ry: 0.3, hull: night ? '#141828' : '#4a3a2a', sail: night ? '#3a4466' : '#efe4c8', flagC: night ? '#f2ece0' : '#3a5a9a', skull: false, cross: night, masts: 2 });
  const far2 = ship(S, { x: -4, z: -44, s: 1.4, ry: 0.4, hull: night ? '#141828' : '#4a3a2a', sail: night ? '#3a4466' : '#efe4c8', flagC: '#f2ece0', skull: false, cross: true, masts: 2 });
  far1.visible = far2.visible = false;
  const navyLights = [far1, far2].map(sh => { const s = glowSprite('#ffc070', 2.2, 0.9); s.position.set(sh.position.x + 4, 1.2, sh.position.z); S.add(s); s.visible = false; return s; });
  B.ups.push(t => { [far1, far2].forEach(s => { s.position.y = Math.sin(t * 0.8 + s.position.x) * 0.15 - 1.8; waveFlag(s.userData.flag, t); }); });
  if (night) { const sm = smokeColumn(S, -7.8, 1.2, -4.4, { n: 7, size: 0.3, rise: 0.4, opacity: 0.25, color: '#8a8aa8' }); B.ups.push(t => sm.update(t)); }
  B.ups.push(t => { g.rotation.z = Math.sin(t * 0.5) * 0.008; g.position.y = Math.sin(t * 0.7) * 0.03; });
  return { scene: S, update: t => B.ups.forEach(f => f(t)), refs: { navy: [far1, far2, ...navyLights], cannons: g } };
}

// ---------------- Caribbean port at dusk ----------------
export function port() {
  const B = base({ sky: ['#6a7ac0', '#ffc890'], fog: '#f0c098', near: 24, far: 130, hemi: ['#ffd8b0', '#8a6a5a', 1.15], key: ['#ffc888', 1.6, [16, 10, -8]], shadowBox: 18 });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  ground(g, '#e8c898', 80, 30, 0).position.z = -14; cobbles(g, 0, -3.6, 30, 5);
  const sea = water(S, { c: '#c87a7a', y: -0.4 }); sea.position.z = 30; B.ups.push(t => waves(sea, t, 0.08));
  // dock planks (foreground)
  for (let i = 0; i < 14; i++) box(g, i % 2 ? '#b8885a' : '#ac7c50', 1.0, 0.25, 7, -7 + i, -0.25, 3, 0, { cast: false });
  for (const x of [-7, -3, 1, 5]) cyl(g, '#4a3020', 0.16, 0.16, 1.2, x, -0.5, 6.4, 6);
  const cols = ['#f0d2a0', '#e8a882', '#9cc4cc', '#f2e2b8', '#d89a72', '#b8d0a0', '#e6b8c0', '#f0c890'], roofs = ['#a8402e', '#7a3a2a', '#b85a32', '#6a4a3a'];
  for (let i = 0; i < 11; i++) house(g, -15 + i * 3.0 + hash(i, 2) * 0.6, -7 - hash(i, 3) * 2.5, { w: 2.2 + hash(i, 4) * 0.8, h: 2.2 + hash(i, 5) * 1.6, d: 2.2, c: cols[i % cols.length], roof: roofs[i % 4], lit: hash(i, 6) > 0.3 ? 1 : 0 });
  for (let i = 0; i < 6; i++) house(g, -20 + i * 7, -16, { w: 3, h: 3.5, d: 3, c: cols[(i + 3) % 8], roof: roofs[(i + 1) % 4], lit: 1 });
  for (const [x, z, h] of [[-9, -3.5, 4.4], [8.5, -3.8, 4], [12, -5, 4.6], [-13, -4.5, 3.8]]) palm(g, x, z, h, 0.12);
  // ---- v2 dressing ----
  stall(g, -7.0, -2.8, { stripe: ['#3f7fb8', '#f2e6d0'], goods: ['#c8d8e0', '#9ab0c0'], label: 'fish' }); stall(g, 10.5, -3.2, { stripe: ['#6aa84a', '#f2e6d0'], goods: ['#e05a2a', '#f2b134', '#6aa84a'], label: 'fruit' });
  sign(g, -1.0, 2.9, -5.85, 'tavern', { w: 1.5, h: 0.5 }); sign(g, 6.2, 2.6, -5.85, 'rope & sail', { w: 1.8, h: 0.5, bg: '#3a5a7a' });
  const wash = laundry(g, -6, -1.5, 3.4, -5.6); B.ups.push(t => wash.forEach((m, i) => m.rotation.x = Math.sin(t * 2 + i) * 0.15));
  for (const [x, z] of [[-5.6, 0.4], [-6.3, 1.0]]) { crate(g, x, z, 0.7, 0.3, '#b8864a'); blob(g, x, z, 0.4); }
  for (let i = 0; i < 4; i++) ico(g, '#a8b8c4', 0.08, -5.75 + i * 0.12, 0.48, 0.4); sack(g, 1.4, -2.6); sack(g, 1.9, -2.9, 0.8); bucket(g, -2.2, 0.8); bottles(g, 3.6, -1.6, 3); ropeCoil(g, 5.2, 1.8); blob(g, 5.2, 1.8, 0.4);
  for (const [x, z] of [[-4.6, -1.2], [-5.3, -1.6]]) blob(g, x, z, 0.45);
  const gl = gulls(S, { n: 7, center: [0, 9, -12], r: 12 }); B.ups.push(t => gl.update(t));
  [[CAST.townsfolk(0), -10.5, -4.6, 'present'], [CAST.townsfolk(1), -8.6, -5.0, 'rest'], [CAST.townsfolk(2), 7.6, -4.4, 'hips'], [CAST.townsfolk(3), 12.2, -5.2, 'rest'], [CAST.townsfolk(4), 3.2, -5.4, 'hold']].forEach(([sp, x, z, p], i) => extra(S, sp, x, z, { t: i, pose: undefined, brow: 'neutral', mouth: i % 2 ? 'smile' : 'flat', look: [i % 2 ? 0.5 : -0.5, 0] }, 1.6, 0));
  // market stall
  box(g, '#8a5a34', 2.4, 0.9, 1.0, 4.2, 0, -2.6); for (const x of [3.1, 5.3]) box(g, '#5a3a22', 0.1, 2.0, 0.1, x, 0, -2.2); const aw = new THREE.Mesh(new THREE.ConeGeometry(1.9, 0.7, 4, 1, true), mat('#d8463a', { side: THREE.DoubleSide })); aw.rotation.y = Math.PI / 4; aw.scale.set(1, 1, 0.6); aw.position.set(4.2, 2.3, -2.4); aw.castShadow = true; g.add(aw);
  for (let i = 0; i < 5; i++) ico(g, ['#f2b134', '#e05a2a', '#6aa84a'][i % 3], 0.14, 3.5 + i * 0.3, 1.0, -2.5);
  barrel(g, -4.6, -1.2); barrel(g, -5.3, -1.6, 0.9); crate(g, -6.2, -0.8, 0.9, 0.4); crate(g, 6.6, 0.4, 0.8, -0.3); crate(g, 6.9, -0.4, 0.7, 0.2, '#b8864a', 0.56);
  ropeCoil(g, -2.6, 1.6);
  // lamp posts with lanterns
  const lights = [[-3, -1.6], [2.2, -1.8], [9, -2.2]].map(([x, z]) => { box(g, '#2a1e16', 0.12, 2.6, 0.12, x, 0, z); box(g, '#2a1e16', 0.5, 0.08, 0.08, x + 0.2, 2.6, z); blob(g, x, z, 0.3); return lantern(g, x + 0.42, 2.1, z, { intensity: 3, dist: 7, glowSize: 2.8 }); });
  B.ups.push(t => lights.forEach((L, i) => { const f = 0.85 + 0.15 * Math.sin(t * 8 + i * 2); L.light.intensity = L.base * f; }));
  // boats + moored ships on the right
  const s1 = ship(S, { x: 22, z: 10, s: 0.9, ry: -0.4, hull: '#5a3424', flagC: '#2a3a6a', skull: false, masts: 2 }); const s2 = ship(S, { x: -24, z: 14, s: 1.0, ry: 0.5, hull: '#4a2a20', skull: false, flagC: '#6a2a2a' });
  B.ups.push(t => [s1, s2].forEach((s, i) => { s.position.y = Math.sin(t * 0.8 + i) * 0.1 - 0.2; waveFlag(s.userData.flag, t); }));
  for (const [x, z, r, h, c] of [[-30, -40, 14, 12, '#7a5a8a'], [-8, -46, 18, 16, '#6a4a7a'], [22, -42, 15, 11, '#8a5a7a'], [40, -38, 10, 8, '#7a5a8a']]) hill(S, x, z, r, h, c);
  disc(S, '#ffe2a0', 6, 20, 10, -110, 6);
  for (let i = 0; i < 5; i++) { const sm = smokeColumn(S, -15 + i * 6.5, 4.8, -8, { n: 5, size: 0.25, rise: 0.35, opacity: 0.22, color: '#b8a0b0', seed: i }); B.ups.push(t => sm.update(t)); }
  const dust = motes(S, { n: 120, box: [20, 5, 10], center: [0, 2.2, -1], color: '#ffd8a0', size: 0.06, seed: 9, opacity: 0.6 }); B.ups.push(t => dust.userData.update(t));
  return { scene: S, update: t => B.ups.forEach(f => f(t)), refs: {} };
}

// ---------------- open sea, day (the capture / Queen Anne's Revenge) ----------------
export function sea() {
  const B = base({ sky: ['#3a7ac8', '#d6eaf4'], fog: '#c8e0ee', near: 30, far: 160, hemi: ['#d8ecff', '#2a5a7a', 1.0], key: ['#fff0d0', 1.6, [10, 16, 6]], shadowBox: 20 });
  const S = B.scene; const w = water(S, { c: '#3a8ac0', y: 0, w: 400, d: 400, seg: 80 }); B.ups.push(t => waves(w, t, 0.25));
  const qar = ship(S, { x: 0, z: 0, s: 1.7, ry: -0.25, guns: true, hull: '#6a4430', sail: '#efe4c8', flagC: '#141418', skull: true, masts: 3 });
  const french = ship(S, { x: 18, z: -14, s: 1.5, ry: -0.6, hull: '#5a4030', sail: '#f2ead6', flagC: '#f2f2f6', skull: false, masts: 3 });
  const sloop = ship(S, { x: -12, z: -6, s: 0.9, ry: 0.2, hull: '#2a1a14', sail: '#d8ccb0', flagC: '#141418', skull: true, masts: 2 });
  B.ups.push(t => [qar, french, sloop].forEach((s, i) => { s.position.y = Math.sin(t * 0.9 + i * 2) * 0.18 - 0.3; s.rotation.z = Math.sin(t * 0.7 + i) * 0.03; waveFlag(s.userData.flag, t); }));
  const sun = sunRays(S, -30, 34, -110, { r: 6 }); B.ups.push(t => sun.update(t));
  for (let i = 0; i < 9; i++) cloud(S, -90 + i * 24, 22 + hash(i, 3) * 14, -95 - hash(i, 4) * 10, 1.2 + hash(i, 5) * 0.8);
  island(S, -34, -40, 6, 7, { palms: 4, seed: 1 }); island(S, 30, -55, 9, 10, { palms: 5, seed: 2 }); island(S, 58, -30, 5, 5, { palms: 3, seed: 3 }); island(S, -60, -70, 10, 12, { palms: 4, seed: 4 });
  fort(S, 30, -48, 0.9); const fl = [ship(S, { x: 40, z: -26, s: 1.0, ry: 2.6, hull: '#6a4a34', flagC: '#f2ece0', skull: false, cross: true, masts: 2 }), ship(S, { x: 50, z: -34, s: 0.9, ry: 2.8, hull: '#6a4a34', flagC: '#f2ece0', skull: false, cross: true, masts: 2 })];
  B.ups.push(t => fl.forEach((s, i) => { s.position.y = Math.sin(t * 0.8 + i) * 0.15 - 0.3; waveFlag(s.userData.flag, t); }));
  const gl = gulls(S, { n: 8, center: [0, 12, -16], r: 18 }); B.ups.push(t => gl.update(t));
  const smk = smokeColumn(S, 12, 2, -10, { n: 10, size: 1.2, rise: 0.8, opacity: 0.45, color: '#d8d4cc', wind: 0.6 }); B.ups.push(t => smk.update(t));
  return { scene: S, update: t => B.ups.forEach(f => f(t)), refs: { qar, french, sloop } };
}

// ---------------- Charleston harbour (late afternoon) ----------------
export function harbor() {
  const B = base({ sky: ['#7a8ac8', '#ffd0a0'], fog: '#f2c4a0', near: 30, far: 150, hemi: ['#ffe0c0', '#7a6a7a', 1.15], key: ['#ffd098', 1.6, [-14, 10, -6]], shadowBox: 16 });
  const S = B.scene; const w = water(S, { c: '#5a7a9a', y: -0.4, w: 400, d: 400, seg: 70 }); B.ups.push(t => waves(w, t, 0.1));
  const g = new THREE.Group(); S.add(g);
  // foreground dock
  for (let i = 0; i < 12; i++) box(g, i % 2 ? '#b88c62' : '#ac8058', 1.0, 0.3, 6, -6 + i, -0.3, 1, 0, { cast: false });
  for (const x of [-6, -2, 2, 6]) cyl(g, '#4a3020', 0.16, 0.16, 1.6, x, -1, -2, 6);
  crate(g, -4.2, -0.6, 1, 0.2); crate(g, -4.9, 0.2, 0.9, -0.3); barrel(g, 4.6, -0.8); barrel(g, 5.3, -0.3, 0.9); ropeCoil(g, 3.4, 1.5);
  const lights = [lantern(g, -2.6, 2.4, -1.4, { intensity: 2.6, dist: 6, glowSize: 2.6 })]; box(g, '#2a1e16', 0.1, 2.9, 0.1, -2.6, 0, -1.4);
  // ---- v2 dressing ----
  for (const [x, z, r] of [[-4.2, -0.6, 0.55], [-4.9, 0.2, 0.5], [4.6, -0.8, 0.45], [5.3, -0.3, 0.4], [3.4, 1.5, 0.4]]) blob(g, x, z, r);
  net(g, 5.6, 0.9, -1.8, 2, 1.2); sack(g, -5.6, 1.4); sack(g, -6.0, 0.8, 0.8); bucket(g, 2.2, 2.4); bottles(g, -3.2, 2.0, 2); crate(g, 6.2, 1.2, 0.8, 0.4, '#c89a5a'); blob(g, 6.2, 1.2, 0.45); barrel(g, -2.0, -1.4, 0.9); blob(g, -2.0, -1.4, 0.4);
  sign(g, -6.4, 1.6, -1.9, 'customs', { w: 1.5, h: 0.45, bg: '#2f6a4a' }); box(g, '#5a3a22', 0.08, 1.4, 0.08, -6.4, 0, -1.95);
  const gl = gulls(S, { n: 6, center: [0, 8, -12], r: 12 }); B.ups.push(t => gl.update(t));
  [[CAST.townsfolk(0), -8.5, -1.2, 'rest'], [CAST.townsfolk(2), 8.4, -1.4, 'hips'], [CAST.townsfolk(4), 9.6, -0.8, 'rest']].forEach(([sp, x, z], i) => extra(S, sp, x, z, { t: i, brow: 'worried', mouth: 'frown', look: [-0.4, 0] }, 1.6, 0));
  // the medicine chest (hidden until its shot)
  const med = new THREE.Group(); box(med, '#8a5a34', 1.1, 0.6, 0.7, 0, 0, 0); box(med, '#d9a63e', 1.14, 0.08, 0.74, 0, 0.3, 0); box(med, '#f2ece0', 0.36, 0.36, 0.02, 0, 0.12, 0.36, 0, { cast: false }); box(med, '#c8282a', 0.08, 0.28, 0.03, 0, 0.16, 0.37, 0, { cast: false }); box(med, '#c8282a', 0.28, 0.08, 0.03, 0, 0.26, 0.37, 0, { cast: false });
  ['#3f8f6a', '#8a3a3a', '#3a5a9a', '#9a7a2a'].forEach((c, i) => { cyl(med, c, 0.08, 0.1, 0.36, -0.36 + i * 0.24, 0.6, 0, 8); cyl(med, '#8a5a34', 0.04, 0.04, 0.1, -0.36 + i * 0.24, 0.96, 0, 6); });
  const mg = glowSprite('#9ff0d0', 3, 0.5); mg.position.y = 0.8; med.add(mg); med.position.set(0.6, 0, 1.6); med.visible = false; g.add(med);
  // town on the far shore
  const tg = new THREE.Group(); S.add(tg); ground(tg, '#8a9a6a', 120, 20, 0).position.z = -50;
  const cols = ['#e8d8c0', '#d8b8a0', '#c8d0d8', '#f0e0c8', '#b8a090'];
  for (let i = 0; i < 16; i++) house(tg, -36 + i * 4.6, -46 - hash(i, 7) * 4, { w: 3, h: 3 + hash(i, 8) * 3, d: 3, c: cols[i % 5], roof: ['#6a4a4a', '#5a5a6a', '#7a4a3a'][i % 3], lit: hash(i, 9) > 0.5 ? 0.6 : 0 });
  for (const [x, h] of [[-12, 12], [10, 15]]) { box(tg, '#efe6d8', 2.4, h * 0.6, 2.4, x, 0, -44); box(tg, '#efe6d8', 1.6, h * 0.25, 1.6, x, h * 0.6, -44); cone(tg, '#4a5a6a', 1.1, h * 0.4, x, h * 0.85, -44, 6); }
  // blockading ships across the harbour mouth
  const ships = [[-22, -22, 0.4], [-8, -18, -0.2], [7, -20, 0.3], [21, -24, -0.4]].map(([x, z, ry], i) => ship(S, { x, z, s: 1.2, ry, hull: '#2a1a1a', sail: '#e2d6bc', flagC: '#141418', skull: true, masts: i % 2 ? 2 : 3 }));
  B.ups.push(t => { ships.forEach((s, i) => { s.position.y = Math.sin(t * 0.8 + i) * 0.12 - 0.3; waveFlag(s.userData.flag, t); }); lights.forEach(L => L.light.intensity = L.base * (0.85 + 0.15 * Math.sin(t * 8))); });
  disc(S, '#ffe8b8', 5, -50, 18, -100, 5);
  const dust = motes(S, { n: 100, box: [16, 5, 8], center: [0, 2, 0], color: '#ffe0b0', size: 0.06, seed: 11, opacity: 0.55 }); B.ups.push(t => dust.userData.update(t));
  return { scene: S, update: t => B.ups.forEach(f => f(t)), refs: { med, ships } };
}

// ---------------- map table (chapter transitions) ----------------
const LON0 = -98, LON1 = -56, LAT0 = 8, LAT1 = 38;
export const mapXY = (lon, lat, W = 4.2, D = 3.0) => [((lon - LON0) / (LON1 - LON0) - 0.5) * W, ((LAT1 - lat) / (LAT1 - LAT0) - 0.5) * D];
function mapTexture() {
  const c = document.createElement('canvas'); c.width = 2800; c.height = 2000; const k = c.getContext('2d');
  const P = (lo, la) => [(lo - LON0) / (LON1 - LON0) * c.width, (LAT1 - la) / (LAT1 - LAT0) * c.height];
  const gr = k.createLinearGradient(0, 0, c.width, c.height); gr.addColorStop(0, '#f0dcb0'); gr.addColorStop(1, '#dcc290'); k.fillStyle = gr; k.fillRect(0, 0, c.width, c.height);
  k.fillStyle = 'rgba(120,170,180,.22)'; k.fillRect(0, 0, c.width, c.height);
  k.strokeStyle = 'rgba(120,90,50,.18)'; k.lineWidth = 3; for (let lo = -95; lo <= -60; lo += 5) { k.beginPath(); k.moveTo(...P(lo, 40)); k.lineTo(...P(lo, 6)); k.stroke(); } for (let la = 10; la <= 35; la += 5) { k.beginPath(); k.moveTo(...P(-100, la)); k.lineTo(...P(-50, la)); k.stroke(); }
  for (const key in LAND) { k.beginPath(); LAND[key].forEach(([lo, la], i) => (i ? k.lineTo(...P(lo, la)) : k.moveTo(...P(lo, la)))); k.closePath(); k.fillStyle = '#c9b77e'; k.fill(); k.strokeStyle = '#6a4a26'; k.lineWidth = 5; k.stroke(); }
  for (const [lo, la, s] of DOTS) { const [x, y] = P(lo, la); k.fillStyle = '#c9b77e'; k.strokeStyle = '#6a4a26'; k.lineWidth = 3; k.beginPath(); k.ellipse(x, y, 40 * s + 6, 18 * s + 4, -0.5, 0, 7); k.fill(); k.stroke(); }
  // compass rose
  k.save(); k.translate(2350, 1550); k.strokeStyle = '#6a4a26'; k.fillStyle = '#8a2a1e'; k.lineWidth = 5; k.beginPath(); k.arc(0, 0, 150, 0, 7); k.stroke(); for (let i = 0; i < 4; i++) { k.rotate(Math.PI / 2); k.beginPath(); k.moveTo(0, -190); k.lineTo(26, 0); k.lineTo(-26, 0); k.fill(); } k.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function mapTable() {
  const B = base({ sky: ['#3a2418', '#5a3a26'], fog: '#3a2418', near: 8, far: 30, hemi: ['#ffe0b8', '#6a4428', 0.9], key: ['#ffd8a0', 1.4, [-3, 6, 2]], shadowBox: 4 });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  box(g, '#9a6a40', 6, 0.2, 4.4, 0, -0.2, 0);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.0), new THREE.MeshLambertMaterial({ map: mapTexture() })); m.rotation.x = -Math.PI / 2; m.position.y = 0.005; m.receiveShadow = true; g.add(m);
  // pins: Nassau, Charleston, Ocracoke
  const pins = {}; for (const [n, lo, la] of [['nassau', -77.35, 25.06], ['charleston', -79.93, 32.78], ['ocracoke', -76.0, 35.1]]) { const [x, z] = mapXY(lo, la); const p = new THREE.Group(); cyl(p, '#d8d0c0', 0.008, 0.008, 0.16, 0, 0, 0, 6); ico(p, '#c8281e', 0.04, 0, 0.17, 0); p.position.set(x, 0, z); g.add(p); pins[n] = p; }
  // little ship models on the map
  const s1 = ship(g, { x: mapXY(-74, 27)[0], z: mapXY(-74, 27)[1], s: 0.045, ry: 0.6 }); const s2 = ship(g, { x: mapXY(-71, 21)[0], z: mapXY(-71, 21)[1], s: 0.04, ry: -0.4, skull: false, flagC: '#f2f2f6' });
  // candle, ink pot, quill, coins, open book, magnifier
  cyl(g, '#efe6d0', 0.07, 0.08, 0.5, -2.5, 0, -1.6, 10); const fl = cone(g, '#ffd27a', 0.035, 0.12, -2.5, 0.5, -1.6, 6, { emissive: '#ffb050', ei: 1.5, cast: false }); const cl = new THREE.PointLight('#ffb35a', 3, 5, 1.5); cl.position.set(-2.5, 0.7, -1.6); S.add(cl); const cs = glowSprite('#ffb35a', 0.9); cs.position.set(-2.5, 0.6, -1.6); S.add(cs);
  cyl(g, '#1a1a24', 0.1, 0.12, 0.16, 2.4, 0, -1.5, 8); const q = box(g, '#efe6d8', 0.03, 0.03, 0.6, 2.3, 0.2, -1.4, 0.5); q.rotation.x = -0.6;
  for (let i = 0; i < 6; i++) cyl(g, '#e8b84a', 0.06, 0.06, 0.015, 2.0 + hash(i, 1) * 0.4, i * 0.015, 1.4 + hash(i, 2) * 0.3, 12);
  const book = new THREE.Group(); box(book, '#5a2a22', 1.3, 0.06, 0.9, 0, 0, 0); for (const sx of [-0.32, 0.32]) { const pg = box(book, '#f2e8d0', 0.6, 0.04, 0.84, sx, 0.06, 0); pg.rotation.z = sx < 0 ? 0.06 : -0.06; } book.position.set(-1.6, 0, 1.3); book.rotation.y = 0.3; g.add(book);
  const mag = new THREE.Group(); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 6, 18), mat('#c8a04a')); rim.rotation.x = -Math.PI / 2; mag.add(rim); box(mag, '#5a3a22', 0.05, 0.05, 0.36, 0, 0, 0.36); mag.position.set(-1.4, 0.13, 1.3); g.add(mag);
  B.ups.push(t => { const f = 0.85 + 0.15 * Math.sin(t * 11) * Math.sin(t * 4.3); cl.intensity = 3 * f; fl.scale.y = 0.9 + 0.2 * f; });
  const dust = motes(S, { n: 70, box: [5, 2, 4], center: [0, 1, 0], color: '#ffd8a0', size: 0.025, seed: 13, opacity: 0.6, rise: 0.05 }); B.ups.push(t => dust.userData.update(t));
  return { scene: S, update: t => B.ups.forEach(f => f(t)), refs: { pins, book } };
}

// ======================= spidey-theory sets =======================
function windowsTex(cols, rows, { wall = '#8a6a7a', lit = '#ffcf7a', dark = '#3a3048', p = 0.45, seed = 1 } = {}) {
  const c = document.createElement('canvas'); c.width = cols * 16; c.height = rows * 20; const k = c.getContext('2d'); k.fillStyle = wall; k.fillRect(0, 0, c.width, c.height);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { k.fillStyle = hash(i * 31 + j, seed) < p ? lit : dark; k.fillRect(i * 16 + 4, j * 20 + 5, 8, 11); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function tower(g, x, z, w, h, d, { wall, lit, seed, emissive = 0.55, roof = '#3a3048' }) {
  const mt = new THREE.MeshLambertMaterial({ map: windowsTex(Math.max(2, Math.round(w * 0.9)), Math.max(2, Math.round(h * 0.55)), { wall, lit, seed }), emissive: '#ffffff', emissiveMap: windowsTex(Math.max(2, Math.round(w * 0.9)), Math.max(2, Math.round(h * 0.55)), { wall: '#000000', lit: '#ffb860', dark: '#000000', seed }), emissiveIntensity: emissive });
  const side = new THREE.MeshLambertMaterial({ color: wall, flatShading: true }); const top = new THREE.MeshLambertMaterial({ color: roof });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, top, top, mt, side]); m.position.set(x, h / 2, z); m.castShadow = true; m.receiveShadow = true; g.add(m);
  if (hash(seed, 3) > 0.5) { box(g, roof, w * 0.4, h * 0.08, d * 0.4, x, h, z); }
  if (hash(seed, 4) > 0.6) { cyl(g, roof, 0.05, 0.05, 3, x + w * 0.3, h, z, 4); }
  return m;
}
export function rooftop() {
  const B = base({ sky: ['#4a4a8a', '#ffb07a'], fog: '#e8a08a', near: 30, far: 260, hemi: ['#ffd0b8', '#5a4a6a', 1.1], key: ['#ffb880', 1.6, [-14, 8, -14]], shadowBox: 14 });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  // roof deck (gravel) + parapets
  ground(g, '#a8948a', 40, 30, 0).position.z = -2; box(g, '#b8a49a', 16, 0.02, 10, 0, 0, -0.2, 0, { cast: false }); for (let i = 0; i < 8; i++) box(g, '#a89488', 0.04, 0.025, 10, -7 + i * 2, 0, -0.2, 0, { cast: false });
  box(g, '#b07a6a', 16, 1.0, 0.4, 0, 0, -5.2); box(g, '#b07a6a', 0.4, 1.0, 10, -8, 0, -0.2); box(g, '#b07a6a', 0.4, 1.0, 10, 8, 0, -0.2); box(g, '#d8a48a', 16.2, 0.12, 0.5, 0, 1.0, -5.2);
  // water tower
  const wt = new THREE.Group(); cyl(wt, '#8a5a3a', 1.2, 1.2, 2.2, 0, 2.2, 0, 12); cone(wt, '#6a4a3a', 1.35, 1.0, 0, 4.4, 0, 12); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.4; box(wt, '#4a3a3a', 0.12, 2.2, 0.12, Math.cos(a) * 1.0, 0, Math.sin(a) * 1.0); } for (const y of [2.6, 3.4, 4.0]) cyl(wt, '#3a2a2a', 1.23, 1.23, 0.06, 0, y, 0, 12); wt.position.set(-5.4, 0, -3.6); g.add(wt); blob(g, -5.4, -3.6, 1.6);
  // AC units, vents, skylight, antenna, chimney stack, pipes, crates, chairs, string lights
  for (const [x, z] of [[4.6, -3.6], [5.9, -3.6], [5.2, -2.2]]) { box(g, '#c8c4bc', 1.0, 0.8, 0.8, x, 0, z); const f = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 10), mat('#5a5a62')); f.position.set(x, 0.82, z); g.add(f); blob(g, x, z, 0.7); }
  for (const [x, z] of [[2.0, -4.2], [-2.6, -4.4]]) { cyl(g, '#9a9aa2', 0.12, 0.12, 0.9, x, 0, z, 8); const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.14, 0.2, 8), mat('#8a8a92')); hd.position.set(x, 0.95, z); g.add(hd); blob(g, x, z, 0.3); }
  box(g, '#7a8a9a', 1.8, 0.3, 1.2, -2.8, 0, -1.6); const sk = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.4, 1.0), mat('#a8c8e0', { emissive: '#ffcf8a', ei: 0.3 })); sk.position.set(-2.8, 0.45, -1.6); sk.rotation.x = 0.0; g.add(sk); blob(g, -2.8, -1.6, 1.2);
  cyl(g, '#5a5a62', 0.04, 0.05, 4.5, 3.0, 1.0, -4.9, 5); box(g, '#5a5a62', 1.2, 0.05, 0.05, 3.0, 4.6, -4.9); box(g, '#5a5a62', 0.8, 0.05, 0.05, 3.0, 4.0, -4.9);
  box(g, '#a86a5a', 1.0, 1.8, 0.8, -7.2, 1.0, -4.6); for (const x of [-7.4, -7.0]) cyl(g, '#4a4a52', 0.12, 0.12, 0.4, x, 2.8, -4.6, 8);
  box(g, '#7a7a82', 6, 0.12, 0.12, 1.0, 0.15, -4.8); box(g, '#7a7a82', 0.12, 0.12, 3, 3.9, 0.15, -3.3);
  crate(g, 3.2, 0.8, 0.8, 0.3, '#b8864a'); blob(g, 3.2, 0.8, 0.45); crate(g, 3.6, 1.4, 0.6, -0.2, '#a87a40'); blob(g, 3.6, 1.4, 0.35);
  for (const [x, z, r] of [[-1.4, 1.6, 0.4], [1.0, 1.9, -0.6]]) { const ch = new THREE.Group(); box(ch, '#3f7fb8', 0.6, 0.06, 0.6, 0, 0.45, 0); box(ch, '#3f7fb8', 0.6, 0.6, 0.06, 0, 0.5, -0.3); for (const sx of [-0.26, 0.26]) for (const sz of [-0.26, 0.26]) box(ch, '#6a6a72', 0.04, 0.45, 0.04, sx, 0, sz); ch.position.set(x, 0, z); ch.rotation.y = r; g.add(ch); blob(g, x, z, 0.45); }
  bucket(g, -0.4, 2.4); ropeCoil(g, 5.6, 1.4); blob(g, 5.6, 1.4, 0.4); sack(g, 6.4, 0.6, 0.8); bottles(g, 2.6, 2.2, 2);
  const bulbs = []; for (let i = 0; i < 14; i++) { const u = i / 13, x = -7.5 + 15 * u, y = 2.8 - Math.sin(u * Math.PI) * 0.6; const b = ico(g, '#fff0c0', 0.06, x, y, -5.0, { material: mat('#fff0c0', { basic: true }) }); const s = glowSprite('#ffc870', 0.8, 0.7); s.position.set(x, y, -5.0); g.add(s); bulbs.push(s); }
  const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 15, 4), mat('#2a2a32')); wire.rotation.z = Math.PI / 2; wire.position.set(0, 2.5, -5.0); g.add(wire);
  B.ups.push(t => bulbs.forEach((s, i) => s.material.opacity = 0.55 + 0.2 * Math.sin(t * 2 + i)));
  // original billboard on a frame, steam vent puffs, foreground pipes (darker, near camera)
  const bb = new THREE.Group(); for (const x of [-1.6, 1.6]) box(bb, '#4a4a52', 0.12, 3.2, 0.12, x, 0, 0); box(bb, '#4a4a52', 3.6, 0.1, 0.4, 0, 3.0, 0.15);
  const bc = document.createElement('canvas'); bc.width = 512; bc.height = 256; const bk = bc.getContext('2d'); bk.fillStyle = '#f2c14e'; bk.fillRect(0, 0, 512, 256); bk.fillStyle = '#d8463a'; bk.fillRect(0, 196, 512, 60); bk.fillStyle = '#2a2a40'; bk.font = '86px Lilita'; bk.textAlign = 'center'; bk.fillText("sal's slices", 256, 120); bk.fillStyle = '#fff'; bk.font = '40px Lilita'; bk.fillText('open late', 256, 240);
  const bt = new THREE.CanvasTexture(bc); bt.colorSpace = THREE.SRGBColorSpace; const bm = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.7), new THREE.MeshLambertMaterial({ map: bt, emissive: '#ffffff', emissiveMap: bt, emissiveIntensity: 0.25 })); bm.position.set(0, 3.0 + 0.95, 0.06); bb.add(bm); box(bb, '#3a3a42', 3.5, 0.08, 0.08, 0, 4.85, 0.1);
  bb.position.set(6.4, 1.0, -6.2); bb.rotation.y = -0.25; g.add(bb);
  for (const [x, z] of [[4.6, -3.6], [5.9, -3.6]]) { const st = smokeColumn(S, x, 1.0, z, { n: 6, size: 0.22, rise: 0.5, opacity: 0.22, color: '#ffffff', wind: 0.12, seed: x * 10 | 0 }); B.ups.push(t => st.update(t)); }
  for (const [x, z] of [[-7.0, 4.2], [-6.2, 4.6]]) { cyl(g, '#3a3640', 0.18, 0.18, 1.3, x, 0, z, 10); const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.18, 10), mat('#2a2830')); cap.position.set(x, 1.35, z); g.add(cap); }
  // foreground framing props near camera: a bent vent pipe (right), a vent stack (left), pigeons on the parapet + a crate
  { const vp = new THREE.Group(); cyl(vp, '#5a5660', 0.12, 0.12, 0.75, 0, 0, 0, 12); cyl(vp, '#4a4650', 0.15, 0.15, 0.06, 0, 0.3, 0, 12); const mc = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#3a3640')); mc.position.set(0, 0.82, 0); vp.add(mc); cyl(vp, '#2a2830', 0.1, 0.1, 0.08, 0, 0.75, 0, 12);
    cyl(vp, '#5a5660', 0.08, 0.08, 0.5, 0.45, 0, 0.15, 10); const mc2 = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#3a3640')); mc2.position.set(0.45, 0.54, 0.15); vp.add(mc2);
    vp.position.set(4.3, 0, 1.4); g.add(vp); blob(g, 4.4, 1.45, 0.45, 0.35); }
  {
    cyl(g, '#4a4650', 0.22, 0.22, 1.1, -2.3, 0, 0.9, 12); const hood = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.26, 12), mat('#3a3640')); hood.position.set(-2.3, 1.3, 0.9); g.add(hood); blob(g, -2.3, 0.9, 0.35); }
  pigeon(S, B, -1.7, 1.06, -5.15, 0.4, 0.2); pigeon(S, B, 2.0, 1.06, -5.15, -2.6, 0.7); pigeon(S, B, 3.2, 0.5, 0.8, -0.6, 0.45);
  // layered skyline: 3 depth rows (near detailed, mid, far silhouettes) for parallax
  const walls = ['#c89a8a', '#d8aa90', '#b8949a', '#caa088', '#a88a9a'];
  for (let i = 0; i < 7; i++) tower(S, -30 + i * 9 + hash(i, 1) * 3, -28 - hash(i, 2) * 4, 4 + hash(i, 3) * 3, 5 + hash(i, 4) * 7, 4, { wall: walls[i % 5], lit: '#ffd08a', seed: i + 1 });
  for (let i = 0; i < 12; i++) tower(S, -70 + i * 12.5 + hash(i, 5) * 3, -58 - hash(i, 6) * 8, 6 + hash(i, 7) * 4, 10 + hash(i, 8) * 18, 6, { wall: ['#a88aa8', '#b89aa8', '#9a8aa8'][i % 3], lit: '#ffc890', seed: i + 40, emissive: 0.45 });
  for (let i = 0; i < 6; i++) { const wx = -50 + i * 20 + hash(i, 12) * 6, wz = -58 - hash(i, 6) * 8, wh = 10 + hash(i, 8) * 18; const tw = new THREE.Group(); cyl(tw, '#6a4a3a', 1.2, 1.2, 2, 0, 1.8, 0, 10); cone(tw, '#5a3a2a', 1.3, 0.9, 0, 3.8, 0, 10); for (let k = 0; k < 4; k++) box(tw, '#3a2a2a', 0.15, 1.8, 0.15, Math.cos(k * 1.57) * 0.9, 0, Math.sin(k * 1.57) * 0.9); tw.position.set(wx, wh, wz + 2); S.add(tw); }
  for (const [z, op] of [[-40, 0.18], [-80, 0.28]]) { const hz = new THREE.Mesh(new THREE.PlaneGeometry(400, 60), new THREE.MeshBasicMaterial({ color: '#f2b8a0', transparent: true, opacity: op, depthWrite: false, fog: false })); hz.position.set(0, 12, z); S.add(hz); }   // atmospheric haze between depth rows
  for (let i = 0; i < 18; i++) { const h = 14 + hash(i, 9) * 26, w = 6 + hash(i, 10) * 6; const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 6), new THREE.MeshBasicMaterial({ color: ['#a87a9a', '#9a7aa8', '#b88aa0'][i % 3], fog: true })); m.position.set(-120 + i * 14, h / 2, -110); S.add(m); if (hash(i, 11) > 0.7) { const sp = new THREE.Mesh(new THREE.ConeGeometry(1.2, 10, 4), new THREE.MeshBasicMaterial({ color: '#a87a9a' })); sp.position.set(-120 + i * 14, h + 5, -110); S.add(sp); } }
  const sun = sunRays(S, -22, 17, -150, { r: 9, color: '#ffc080' }); B.ups.push(t => sun.update(t));
  for (let i = 0; i < 7; i++) cloud(S, -100 + i * 32, 34 + hash(i, 3) * 10, -130, 1.8 + hash(i, 5), '#ffd8c8');
  const gl = gulls(S, { n: 6, center: [0, 14, -30], r: 20 }); B.ups.push(t => gl.update(t));
  for (let i = 0; i < 3; i++) { const sm = smokeColumn(S, -20 + i * 18, 20 + i * 4, -50, { n: 6, size: 1.6, rise: 0.8, opacity: 0.25, color: '#c8a8b8', wind: 0.6, seed: i }); B.ups.push(t => sm.update(t)); }
  const dust = motes(S, { n: 160, box: [16, 5, 8], center: [0, 2, -1], color: '#ffe0b0', size: 0.06, seed: 17, opacity: 0.7 }); B.ups.push(t => dust.userData.update(t));
  return { scene: S, update: t => B.ups.forEach(f => f(t)), refs: {} };
}

function poster(g, x, y, z, w, h, draw, ry = 0) { const c = document.createElement('canvas'); c.width = 256; c.height = Math.round(256 * h / w); const k = c.getContext('2d'); draw(k, c.width, c.height); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t })); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; }

// low-poly pigeon (ours): grey body, iridescent neck, head bob
function pigeon(S, B, x, y, z, ry = 0, seed = 0) {
  const p = new THREE.Group(); const body = ico(p, '#8a8c98', 0.1, 0, 0.1, 0); body.scale.set(1.5, 0.95, 1.0);
  const wing = ico(p, '#6e707c', 0.08, -0.02, 0.13, 0); wing.scale.set(1.6, 0.6, 1.15);
  const tail = box(p, '#4a4c58', 0.12, 0.025, 0.07, -0.17, 0.09, 0, 0, { cast: false }); tail.rotation.z = 0.25;
  const neck = ico(p, '#5a7a6a', 0.06, 0.1, 0.17, 0); neck.scale.set(1, 1.2, 1);
  const hd = new THREE.Group(); ico(hd, '#9a9ca8', 0.05, 0, 0, 0); cone(hd, '#e8b84a', 0.014, 0.05, 0.05, -0.005, 0, 4).rotation.z = -Math.PI / 2; ico(hd, '#1a1a1e', 0.012, 0.02, 0.015, 0.04); ico(hd, '#1a1a1e', 0.012, 0.02, 0.015, -0.04); hd.position.set(0.14, 0.24, 0); p.add(hd);
  for (const sz of [-0.03, 0.03]) box(p, '#d87a7a', 0.012, 0.05, 0.012, 0.01, 0, sz, 0, { cast: false });
  p.position.set(x, y, z); p.rotation.y = ry; S.add(p); blob(S, x, z, 0.14, 0.1, y + 0.006);
  B.ups.push(t => { const k = (t * 1.7 + seed) % 1, bob = k < 0.25 ? Math.sin(k / 0.25 * Math.PI) : 0; hd.position.x = 0.14 + bob * 0.04; hd.rotation.z = -bob * 0.25; p.rotation.y = ry + Math.sin(t * 0.3 + seed) * 0.25; });
}

export function nedRoom() {
  const B = base({ sky: ['#2a2040', '#3a2a50'], fog: '#3a2a3a', near: 14, far: 40, hemi: ['#ffe0c0', '#6a4a3a', 0.85], key: ['#ffd8a8', 0.9, [3, 6, 5]], shadowBox: 6 });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  const wallC = '#d8b890', wallC2 = '#c8a47a';
  ground(g, '#a87a52', 12, 10, 0); for (let i = 0; i < 12; i++) box(g, i % 2 ? '#9a6e48' : '#a67a50', 1, 0.005, 10, -5.5 + i, 0, 0, 0, { cast: false });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(12, 4), mat(wallC)); back.position.set(0, 2, -3); back.receiveShadow = true; g.add(back);
  const left = new THREE.Mesh(new THREE.PlaneGeometry(10, 4), mat(wallC2)); left.position.set(-4.5, 2, 2); left.rotation.y = Math.PI / 2; left.receiveShadow = true; g.add(left);
  box(g, '#f2e6d0', 12, 0.12, 0.08, 0, 0, -2.96, 0, { cast: false }); const ceil = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), mat('#e8d0a8')); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 4.0, 2); g.add(ceil);
  // window with night city
  poster(g, 1.6, 2.3, -2.98, 1.6, 1.3, (k, w, h) => { const gr = k.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a3a7a'); gr.addColorStop(1, '#8a5a8a'); k.fillStyle = gr; k.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { const bh = 60 + hash(i, 2) * 100; k.fillStyle = '#2a2448'; k.fillRect(i * 30, h - bh, 26, bh); for (let j = 0; j < bh / 14; j++) if (hash(i * 7 + j, 3) > 0.5) { k.fillStyle = '#ffcf7a'; k.fillRect(i * 30 + 6, h - bh + 6 + j * 14, 5, 6); } } k.fillStyle = '#f4f2ff'; k.beginPath(); k.arc(60, 40, 14, 0, 7); k.fill(); });
  box(g, '#f2efe6', 1.8, 0.08, 0.12, 1.6, 1.62, -2.92); box(g, '#f2efe6', 1.8, 0.08, 0.06, 1.6, 2.94, -2.95); box(g, '#f2efe6', 0.06, 1.3, 0.06, 1.6, 1.65, -2.95); box(g, '#f2efe6', 1.6, 0.05, 0.06, 1.6, 2.28, -2.95);
  const cur = ['#3f7fb8', '#3f7fb8']; for (const x of [0.65, 2.55]) { const cm = box(g, cur[0], 0.35, 1.6, 0.06, x, 1.5, -2.9); }
  // desk + 2 monitors + keyboard + mugs + lamp
  box(g, '#7a5a3e', 3.1, 0.08, 0.9, -2.15, 0.78, -2.3); for (const sx of [-3.62, -0.66]) box(g, '#5a3e28', 0.08, 0.78, 0.8, sx, 0, -2.3); blob(g, -2.15, -2.3, 1.8, 0.8);
  for (const [x, ry] of [[-2.85, 0.2], [-1.95, 0], [-1.05, -0.25]]) { const mon = new THREE.Group(); box(mon, '#1e1e26', 0.85, 0.52, 0.05, 0, 0.22, 0); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.45), new THREE.MeshBasicMaterial({ color: x < -2.5 ? '#5ab0e8' : x < -1.5 ? '#7ae0a0' : '#e8a0d0' })); scr.position.set(0, 0.48, 0.03); mon.add(scr); box(mon, '#2a2a32', 0.06, 0.22, 0.06, 0, 0, -0.04); mon.position.set(x, 0.86, -2.55); mon.rotation.y = ry; g.add(mon); }
  // the 'Spidey Tracker' app (our own UI) on a big third monitor, shown on demand
  const ac = document.createElement('canvas'); ac.width = 512; ac.height = 300; const ak = ac.getContext('2d'); ak.fillStyle = '#1a2440'; ak.fillRect(0, 0, 512, 300); ak.strokeStyle = '#2f4a7a'; ak.lineWidth = 2; for (let i = 0; i < 512; i += 32) { ak.beginPath(); ak.moveTo(i, 40); ak.lineTo(i + 40, 300); ak.stroke(); } for (let j = 60; j < 300; j += 34) { ak.beginPath(); ak.moveTo(0, j); ak.lineTo(512, j + 10); ak.stroke(); }
  ak.fillStyle = '#d22a36'; ak.fillRect(0, 0, 512, 40); ak.fillStyle = '#fff'; ak.font = '28px Lilita'; ak.fillText('spidey tracker', 14, 30); ak.fillStyle = '#ff4a4a'; ak.beginPath(); ak.arc(330, 170, 14, 0, 7); ak.fill(); ak.strokeStyle = '#ff4a4a'; ak.lineWidth = 3; ak.beginPath(); ak.arc(330, 170, 30, 0, 7); ak.stroke(); ak.fillStyle = '#9ad0ff'; ak.font = '18px Lilita'; ak.fillText('1 sighting nearby', 280, 230);
  const appT = new THREE.CanvasTexture(ac); appT.colorSpace = THREE.SRGBColorSpace; const app = new THREE.Group(); box(app, '#1e1e26', 1.3, 0.8, 0.05, 0, 0, 0); const as = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 0.72), new THREE.MeshBasicMaterial({ map: appT, fog: false })); as.position.set(0, 0.4, 0.03); app.add(as); app.position.set(-2.2, 1.35, -2.75); app.visible = false; g.add(app);
  // brick-built rocket (generic, ours) on the dresser
  box(g, '#7a5a3e', 1.0, 0.9, 0.5, 0.2, 0, -2.7); blob(g, 0.2, -2.7, 0.7, 0.4); const bc = ['#d8463a', '#f2efe6', '#3f7fb8', '#f2c14e'];
  for (let i = 0; i < 7; i++) { const w = 0.34 - Math.max(0, i - 4) * 0.08; box(g, bc[i % 4], w, 0.09, w, 0.2, 0.9 + i * 0.09, -2.7, 0, { cast: false }); for (const sx of [-0.06, 0.06]) cyl(g, bc[i % 4], 0.025, 0.025, 0.02, 0.2 + sx, 0.99 + i * 0.09, -2.7 + 0.06, 8); }
  for (const sx of [-0.22, 0.22]) box(g, '#f2c14e', 0.12, 0.25, 0.06, 0.2 + sx, 0.9, -2.7, 0, { cast: false });
  // secondary detail: framed photos (frame + mat + picture), pennant, cables, sticky notes, desk clutter, bean bag, sneakers rack, comics, guitar, plants
  const frame = (x, y, z, w, h, pic, ry = 0) => { const fg = new THREE.Group(); box(fg, '#5a3a22', w, h, 0.04, 0, 0, 0, 0, { cast: false }); box(fg, '#f2e8d8', w * 0.84, h * 0.84, 0.045, 0, h * 0.08, 0, 0, { cast: false }); box(fg, pic, w * 0.66, h * 0.66, 0.05, 0, h * 0.17, 0, 0, { cast: false }); fg.position.set(x, y - h / 2, z); fg.rotation.y = ry; g.add(fg); };
  frame(-0.6, 3.35, -2.96, 0.36, 0.3, '#6aa8d8'); frame(-0.15, 3.4, -2.96, 0.3, 0.38, '#e8a84a'); frame(2.9, 2.9, -2.96, 0.42, 0.34, '#8ac87a'); frame(-4.47, 3.2, 1.7, 0.4, 0.32, '#d87a6a', Math.PI / 2);
  poster(g, -4.46, 2.85, -0.9, 1.1, 0.4, (k, w, h) => { k.fillStyle = '#3f7fb8'; k.beginPath(); k.moveTo(0, 0); k.lineTo(w, h / 2); k.lineTo(0, h); k.closePath(); k.fill(); k.fillStyle = '#fff'; k.font = '40px Lilita'; k.fillText('midtown', 18, h / 2 + 14); }, Math.PI / 2); g.children.at(-1).material.transparent = true; g.children.at(-1).material.alphaTest = 0.5;
  for (let i = 0; i < 3; i++) { const cb = box(g, '#1e1e26', 0.02, 0.02, 0.9, -2.9 + i * 0.6, 0.82, -2.6, 0.2 * i, { cast: false }); }
  for (const [x, c2] of [[-3.05, '#f2c14e'], [-2.0, '#f2a0a0'], [-1.42, '#9ad0e8']]) box(g, c2, 0.1, 0.1, 0.01, x, 1.25, -2.5, 0, { cast: false });
  for (let i = 0; i < 3; i++) { cyl(g, ['#d8463a', '#3f7fb8', '#6aa84a'][i], 0.035, 0.035, 0.12, -1.55 + i * 0.09, 0.86, -2.0 + (i % 2) * 0.06, 10); }
  cyl(g, '#5a5a62', 0.06, 0.06, 0.12, -2.65, 0.86, -1.95, 8); for (let i = 0; i < 4; i++) { const pc = cyl(g, ['#f2c14e', '#d8463a', '#3f7fb8', '#2a2a32'][i], 0.008, 0.008, 0.22, -2.68 + i * 0.02, 0.92, -1.95, 5); pc.rotation.z = (i - 1.5) * 0.12; }
  const hs2 = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.018, 5, 12, Math.PI), mat('#2a2a32')); hs2.position.set(-1.25, 1.05, -2.45); g.add(hs2); box(g, '#2a2a32', 0.02, 0.18, 0.02, -1.25, 0.86, -2.45, 0, { cast: false });
  const bean = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 14), new THREE.MeshLambertMaterial({ color: '#8a4aa8' })); bean.position.set(-2.7, 0.36, 1.4); bean.scale.set(1.15, 0.66, 1.0); bean.castShadow = bean.receiveShadow = true; g.add(bean); const dimple = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 10), new THREE.MeshLambertMaterial({ color: '#7a3e98' })); dimple.position.set(-2.75, 0.62, 1.35); dimple.scale.set(1, 0.3, 1); g.add(dimple); blob(g, -2.7, 1.4, 0.7);
  for (let i = 0; i < 5; i++) box(g, ['#d8463a', '#f2c14e', '#3f7fb8', '#f2efe6', '#6aa84a'][i], 0.28, 0.04, 0.38, 4.15, 0.9 + i * 0.04, 1.95, (i - 2) * 0.08, { cast: false });
  box(g, '#7a5a3e', 0.6, 0.9, 0.5, 4.15, 0, 1.95); blob(g, 4.15, 1.95, 0.45, 0.35);
  const gt = new THREE.Group(); const gb = ico(gt, '#c8783a', 0.26, 0, 0.3, 0); gb.scale.set(1, 1.25, 0.35); box(gt, '#5a3a22', 0.06, 0.8, 0.04, 0, 0.7, 0); box(gt, '#2a2a32', 0.12, 0.12, 0.05, 0, 1.12, 0); gt.position.set(-4.2, 0, -2.4); gt.rotation.z = 0.18; g.add(gt); blob(g, -4.2, -2.4, 0.35);
  cyl(g, '#c8643a', 0.08, 0.06, 0.12, 0.6, 2.75, -2.82, 8); for (let i = 0; i < 5; i++) { const lf = cone(g, '#4f9a4a', 0.04, 0.3, 0.6 + Math.cos(i * 1.3) * 0.05, 2.85, -2.82 + Math.sin(i * 1.3) * 0.05, 4); lf.rotation.z = Math.cos(i * 1.7) * 0.6; }
  const ml = new THREE.PointLight('#8ac8ff', 1.2, 3, 2); ml.position.set(-2.2, 1.4, -2.0); S.add(ml);
  box(g, '#2a2a32', 0.8, 0.03, 0.25, -2.2, 0.86, -2.05); cyl(g, '#e2a63a', 0.06, 0.06, 0.12, -1.3, 0.86, -2.0, 10); cyl(g, '#f2efe6', 0.06, 0.06, 0.12, -3.0, 0.86, -2.0, 10);
  const lampG = new THREE.Group(); cyl(lampG, '#2a2a32', 0.1, 0.12, 0.05, 0, 0, 0, 10); cyl(lampG, '#2a2a32', 0.02, 0.02, 0.45, 0, 0.05, 0, 6); const sh = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.2, 10, 1, true), mat('#e2a63a', { side: THREE.DoubleSide, emissive: '#ffb050', ei: 0.4 })); sh.position.set(0, 0.55, 0); lampG.add(sh); lampG.position.set(-3.15, 0.86, -2.5); g.add(lampG);
  const lamp = new THREE.PointLight('#ffb86a', 5, 7, 1.5); lamp.position.set(-3.1, 1.35, -2.3); lamp.castShadow = false; S.add(lamp); const ls = glowSprite('#ffb86a', 1.6, 0.8); ls.position.set(-3.15, 1.38, -2.5); S.add(ls);
  // gaming chair ("guy in the chair") with headset
  const chair = new THREE.Group(); cyl(chair, '#2a2a32', 0.35, 0.35, 0.05, 0, 0.05, 0, 5); cyl(chair, '#2a2a32', 0.04, 0.04, 0.4, 0, 0.05, 0, 6); box(chair, '#3f7fb8', 0.6, 0.12, 0.6, 0, 0.45, 0); box(chair, '#3f7fb8', 0.6, 0.9, 0.12, 0, 0.55, -0.28); box(chair, '#e2a63a', 0.62, 0.08, 0.13, 0, 1.2, -0.28); for (const sx of [-0.33, 0.33]) box(chair, '#2a2a32', 0.06, 0.06, 0.4, sx, 0.75, -0.05);
  const hs = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 5, 12, Math.PI), mat('#2a2a32')); hs.position.set(0, 1.42, -0.28); chair.add(hs); chair.position.set(-1.6, 0, -1.3); chair.rotation.y = 0.7; g.add(chair); blob(g, -1.6, -1.3, 0.6);
  // bed with blanket + pillows
  { const bx = 2.95, bz = 0.55; box(g, '#6a4a32', 1.6, 0.4, 2.4, bx, 0, bz); box(g, '#f2efe6', 1.5, 0.15, 2.3, bx, 0.4, bz); box(g, '#3f7fb8', 1.62, 0.14, 1.55, bx, 0.52, bz + 0.38); box(g, '#2f6aa0', 1.64, 0.06, 0.22, bx, 0.62, bz - 0.36); box(g, '#f2c14e', 0.06, 0.02, 1.5, bx - 0.4, 0.665, bz + 0.38, 0, { cast: false }); box(g, '#f2c14e', 0.06, 0.02, 1.5, bx + 0.4, 0.665, bz + 0.38, 0, { cast: false });
    const pw = (x, z, c, r) => { const pl = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 8), new THREE.MeshLambertMaterial({ color: c })); pl.scale.set(1, 0.36, 0.62); pl.position.set(x, 0.62, z); pl.rotation.y = r; pl.castShadow = true; g.add(pl); }; pw(bx - 0.36, bz - 0.85, '#f2efe6', 0.1); pw(bx + 0.34, bz - 0.8, '#e2a63a', -0.15);
    box(g, '#5a3e28', 1.6, 1.0, 0.1, bx, 0, bz - 1.2); box(g, '#7a5a3e', 1.7, 0.08, 0.16, bx, 1.0, bz - 1.2); blob(g, bx, bz, 1.2, 1.6);
    const plush = new THREE.Group(); ico(plush, '#a87a4a', 0.14, 0, 0.14, 0); ico(plush, '#a87a4a', 0.1, 0, 0.33, 0); for (const d of [-1, 1]) ico(plush, '#8a5a32', 0.04, d * 0.07, 0.42, 0); plush.position.set(bx + 0.45, 0.6, bz - 0.3); plush.rotation.y = -0.5; g.add(plush); }
  // mini fridge (stickers + magnets) with snacks on top, PC tower under the desk, floor lamp, low cube shelf with brick builds, snack wrappers + cans on the floor
  { const fr = new THREE.Group(); box(fr, '#e8e4dc', 0.6, 0.8, 0.55, 0, 0, 0); box(fr, '#d8d4cc', 0.58, 0.02, 0.02, 0, 0.55, 0.28, 0, { cast: false }); box(fr, '#9a9aa2', 0.03, 0.22, 0.04, 0.22, 0.25, 0.29); for (const [x, y, c] of [[-0.15, 0.62, '#d8463a'], [0.05, 0.68, '#3f7fb8'], [-0.05, 0.3, '#f2c14e'], [0.12, 0.42, '#6aa84a']]) box(fr, c, 0.08, 0.08, 0.01, x, y, 0.283, 0, { cast: false }); fr.position.set(1.15, 0, -2.62); g.add(fr); blob(g, 1.15, -2.62, 0.45, 0.4);
    box(g, '#d8463a', 0.22, 0.28, 0.08, 1.0, 0.8, -2.6, 0.2); cyl(g, '#3f7fb8', 0.035, 0.035, 0.12, 1.3, 0.8, -2.55, 10); cyl(g, '#6aa84a', 0.035, 0.035, 0.12, 1.38, 0.8, -2.66, 10); }
  { const pc = new THREE.Group(); box(pc, '#1e1e26', 0.24, 0.52, 0.5, 0, 0, 0); box(pc, '#7ad8ff', 0.01, 0.4, 0.02, 0.125, 0.06, 0.18, 0, { emissive: '#7ad8ff', ei: 1, cast: false }); pc.position.set(-0.95, 0, -2.35); g.add(pc); }
  { const fl = new THREE.Group(); cyl(fl, '#2a2a32', 0.16, 0.18, 0.04, 0, 0, 0, 12); cyl(fl, '#2a2a32', 0.02, 0.02, 1.55, 0, 0.04, 0, 6); const shd = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.24, 0.3, 14, 1, true), mat('#f2e2c0', { side: THREE.DoubleSide, emissive: '#ffd090', ei: 0.6 })); shd.position.set(0, 1.62, 0); fl.add(shd); fl.position.set(-4.05, 0, 2.6); g.add(fl); blob(g, -4.05, 2.6, 0.3);
    const fll = new THREE.PointLight('#ffc070', 2.2, 4, 1.6); fll.position.set(-4.05, 1.6, 2.6); S.add(fll); const fls = glowSprite('#ffc070', 1.2, 0.7); fls.position.set(-4.05, 1.62, 2.6); S.add(fls); }
  { const cs = new THREE.Group(); box(cs, '#f2efe6', 0.4, 0.9, 1.4, 0, 0, 0); for (const z of [-0.45, 0, 0.45]) for (const y of [0.12, 0.5]) box(cs, ['#3f7fb8', '#d8463a', '#f2c14e'][(z * 2.2 + 1 | 0) % 3], 0.02, 0.3, 0.36, 0.2, y, z, 0, { cast: false });
    const bb = (x, y, z, w, h, c) => { box(cs, c, w, h, w, x, y, z, 0, { cast: false }); for (const sx of [-w / 4, w / 4]) for (const sz of [-w / 4, w / 4]) cyl(cs, c, 0.022, 0.022, 0.025, x + sx, y + h, z + sz, 8); };
    bb(0, 0.9, -0.45, 0.2, 0.12, '#d8463a'); bb(0, 1.02, -0.45, 0.16, 0.12, '#f2efe6'); bb(0, 1.14, -0.45, 0.12, 0.1, '#3f7fb8');
    bb(0, 0.9, 0.05, 0.3, 0.1, '#6aa84a'); bb(0.02, 1.0, 0.0, 0.14, 0.18, '#f2c14e'); bb(0, 0.9, 0.45, 0.22, 0.2, '#9a5ab8'); bb(0, 1.1, 0.45, 0.14, 0.08, '#f2efe6');
    cs.position.set(-4.25, 0, -0.35); g.add(cs); blob(g, -4.15, -0.35, 0.35, 0.8); }
  for (const [x, z, c, r] of [[-0.9, 0.9, '#d8463a', 0.5], [0.3, -0.5, '#f2c14e', -0.3], [1.3, 0.2, '#3f7fb8', 1.1], [-1.9, -0.6, '#6aa84a', 0.2], [2.0, 1.7, '#9a5ab8', -0.7]]) { const w = box(g, c, 0.16, 0.012, 0.1, x, 0, z, r, { cast: false }); }
  for (const [x, z, c] of [[-1.3, -0.9, '#d8463a'], [-1.2, -0.75, '#3f7fb8'], [1.9, 2.2, '#f2efe6']]) { const cn = cyl(g, c, 0.035, 0.035, 0.12, x, 0, z, 10); }
  { const pz = new THREE.Group(); box(pz, '#d8b888', 0.5, 0.05, 0.5, 0, 0, 0); box(pz, '#c8a070', 0.5, 0.36, 0.02, 0, 0.05, -0.25); pz.position.set(-0.4, 0, 2.3); pz.rotation.y = 0.35; g.add(pz); }
  // shelves with brick sets, figures, books
  for (const y of [1.5, 2.1, 2.7]) box(g, '#7a5a3e', 1.6, 0.05, 0.3, -1.0, y, -2.85, 0, { cast: false });
  const toy = ['#d8463a', '#f2c14e', '#3f7fb8', '#6aa84a', '#f2efe6', '#9a5ab8'];
  for (let i = 0; i < 18; i++) { const sy = [1.55, 2.15, 2.75][i % 3], x = -1.7 + Math.floor(i / 3) * 0.26, h = 0.1 + hash(i, 4) * 0.25; box(g, toy[i % 6], 0.18, h, 0.18, x, sy, -2.82, 0, { cast: false }); for (const sx of [-0.045, 0.045]) for (const sz of [-0.045, 0.045]) cyl(g, toy[i % 6], 0.022, 0.022, 0.025, x + sx, sy + h, -2.82 + sz, 8); }
  ico(g, '#f2c14e', 0.12, -0.35, 2.85, -2.82); ico(g, '#d8463a', 0.1, -0.5, 2.25, -2.82);
  // posters: a planet, a robot, a space shuttle (generic, ours)
  poster(g, -2.4, 2.4, -2.97, 0.8, 1.0, (k, w, h) => { k.fillStyle = '#1e2a5a'; k.fillRect(0, 0, w, h); k.fillStyle = '#f2c14e'; k.beginPath(); k.arc(w / 2, h / 2, 70, 0, 7); k.fill(); k.strokeStyle = '#e2a63a'; k.lineWidth = 10; k.beginPath(); k.ellipse(w / 2, h / 2, 120, 26, -0.3, 0, 7); k.stroke(); k.fillStyle = '#fff'; k.font = '34px Lilita'; k.textAlign = 'center'; k.fillText('saturn', w / 2, h - 30); });
  poster(g, -4.47, 2.3, 0.2, 0.9, 1.2, (k, w, h) => { k.fillStyle = '#d8463a'; k.fillRect(0, 0, w, h); k.fillStyle = '#f2efe6'; k.fillRect(w / 2 - 50, 60, 100, 90); k.fillRect(w / 2 - 70, 160, 140, 120); k.fillStyle = '#1e1e26'; k.beginPath(); k.arc(w / 2 - 22, 100, 12, 0, 7); k.arc(w / 2 + 22, 100, 12, 0, 7); k.fill(); k.font = '36px Lilita'; k.textAlign = 'center'; k.fillStyle = '#fff'; k.fillText('robot club', w / 2, h - 26); }, Math.PI / 2);
  poster(g, 0.35, 2.55, -2.97, 0.6, 0.8, (k, w, h) => { k.fillStyle = '#2a2a40'; k.fillRect(0, 0, w, h); k.fillStyle = '#f2efe6'; k.beginPath(); k.moveTo(w / 2, 30); k.lineTo(w / 2 + 36, 230); k.lineTo(w / 2 - 36, 230); k.closePath(); k.fill(); k.fillStyle = '#e2a63a'; k.beginPath(); k.moveTo(w / 2 - 20, 230); k.lineTo(w / 2, 300); k.lineTo(w / 2 + 20, 230); k.fill(); });
  // corkboard with notes, string lights, rug, laundry basket, backpack, sneakers, plant, bin, clock, books, controller, snacks
  poster(g, -4.47, 2.2, -1.6, 1.3, 0.9, (k, w, h) => { k.fillStyle = '#b8864a'; k.fillRect(0, 0, w, h); for (let i = 0; i < 7; i++) { k.fillStyle = ['#f2efe6', '#f2c14e', '#9ad0e8', '#f2a0a0'][i % 4]; k.save(); k.translate(30 + (i % 4) * 58, 30 + Math.floor(i / 4) * 80); k.rotate((hash(i, 2) - 0.5) * 0.3); k.fillRect(0, 0, 48, 48); k.restore(); } k.strokeStyle = '#d8463a'; k.lineWidth = 3; k.beginPath(); k.moveTo(54, 54); k.lineTo(170, 140); k.lineTo(220, 50); k.stroke(); }, Math.PI / 2);
  const sl = []; for (let i = 0; i < 16; i++) { const u = i / 15, x = -4 + 8 * u, y = 3.6 - Math.sin(u * Math.PI) * 0.25; const s = glowSprite(['#ffd070', '#ff9a9a', '#9ad0ff'][i % 3], 0.45, 0.8); s.position.set(x, y, -2.9); S.add(s); sl.push(s); } B.ups.push(t => sl.forEach((s, i) => s.material.opacity = 0.6 + 0.25 * Math.sin(t * 2.4 + i)));
  rug(g, 0.6, 0.6, 2.6, 1.8, 0.05);
  const bk = new THREE.Group(); cyl(bk, '#c8a878', 0.32, 0.26, 0.5, 0, 0, 0, 10); for (let i = 0; i < 3; i++) ico(bk, ['#3f7fb8', '#f2efe6', '#d8463a'][i], 0.15, (i - 1) * 0.12, 0.5, 0); bk.position.set(4.0, 0, 2.4); g.add(bk); blob(g, 4.0, 2.4, 0.45);
  const bp = box(g, '#d8463a', 0.45, 0.55, 0.25, -3.8, 0, 1.0, 0.3); box(g, '#a8323a', 0.3, 0.2, 0.06, -3.8, 0.12, 1.14, 0.3); blob(g, -3.8, 1.0, 0.4);
  for (const x of [1.9, 2.15]) { box(g, '#f2efe6', 0.18, 0.08, 0.36, x, 0, 2.6); box(g, '#3f7fb8', 0.18, 0.1, 0.26, x, 0.08, 2.64); }
  cyl(g, '#c8643a', 0.16, 0.12, 0.3, 4.1, 0, -2.6, 8); for (let i = 0; i < 6; i++) { const lf = cone(g, '#4f9a4a', 0.08, 0.6, 4.1 + Math.cos(i) * 0.1, 0.3, -2.6 + Math.sin(i) * 0.1, 4); lf.rotation.z = Math.cos(i * 1.7) * 0.4; } blob(g, 4.1, -2.6, 0.3);
  cyl(g, '#5a5a62', 0.15, 0.12, 0.3, -0.7, 0, -2.4, 8); blob(g, -0.7, -2.4, 0.25);
  const clk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 20), mat('#f2efe6')); clk.rotation.x = Math.PI / 2; clk.position.set(-0.2, 3.2, -2.97); g.add(clk);
  for (let i = 0; i < 4; i++) box(g, ['#d8463a', '#3f7fb8', '#f2c14e', '#6aa84a'][i], 0.4, 0.07, 0.3, -0.2 + (i % 2) * 0.04, i * 0.07, 1.7, i * 0.2);
  box(g, '#2a2a32', 0.22, 0.04, 0.14, 0.9, 0.0, 1.3, 0.4); box(g, '#e2a63a', 0.18, 0.22, 0.05, 1.3, 0, 1.9, -0.3); blob(g, 0.4, 1.6, 0.5);
  const dust = motes(S, { n: 140, box: [8, 3.5, 5], center: [0, 1.8, -0.5], color: '#ffe0b0', size: 0.035, seed: 23, opacity: 0.7, rise: 0.05 }); B.ups.push(t => dust.userData.update(t));
  lightShaft(S, 1.6, 3.2, -2.4, { w: 1.4, h: 3.6, color: '#9ab8ff', opacity: 0.1, rz: 0.35 });
  B.ups.push(t => { lamp.intensity = 5 * (0.97 + 0.03 * Math.sin(t * 7)); });
  // sling-ring portal: a ring of orange sparks with a glowing rim (generic magic, our look)
  const portal = new THREE.Group(); const N = 160, pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: '#ffa63a', size: 0.07, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); portal.add(pts);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.03, 6, 48), new THREE.MeshBasicMaterial({ color: '#ffcf6a', fog: false })); portal.add(rim); const pgl = glowSprite('#ff9a2a', 3.2, 0.6); portal.add(pgl);
  const inner = new THREE.Mesh(new THREE.CircleGeometry(0.88, 40), new THREE.MeshBasicMaterial({ color: '#3a5a9a', transparent: true, opacity: 0.55, fog: false })); portal.add(inner);
  const pl = new THREE.PointLight('#ffa63a', 3, 5, 1.5); portal.add(pl); portal.position.set(0.6, 1.4, -1.2); portal.visible = false; S.add(portal);
  B.ups.push(t => { const p = pg.attributes.position; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2 + t * 3 + hash(i, 2) * 0.3, r = 0.9 + (hash(i, 3) - 0.5) * 0.12 + Math.sin(t * 9 + i) * 0.02; p.setXYZ(i, Math.cos(a) * r, Math.sin(a) * r, (hash(i, 4) - 0.5) * 0.1); } p.needsUpdate = true; rim.rotation.z = t; });
  return { scene: S, update: t => B.ups.forEach(f => f(t)), refs: { portal, app } };
}

// ---------------- Peter's small, bare apartment (the lonely end state) ----------------
export function apartment() {
  const B = base({ sky: ['#1a2040', '#2a3050'], fog: '#2a2a3a', near: 12, far: 40, hemi: ['#b8c0e0', '#6a5a4a', 1.05], key: ['#a8bcff', 0.7, [4, 6, 4]], shadowBox: 6 });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  ground(g, '#8a7a6a', 12, 10, 0); for (let i = 0; i < 12; i++) box(g, i % 2 ? '#7e6e5e' : '#867664', 1, 0.005, 10, -5.5 + i, 0, 0, 0, { cast: false });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(12, 4), mat('#9aa0a8')); back.position.set(0, 2, -3); back.receiveShadow = true; g.add(back);
  const left = new THREE.Mesh(new THREE.PlaneGeometry(10, 4), mat('#8a9098')); left.position.set(-4.5, 2, 2); left.rotation.y = Math.PI / 2; left.receiveShadow = true; g.add(left);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), mat('#b8bcc2')); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 4.0, 2); g.add(ceil);
  for (const [x, y, r] of [[2.4, 3.2, 0.3], [-3.0, 0.8, -0.5]]) { const c = box(g, '#7a7e88', 0.5, 0.008, 0.004, x, y, -2.995, 0, { cast: false }); c.rotation.z = r; }   // wall cracks
  // window with the city at night
  poster(g, 1.4, 2.3, -2.98, 1.4, 1.2, (k, w, h) => { const gr = k.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1e2a5a'); gr.addColorStop(1, '#5a4a7a'); k.fillStyle = gr; k.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { const bh = 60 + hash(i, 6) * 120; k.fillStyle = '#1e1a38'; k.fillRect(i * 30, h - bh, 26, bh); for (let j = 0; j < bh / 14; j++) if (hash(i * 7 + j, 7) > 0.55) { k.fillStyle = '#ffcf7a'; k.fillRect(i * 30 + 6, h - bh + 6 + j * 14, 5, 6); } } });
  box(g, '#e8e4dc', 1.6, 0.08, 0.12, 1.4, 1.66, -2.92); box(g, '#e8e4dc', 0.06, 1.2, 0.06, 1.4, 1.7, -2.95);
  // bare bulb (the only warm light)
  box(g, '#2a2a32', 0.015, 0.9, 0.015, -0.6, 3.1, -0.6, 0, { cast: false }); const bulb = ico(g, '#fff0c0', 0.08, -0.6, 3.05, -0.6, { material: mat('#fff0c0', { basic: true }) });
  const bl = new THREE.PointLight('#ffc070', 6, 7, 1.6); bl.position.set(-0.6, 2.95, -0.6); bl.castShadow = false; S.add(bl); const bs = glowSprite('#ffc070', 1.4, 0.8); bs.position.set(-0.6, 3.05, -0.6); S.add(bs);
  B.ups.push(t => { bl.intensity = 6 * (0.95 + 0.05 * Math.sin(t * 9)); });
  // mattress on the floor, boxes, folding table with a sewing machine and red/blue fabric (his homemade suit), chair, laptop, pizza box, mug
  box(g, '#d8d4cc', 1.8, 0.25, 1.1, 3.0, 0, 0.4); box(g, '#5a6a8a', 1.7, 0.06, 0.9, 3.0, 0.25, 0.5); box(g, '#f2efe6', 0.5, 0.12, 0.35, 2.4, 0.27, 0.0); blob(g, 3.0, 0.4, 1.1, 0.7);
  for (const [x, z, s, r] of [[-3.6, -2.2, 1.0, 0.2], [-3.0, -2.4, 0.8, -0.3], [-3.4, -2.3, 0.6, 0.5], [4.0, -2.4, 0.9, 0.1]]) { box(g, '#c8a070', 0.7 * s, 0.55 * s, 0.6 * s, x, (x === -3.4 ? 0.55 : 0), z, r); blob(g, x, z, 0.45 * s); }
  box(g, '#8a8a92', 1.6, 0.05, 0.8, -1.2, 0.78, -2.2); for (const sx of [-1.9, -0.5]) box(g, '#5a5a62', 0.04, 0.78, 0.7, sx, 0, -2.2); blob(g, -1.2, -2.2, 1.0, 0.5);
  { const sm = new THREE.Group(); const W = '#ece6da', D = '#3a3a44';      // sewing machine: base, pillar, arm, head + needle, handwheel, spool, lamp
    box(sm, W, 0.56, 0.06, 0.26, 0, 0, 0); box(sm, W, 0.12, 0.26, 0.2, 0.2, 0.06, 0); box(sm, W, 0.5, 0.1, 0.2, -0.02, 0.32, 0); box(sm, W, 0.1, 0.16, 0.18, -0.24, 0.2, 0);
    box(sm, '#c8323c', 0.5, 0.025, 0.205, -0.02, 0.36, 0, 0, { cast: false }); box(sm, '#9a9aa2', 0.012, 0.08, 0.012, -0.24, 0.12, 0.04); box(sm, D, 0.08, 0.012, 0.1, -0.24, 0.06, 0.03);
    const hw = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 16), mat(D)); hw.rotation.z = Math.PI / 2; hw.position.set(0.28, 0.36, 0); sm.add(hw);
    cyl(sm, '#2f5aa8', 0.025, 0.025, 0.06, 0.05, 0.42, 0, 10); cyl(sm, '#d22a36', 0.025, 0.025, 0.06, -0.08, 0.42, 0, 10); box(sm, '#fff0c0', 0.04, 0.03, 0.04, -0.24, 0.18, 0.08, 0, { emissive: '#ffe0a0', ei: 1, cast: false });
    sm.position.set(-1.5, 0.83, -2.3); sm.rotation.y = 0.15; g.add(sm); }
  { const fc = document.createElement('canvas'); fc.width = 512; fc.height = 256; const k = fc.getContext('2d');       // red web-print fabric half-sewn to blue, a paper sketch of the mask
    k.fillStyle = '#c8202e'; k.fillRect(0, 0, 300, 256); k.fillStyle = '#244a9a'; k.fillRect(300, 0, 212, 256); k.strokeStyle = 'rgba(20,6,10,.7)'; k.lineWidth = 3;
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; k.beginPath(); k.moveTo(150, 128); k.lineTo(150 + Math.cos(a) * 300, 128 + Math.sin(a) * 300); k.stroke(); }
    for (let r = 26; r < 200; r += 30) { k.beginPath(); for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 2, rr = r * (1 - 0.1 * Math.abs(Math.sin(a * 6))); i ? k.lineTo(150 + Math.cos(a) * rr, 128 + Math.sin(a) * rr) : k.moveTo(150 + Math.cos(a) * rr, 128 + Math.sin(a) * rr); } k.stroke(); }
    k.fillStyle = '#c8202e'; k.fillRect(296, 0, 8, 256); k.setLineDash([8, 6]); k.strokeStyle = '#f2efe6'; k.lineWidth = 2; k.beginPath(); k.moveTo(300, 0); k.lineTo(300, 256); k.stroke();
    const ft = new THREE.CanvasTexture(fc); ft.colorSpace = THREE.SRGBColorSpace; const fm = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshLambertMaterial({ map: ft })); fm.rotation.x = -Math.PI / 2; fm.rotation.z = 0.12; fm.position.set(-0.85, 0.834, -2.08); fm.receiveShadow = true; g.add(fm);
    const pc = document.createElement('canvas'); pc.width = 256; pc.height = 200; const pk = pc.getContext('2d'); pk.fillStyle = '#f4f0e4'; pk.fillRect(0, 0, 256, 200); pk.strokeStyle = '#2a2a40'; pk.lineWidth = 4; pk.beginPath(); pk.ellipse(128, 104, 66, 84, 0, 0, 7); pk.stroke();
    for (const d of [-1, 1]) { pk.beginPath(); pk.moveTo(128 + d * 8, 90); pk.quadraticCurveTo(128 + d * 40, 50, 128 + d * 58, 70); pk.quadraticCurveTo(128 + d * 50, 120, 128 + d * 12, 112); pk.closePath(); pk.stroke(); }
    pk.lineWidth = 1.5; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; pk.beginPath(); pk.moveTo(128, 100); pk.lineTo(128 + Math.cos(a) * 66, 104 + Math.sin(a) * 84); pk.stroke(); }
    const pt = new THREE.CanvasTexture(pc); pt.colorSpace = THREE.SRGBColorSpace; const pm = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.24), new THREE.MeshLambertMaterial({ map: pt })); pm.rotation.x = -Math.PI / 2; pm.rotation.z = -0.25; pm.position.set(-1.75, 0.836, -1.98); g.add(pm);
    box(g, '#c8c8d0', 0.16, 0.008, 0.02, -1.3, 0.834, -1.95, 0.6, { cast: false }); cyl(g, '#e8b84a', 0.02, 0.02, 0.012, -1.1, 0.834, -1.9, 10); }
  const ch = new THREE.Group(); box(ch, '#6a6a72', 0.45, 0.05, 0.45, 0, 0.45, 0); box(ch, '#6a6a72', 0.45, 0.5, 0.05, 0, 0.5, -0.2); for (const sx of [-0.2, 0.2]) for (const sz of [-0.2, 0.2]) box(ch, '#4a4a52', 0.03, 0.45, 0.03, sx, 0, sz); ch.position.set(-1.0, 0, -1.4); ch.rotation.y = 0.3; g.add(ch); blob(g, -1.0, -1.4, 0.4);
  box(g, '#e8d8b8', 0.5, 0.05, 0.5, 1.6, 0, 1.6, 0.4); cyl(g, '#f2efe6', 0.05, 0.05, 0.1, 1.9, 0, 1.1, 8); box(g, '#3a3a42', 0.4, 0.5, 0.2, -3.9, 0, 1.2, 0.2); blob(g, -3.9, 1.2, 0.35);
  cyl(g, '#8a8a92', 0.02, 0.02, 0.6, -4.45, 1.9, 0.5, 4); box(g, '#c8323c', 0.05, 0.7, 0.5, -4.4, 1.25, 0.5);   // hoodie on a hook
  for (let i = 0; i < 6; i++) box(g, '#c8ccd2', 0.08, 0.6, 0.08, -2.4 + i * 0.14, 0, -2.85, 0, { cast: false });   // radiator
  box(g, '#3a3a42', 0.35, 0.02, 0.25, 3.4, 0.31, 0.9, 0.5);   // phone/book on the mattress
  const dust = motes(S, { n: 90, box: [6, 3, 4], center: [0, 1.8, -0.5], color: '#ffe0b0', size: 0.03, seed: 31, opacity: 0.6, rise: 0.04 }); B.ups.push(t => dust.userData.update(t));
  lightShaft(S, 1.4, 3.0, -2.5, { w: 1.2, h: 3.4, color: '#9ab8ff', opacity: 0.1, rz: 0.3 });
  return { scene: S, update: t => B.ups.forEach(f => f(t)), refs: {} };
}

// ---------------- school hallway (daytime, bright and busy) ----------------
export function hallway() {
  const B = base({ sky: ['#cfe6f2', '#f2efe6'], fog: '#e8e0d0', near: 14, far: 40, hemi: ['#fff6e8', '#9a8a7a', 1.2], key: ['#fff0d8', 1.1, [6, 8, 6]], shadowBox: 8 });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  const c = document.createElement('canvas'); c.width = c.height = 256; const k = c.getContext('2d'); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { k.fillStyle = (i + j) % 2 ? '#e8e2d4' : '#c8c0ae'; k.fillRect(i * 32, j * 32, 32, 32); }
  const ft = new THREE.CanvasTexture(c); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(4, 6); ft.colorSpace = THREE.SRGBColorSpace; const fl = new THREE.Mesh(new THREE.PlaneGeometry(8, 30), new THREE.MeshLambertMaterial({ map: ft })); fl.rotation.x = -Math.PI / 2; fl.position.z = -8; fl.receiveShadow = true; g.add(fl);
  for (const d of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(30, 3.6), mat('#e8dcc4')); w.position.set(d * 3.5, 1.8, -8); w.rotation.y = -d * Math.PI / 2; w.receiveShadow = true; g.add(w); box(g, '#5a7a9a', 0.05, 0.12, 30, d * 3.47, 0, -8, 0, { cast: false }); }
  const end = new THREE.Mesh(new THREE.PlaneGeometry(7, 3.6), mat('#e8dcc4')); end.position.set(0, 1.8, -22); g.add(end);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(7, 30), mat('#f2efe6')); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.6, -8); g.add(ceil);
  for (let z = 2; z > -20; z -= 3) { box(g, '#fffbe8', 1.2, 0.04, 0.5, 0, 3.55, z, 0, { emissive: '#fff4d0', ei: 0.9, cast: false }); }
  // lockers both sides, alternating colours, with vents and handles
  for (const d of [-1, 1]) for (let i = 0; i < 26; i++) { const z = 2.6 - i * 0.6; if (d > 0 && i > 8 && i < 12) continue; const lc = (i % 6 < 3) ? '#3f7fb8' : '#d8463a'; const lk = box(g, lc, 0.45, 1.9, 0.56, d * 3.2, 0, z, 0); for (let v = 0; v < 3; v++) box(g, shade3(lc), 0.02, 0.03, 0.34, d * 2.97, 1.6 + v * 0.07, z, 0, { cast: false }); box(g, '#c8c8d0', 0.03, 0.12, 0.04, d * 2.96, 0.95, z - 0.18, 0, { cast: false }); }
  // trophy case, bulletin board, banners, door, clock, fountain, bench, bin, posters, backpacks
  box(g, '#7a5a3e', 0.4, 1.6, 1.6, 3.25, 0, -3.6); box(g, '#cfe6f2', 0.05, 1.2, 1.4, 3.04, 0.3, -3.6, 0, { opacity: 0.4 }); for (let i = 0; i < 4; i++) cyl(g, '#e8b84a', 0.06, 0.08, 0.3 + (i % 2) * 0.1, 3.2, 0.5 + Math.floor(i / 2) * 0.55, -4.1 + (i % 2) * 0.6, 8);
  poster(g, -3.46, 2.4, -2.2, 1.6, 1.0, (k, w, h) => { k.fillStyle = '#b8864a'; k.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { k.fillStyle = ['#f2efe6', '#f2c14e', '#9ad0e8', '#f2a0a0'][i % 4]; k.fillRect(14 + (i % 4) * 60, 14 + Math.floor(i / 4) * 76, 50, 62); } }, Math.PI / 2);
  poster(g, -3.46, 2.6, -6.5, 1.4, 0.6, (k, w, h) => { k.fillStyle = '#f2c14e'; k.fillRect(0, 0, w, h); k.fillStyle = '#2a2a40'; k.font = '40px Lilita'; k.textAlign = 'center'; k.fillText('science fair', w / 2, h / 2 + 14); }, Math.PI / 2);
  poster(g, 3.46, 2.6, -8.6, 1.4, 0.6, (k, w, h) => { k.fillStyle = '#6aa84a'; k.fillRect(0, 0, w, h); k.fillStyle = '#fff'; k.font = '44px Lilita'; k.textAlign = 'center'; k.fillText('go team!', w / 2, h / 2 + 14); }, -Math.PI / 2);
  bunting(g, -3.3, 3.3, 3.4, -11, ['#3f7fb8', '#f2c14e', '#d8463a', '#f2efe6'], 0.3);
  box(g, '#8a6040', 0.1, 2.4, 1.2, 3.44, 0, -6.3); box(g, '#cfe6f2', 0.02, 0.6, 0.4, 3.39, 1.4, -6.3);
  const clk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 20), mat('#f2efe6')); clk.rotation.x = Math.PI / 2; clk.position.set(0, 3.0, -21.9); g.add(clk);
  for (let i = 0; i < 3; i++) box(g, '#cfe6f2', 1.4, 1.4, 0.05, -2 + i * 2, 1.2, -21.95, 0, { emissive: '#ffffff', ei: 0.5, cast: false });
  box(g, '#c8c8d0', 0.5, 0.9, 0.4, -3.2, 0, -9.4); box(g, '#9a7a5a', 0.4, 0.45, 1.6, -3.1, 0, -12.5); cyl(g, '#5a6a7a', 0.2, 0.18, 0.6, 3.1, 0, -11.2, 8);
  for (const [x, z, c2] of [[-2.6, -1.0, '#d8463a'], [2.5, -4.6, '#6aa84a'], [-2.4, -7.6, '#9a5ab8']]) { box(g, c2, 0.4, 0.45, 0.22, x, 0, z, 0.4); blob(g, x, z, 0.3); }
  for (let i = 0; i < 26; i++) blob(g, 3.2, 2.6 - i * 0.6, 0.35, 0.35, 0.004, 0.4);
  for (let i = 0; i < 26; i++) blob(g, -3.2, 2.6 - i * 0.6, 0.35, 0.35, 0.004, 0.4);
  // background students (static extras)
  [[CAST.townsfolk(0), -1.6, -9.5], [CAST.townsfolk(1), 1.4, -11], [CAST.townsfolk(2), -0.6, -13.5], [CAST.townsfolk(4), 2.0, -15]].forEach(([sp, x, z], i) => extra(S, sp, x, z, { t: i, brow: 'neutral', mouth: i % 2 ? 'smile' : 'flat', look: [i % 2 ? 0.5 : -0.5, 0] }, 1.6, 0));
  const dust = motes(S, { n: 100, box: [6, 3, 14], center: [0, 1.8, -6], color: '#fff6d8', size: 0.03, seed: 41, opacity: 0.5, rise: 0.04 }); B.ups.push(t => dust.userData.update(t));
  return { scene: S, update: t => B.ups.forEach(f => f(t)), refs: {} };
}
const shade3 = c => '#2a2a3a';

// ---------------- the spell (generic golden rune rings in a dark void; ours, not the film's) ----------------
export function spell() {
  const B = base({ sky: ['#0a0818', '#1a1030'], fog: '#0e0a1e', near: 10, far: 60, hemi: ['#ffd8a0', '#1a1030', 0.6], key: ['#ffcf7a', 0.8, [0, 6, 4]], shadowBox: 6 });
  const S = B.scene; const g = new THREE.Group(); S.add(g);
  const ring = (r, n, seed) => { const c = document.createElement('canvas'); c.width = c.height = 512; const k = c.getContext('2d'); k.translate(256, 256); k.strokeStyle = '#ffcf6a'; k.lineWidth = 6; k.beginPath(); k.arc(0, 0, 240, 0, 7); k.stroke(); k.lineWidth = 3; k.beginPath(); k.arc(0, 0, 200, 0, 7); k.stroke();
    for (let i = 0; i < n; i++) { k.save(); k.rotate(i / n * Math.PI * 2); k.fillStyle = '#ffdf8a'; const ty = hash(i, seed) * 3 | 0; if (ty === 0) k.fillRect(-4, -232, 8, 26); else if (ty === 1) { k.beginPath(); k.arc(0, -220, 9, 0, 7); k.fill(); } else { k.beginPath(); k.moveTo(-10, -210); k.lineTo(0, -234); k.lineTo(10, -210); k.closePath(); k.fill(); } k.restore(); }
    const t = new THREE.CanvasTexture(c); const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); return m; };
  const rings = [ring(2.6, 36, 1), ring(1.8, 24, 2), ring(3.6, 48, 3)]; rings.forEach((m, i) => { m.position.set(0, 1.4, -1 - i * 0.3); g.add(m); });
  const floor = ring(3.0, 40, 4); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.02, 0); g.add(floor);
  ground(g, '#1a1428', 30, 30, 0);
  const gl = glowSprite('#ffb84a', 7, 0.5); gl.position.set(0, 1.4, -1.2); S.add(gl);
  const sparks = motes(S, { n: 200, box: [7, 4, 4], center: [0, 1.8, -0.5], color: '#ffcf6a', size: 0.06, seed: 51, opacity: 0.9, rise: 0.3 }); B.ups.push(t => sparks.userData.update(t));
  const crack = []; for (let i = 0; i < 6; i++) { const m = box(g, '#fff0c0', 0.04, 0.9 + hash(i, 2), 0.02, (hash(i, 3) - 0.5) * 3, 0.6 + hash(i, 4) * 1.4, -0.9, 0, { emissive: '#ffcf6a', ei: 1, cast: false }); m.rotation.z = (hash(i, 5) - 0.5) * 2; m.visible = false; crack.push(m); }
  B.ups.push(t => { rings.forEach((m, i) => { m.rotation.z = t * (i % 2 ? -0.3 : 0.22) * (1 + i * 0.3); }); floor.rotation.z = t * 0.15; gl.material.opacity = 0.45 + 0.15 * Math.sin(t * 3); });
  return { scene: S, update: t => B.ups.forEach(f => f(t)), refs: { rings, crack, gl } };
}

// ---------------- city canyon at dusk (for the swinging shot) ----------------
export function canyon() {
  const B = base({ sky: ['#4a4a8a', '#ffb07a'], fog: '#e8a08a', near: 30, far: 220, hemi: ['#ffd0b8', '#5a4a6a', 1.1], key: ['#ffb880', 1.5, [-10, 20, -20]], shadowBox: 30 });
  const S = B.scene; const walls = ['#c89a8a', '#d8aa90', '#b8949a', '#caa088', '#a88a9a'];
  ground(S, '#5a5262', 200, 200, 0); for (let z = 20; z > -160; z -= 6) box(S, '#e8d8a8', 0.3, 0.02, 2, 0, 0, z, 0, { cast: false });
  for (const d of [-1, 1]) for (let i = 0; i < 12; i++) { const h = 22 + hash(i * 2 + (d > 0 ? 1 : 0), 7) * 26, w = 10 + hash(i, 8) * 4; tower(S, d * (14 + w / 2), 10 - i * 14, w, h, 12, { wall: walls[(i + (d > 0 ? 2 : 0)) % 5], lit: '#ffd08a', seed: i * 3 + (d > 0 ? 1 : 0) + 100 }); }
  for (let i = 0; i < 14; i++) { const h = 30 + hash(i, 9) * 40; const m = new THREE.Mesh(new THREE.BoxGeometry(9, h, 6), new THREE.MeshBasicMaterial({ color: ['#a87a9a', '#9a7aa8', '#b88aa0'][i % 3] })); m.position.set(-70 + i * 11, h / 2, -190); S.add(m); }
  const sun = sunRays(S, 0, 30, -200, { r: 12, color: '#ffc080' }); B.ups.push(t => sun.update(t));
  for (let i = 0; i < 6; i++) cloud(S, -90 + i * 36, 60 + hash(i, 3) * 10, -180, 2.4, '#ffd8c8');
  const gl = gulls(S, { n: 6, center: [0, 30, -40], r: 16 }); B.ups.push(t => gl.update(t));
  const web = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 5), new THREE.MeshBasicMaterial({ color: '#f4f4f8' })); web.geometry.translate(0, -0.5, 0); S.add(web);
  return { scene: S, update: t => B.ups.forEach(f => f(t)), refs: { web } };
}

export { base, poster, tower, windowsTex, stars, pigeon };
