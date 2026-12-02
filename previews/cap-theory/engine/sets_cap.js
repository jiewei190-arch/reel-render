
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
