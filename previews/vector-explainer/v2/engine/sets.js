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
