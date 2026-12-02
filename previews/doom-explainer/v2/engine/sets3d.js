// sets3d.js — Doom v2 low-poly 3D sets on the spidey-theory world.js kit (flat-shaded solids, soft shadows,
// mood lights, glow sprites, analytic particles). Each builder returns { scene, update(t), refs, split, tint }.
// Units: metres. Actors stand on y=0 near z=0 unless a set says otherwise. All motion is a function of t (seconds).
import { THREE, mat, box, cyl, cone, ico, ground, barrel, crate, lantern, glowSprite, lightShaft, house, hill, skyDome, disc, motes, smokeColumn, hash, blob, bunting, table, bottles, sack, bucket, rug, stall, cobbles, cloud } from './world.js';

function base({ sky = ['#0b1230', '#2a3a6a'], fog = '#101830', near = 18, far = 90, hemi = ['#5a6aa0', '#2a1a10', 0.7], key = ['#9fb4ff', 0.9, [-8, 14, 6]], shadowBox = 14 }) {
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(fog, near, far); scene.background = new THREE.Color(fog);
  skyDome(scene, sky[0], sky[1]); scene.add(new THREE.HemisphereLight(hemi[0], hemi[1], hemi[2]));
  const k = new THREE.DirectionalLight(key[0], key[1]); k.position.set(...key[2]); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.radius = 6; k.shadow.bias = -0.0005;
  Object.assign(k.shadow.camera, { left: -shadowBox, right: shadowBox, top: shadowBox, bottom: -shadowBox, near: 0.5, far: 70 }); scene.add(k); scene.add(k.target);
  return { scene, key: k, ups: [] };
}
function stars(scene, n = 400, seed = 4, r = 140, minPh = 0.02) {
  const geo = new THREE.BufferGeometry(); const a = [];
  for (let i = 0; i < n; i++) { const th = hash(i, seed) * Math.PI * 2, ph = minPh + hash(i, seed + 1) * (1.5 - minPh); a.push(Math.cos(th) * Math.cos(ph) * r, Math.sin(ph) * r, Math.sin(th) * Math.cos(ph) * r); }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(a, 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#fff6dc', size: 0.55, sizeAttenuation: true, fog: false, transparent: true, opacity: 0.9 })); scene.add(p); return p;
}
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { tex: t, canvas: c }; };
const plane = (g, w, h, material, x, y, z, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); g.add(m); return m; };
function pine(g, x, z, h = 3, snow = false, c = '#24503e') { cyl(g, '#4a3424', 0.08, 0.12, h * 0.25, x, 0, z, 5); for (let i = 0; i < 3; i++) { const r = h * (0.32 - i * 0.07), y = h * (0.18 + i * 0.22); cone(g, c, r, h * 0.38, x, y, z, 7); if (snow) cone(g, '#eef3f6', r * 0.55, h * 0.14, x, y + h * 0.26, z, 7, { cast: false }); } }

// ================================================================ COSMOS: star field, nebula, ringed planet, Earth, floating rock
export function cosmos() {
  const B = base({ sky: ['#03061a', '#141a4a'], fog: '#060a25', near: 60, far: 400, hemi: ['#8a7ad8', '#1a1030', 0.9], key: ['#ffe2b0', 1.3, [14, 10, 8]] });
  const S = B.scene, g = new THREE.Group(); S.add(g); stars(S, 900, 4, 160, -1.5); stars(S, 260, 9, 120, -1.5);
  // nebula: large soft additive sprites in purples/blues
  [[-30, 18, -90, '#6a4ac8', 70], [40, 26, -100, '#3a5ad8', 80], [10, -10, -110, '#8a3aa8', 60], [-60, -4, -80, '#2a4aa8', 60]].forEach(([x, y, z, c, s]) => { const sp = glowSprite(c, s, 0.32); sp.position.set(x, y, z); S.add(sp); });
  // sun
  const sun = disc(S, '#fff3cc', 3, 46, 26, -95, 9); const sunG = glowSprite('#ffd27a', 40, 0.55); sunG.position.set(46, 26, -94); S.add(sunG);
  // ringed planet + moon
  const pl = new THREE.Group(); const ps = new THREE.Mesh(new THREE.IcosahedronGeometry(7, 1), mat('#7a62c8')); pl.add(ps);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(11, 0.9, 3, 40), mat('#b8a6ee')); ring.rotation.x = 1.25; ring.scale.z = 0.25; pl.add(ring); pl.position.set(-26, 16, -70); pl.rotation.z = 0.25; S.add(pl);
  const moon = ico(S, '#d8d2c4', 2.2, 16, 22, -60); moon.geometry = new THREE.IcosahedronGeometry(2.2, 1);
  // Earth: faceted sphere with raised continent plates, slow spin
  const earth = new THREE.Group(); const oc = new THREE.Mesh(new THREE.IcosahedronGeometry(9, 2), mat('#2f6fb8')); earth.add(oc);
  for (let i = 0; i < 26; i++) { const th = hash(i, 31) * Math.PI * 2, ph = (hash(i, 32) - 0.5) * 2.2; const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6 + hash(i, 33) * 2.2, 0), mat(i % 3 ? '#5fa84e' : '#7db85a')); m.position.set(Math.cos(th) * Math.cos(ph) * 8.3, Math.sin(ph) * 8.3, Math.sin(th) * Math.cos(ph) * 8.3); m.scale.set(1, 0.35, 1); m.lookAt(0, 0, 0); m.rotateX(Math.PI / 2); earth.add(m); }
  const atmo = glowSprite('#7fc8ff', 30, 0.45); earth.add(atmo); earth.position.set(16, 7, -42); S.add(earth);
  // floating rock platform (actor stands on top at y=0) + drifting asteroids
  const rock = new THREE.Group(); const top = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 1.2, 1.6, 9, 1), mat('#5a5476')); top.position.y = -0.8; rock.add(top);
  const under = new THREE.Mesh(new THREE.ConeGeometry(1.3, 2.4, 7), mat('#433e5e')); under.rotation.x = Math.PI; under.position.y = -2.7; rock.add(under);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(2.42, 2.42, 0.08, 9), mat('#8a82ae')); cap.position.y = -0.04; rock.add(cap);
  for (let i = 0; i < 7; i++) { const c = ico(rock, i % 2 ? '#9c94c0' : '#7a729c', 0.12 + hash(i, 5) * 0.18, Math.cos(i * 0.9) * 1.8, 0.05, Math.sin(i * 0.9) * 1.6 + 0.2); c.scale.y = 0.6; }
  for (let i = 0; i < 5; i++) { const cr = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), mat('#75cebf', { emissive: '#2a8a7a', ei: 0.8 })); cr.scale.set(0.6, 1.6, 0.6); cr.position.set(-1.6 + i * 0.25, 0.25, -1.2 + hash(i, 8) * 0.4); cr.rotation.z = (i - 2) * 0.25; rock.add(cr); }
  S.add(rock);
  const rocks = []; for (let i = 0; i < 18; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3 + hash(i, 41) * 1.2, 0), mat(i % 2 ? '#48426a' : '#5a5476')); r.position.set((hash(i, 42) - 0.5) * 40, (hash(i, 43) - 0.5) * 16 + 2, -6 - hash(i, 44) * 40); r.castShadow = true; S.add(r); rocks.push(r); }
  // comet + tiny ship
  const comet = glowSprite('#cfe8ff', 2.4, 0.9); S.add(comet); const tail = new THREE.Mesh(new THREE.ConeGeometry(0.5, 9, 8, 1, true), new THREE.MeshBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); S.add(tail);
  const ship = new THREE.Group(); box(ship, '#d8dce4', 0.9, 0.18, 0.3, 0, 0, 0); cone(ship, '#c84a3a', 0.12, 0.3, 0.45, -0.09, 0, 6).rotation.z = -Math.PI / 2; const eg = glowSprite('#8fd0ff', 0.9, 0.9); eg.position.x = -0.55; ship.add(eg); S.add(ship);
  const dust = motes(S, { n: 160, box: [24, 10, 14], center: [0, 2, -3], color: '#c8c0ff', size: 0.05, rise: 0.05, seed: 7, opacity: 0.6 });
  return { scene: S, split: ['#ffcf9a', '#2a2a7a'], tint: '#ffffff', refs: { rock, earth },
    update(t) { earth.rotation.y = t * 0.08; pl.rotation.y = t * 0.02; rocks.forEach((r, i) => { r.rotation.set(t * 0.2 + i, t * 0.13 + i * 2, 0); r.position.y += Math.sin(t * 0.6 + i) * 0.002; });
      const ct = ((t + 1.2) % 7) / 7; comet.position.set(-60 + ct * 120, 30 - ct * 22, -70); tail.position.copy(comet.position).add(new THREE.Vector3(-4.2, 0.8, 0)); tail.rotation.z = -Math.PI / 2 + 0.18; tail.material.opacity = ct < 0.95 ? 0.25 : 0;
      ship.position.set(4 + t * 0.9, 5.2, -24); rock.position.y = Math.sin(t * 0.7) * 0.06; dust.userData.update(t); sunG.material.opacity = 0.5 + 0.06 * Math.sin(t * 2); } };
}

// ================================================================ VILLAGE SQUARE (Latverian village, original): houses on three sides, tower, stalls, well
export function village() {
  const B = base({ sky: ['#9fb8cc', '#efe6d4'], fog: '#d8dccf', near: 22, far: 110, hemi: ['#e8eef2', '#8a7a5a', 1.15], key: ['#fff0d6', 1.6, [-10, 16, 10]], shadowBox: 18 });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  cobbles(g, 0, -2, 40, 30);
  const hc = ['#e8dcc2', '#ead6b4', '#dccbb0', '#e2d2b8'], rc = ['#9a4a36', '#8a4232', '#a65a3e', '#7c3a2b'];
  // back row facades + side rows (timber look via dark trims)
  for (let i = 0; i < 7; i++) { const x = -12 + i * 4, w = 3.2 + hash(i, 1) * 0.6, h = 3.4 + hash(i, 2) * 1.6; if (Math.abs(x) < 2) continue; house(g, x, -9 - hash(i, 3) * 0.8, { w, h, d: 3, c: hc[i % 4], roof: rc[i % 4], lit: hash(i, 4) > 0.5 ? 1 : 0.2 });
    for (const yy of [0.5, h * 0.55]) box(g, '#4a3426', w + 0.05, 0.12, 0.05, x, yy, -9 - hash(i, 3) * 0.8 + 1.52, 0, { cast: false }); for (const xx of [-w / 2, w / 2]) box(g, '#4a3426', 0.12, h, 0.05, x + xx, 0, -9 - hash(i, 3) * 0.8 + 1.52, 0, { cast: false }); }
  for (const side of [-1, 1]) for (let i = 0; i < 4; i++) { const z = -5 + i * 3.4, h = 3.2 + hash(i, side + 5) * 1.4; house(g, side * 12, z, { w: 3, h, d: 3, c: hc[(i + 1) % 4], roof: rc[(i + 2) % 4], ry: -side * Math.PI / 2, lit: 0.6 }); }
  // clock tower (centre back)
  box(g, '#d9cdb2', 2.6, 8.5, 2.6, 0, 0, -10.2); cone(g, '#8a4232', 2.2, 2.6, 0, 8.5, -10.2, 4).rotation.y = Math.PI / 4;
  const clk = canvasTex(256, 256, (k) => { k.fillStyle = '#f4eedc'; k.beginPath(); k.arc(128, 128, 120, 0, 7); k.fill(); k.lineWidth = 14; k.strokeStyle = '#4a3426'; k.stroke(); for (let i = 0; i < 12; i++) { k.save(); k.translate(128, 128); k.rotate(i * Math.PI / 6); k.fillStyle = '#4a3426'; k.fillRect(-4, -108, 8, 22); k.restore(); } });
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.85, 32), new THREE.MeshLambertMaterial({ map: clk.tex })); face.position.set(0, 6.6, -8.88); g.add(face);
  const hands = new THREE.Group(); hands.position.set(0, 6.6, -8.86); g.add(hands); const hh = box(hands, '#2a2420', 0.07, 0.45, 0.02, 0, 0, 0, 0, { cast: false }); const mh = box(hands, '#2a2420', 0.05, 0.65, 0.02, 0, 0, 0.01, 0, { cast: false });
  box(g, '#5a3a28', 1.4, 2.2, 0.1, 0, 0, -8.85); box(g, '#3e4c5a', 1.0, 1.4, 0.06, 0, 3.4, -8.86);
  // well (centre-left), stalls, cart, barrels, crates, sacks, lanterns, bunting, trees
  cyl(g, '#9a948a', 0.8, 0.85, 0.8, -4.2, 0, -3.2, 10); cyl(g, '#2a3a4a', 0.65, 0.65, 0.02, -4.2, 0.8, -3.2, 10); for (const sx of [-0.7, 0.7]) box(g, '#5a3a22', 0.1, 1.6, 0.1, -4.2 + sx, 0.8, -3.2); box(g, '#5a3a22', 1.6, 0.12, 0.12, -4.2, 2.4, -3.2); cone(g, '#8a4232', 1.1, 0.7, -4.2, 2.45, -3.2, 4).rotation.y = Math.PI / 4; bucket(g, -3.2, -2.6);
  stall(g, -7, -4.5, { stripe: ['#b84a3c', '#efe6d0'], goods: '#e2a93a', ry: 0.4 }); stall(g, 7, -4.8, { stripe: ['#3e6e8c', '#efe6d0'], goods: '#c8503a', ry: -0.4 }); stall(g, 4.4, -6.6, { stripe: ['#6e9e58', '#efe6d0'], goods: '#f2c14e', ry: -0.1 });
  barrel(g, -8.6, -2.6); barrel(g, -8.0, -3.1, 0.9); barrel(g, 8.4, -2.2); crate(g, 8.9, -3.0, 0.9, 0.3); crate(g, -6.2, -6.8, 0.8, 0.5); sack(g, 6.0, -3.2); sack(g, 6.5, -3.6, 0.8); bottles(g, 7.8, -1.6, 3);
  for (const [x, z] of [[-10, -6.5], [10, -7], [-10.5, 0], [10.4, 1]]) { cyl(g, '#5a4030', 0.12, 0.16, 1.6, x, 0, z, 6); ico(g, '#5e8a4e', 1.0, x, 2.1, z).scale.set(1, 1.15, 1); ico(g, '#6e9a58', 0.7, x + 0.4, 2.6, z + 0.2); }
  bunting(g, -11, 0, 4.6, -6.5, undefined, 0.6); bunting(g, 0, 11, 4.5, -6.5, undefined, 0.6); bunting(g, -11, 11, 5.2, -2, ['#d8463a', '#f2c14e', '#3f7fb8', '#efe6d0', '#6aa84a'], 0.9);
  const lamps = [lantern(g, -6, 2.6, -1.0, { intensity: 0.8 }), lantern(g, 6, 2.6, -1.0, { intensity: 0.8 })]; for (const x of [-6, 6]) { box(g, '#2a221e', 0.1, 2.9, 0.1, x, 0, -1.0); box(g, '#2a221e', 0.6, 0.08, 0.08, x + (x < 0 ? 0.3 : -0.3), 2.9, -1.0); }
  // cart (foreground right) and crates (foreground left) as occluders
  const cart = new THREE.Group(); box(cart, '#8a5a34', 2.0, 0.5, 1.1, 0, 0.55, 0); for (const sz of [-0.6, 0.6]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.07, 5, 12), mat('#5a3a22')); w.position.set(0.3, 0.5, sz); cart.add(w); } box(cart, '#5a3a22', 1.8, 0.08, 0.08, -1.6, 0.6, 0); cart.position.set(5.2, 0, 3.2); cart.rotation.y = -0.6; g.add(cart); sack(g, 5.0, 3.3, 0.7);
  crate(g, -5.4, 3.6, 1.1, 0.2); crate(g, -5.0, 3.0, 0.8, 0.6, '#b8864a', 0.66); barrel(g, -6.2, 2.9, 1.1);
  // distant mountains + castle on the hill
  for (let i = 0; i < 9; i++) hill(S, -60 + i * 15, -60 - hash(i, 6) * 20, 14 + hash(i, 7) * 8, 14 + hash(i, 8) * 12, i % 2 ? '#9db0a6' : '#869a90');
  box(S, '#7c8c88', 4, 6, 4, 18, 8, -48); cone(S, '#6a7a76', 2.2, 3, 18, 14, -48, 4); box(S, '#7c8c88', 2, 9, 2, 22, 8, -48); cone(S, '#6a7a76', 1.4, 2.6, 22, 17, -48, 4);
  [[-20, 18, -60], [8, 22, -70], [30, 16, -55]].forEach(([x, y, z], i) => cloud(S, x, y, z, 1.4 + i * 0.3));
  const dust = motes(S, { n: 90, box: [20, 6, 12], center: [0, 2.5, -2], color: '#fff8e8', size: 0.05, rise: 0.08, seed: 3, opacity: 0.55 });
  const smoke = smokeColumn(S, 8.5, 6.2, -9.2, { n: 7, size: 0.35, rise: 0.5 });
  return { scene: S, split: ['#ffe0b0', '#4a5a7a'], tint: '#fffaf2', refs: {},
    update(t) { hh.parent.rotation.z = 0; hands.children[0].rotation.z = -t * 0.01 - 1.2; hands.children[1].rotation.z = -t * 0.12; dust.userData.update(t); smoke.update(t); } };
}

// ================================================================ WARM TENT (camp tent interior at night)
export function tent() {
  const B = base({ sky: ['#1c2450', '#1c2450'], fog: '#2a1e14', near: 14, far: 40, hemi: ['#ffd9a8', '#4a2a18', 0.75], key: ['#ffcf90', 0.5, [4, 8, 6]], shadowBox: 8 });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  const canvas = canvasTex(512, 512, (k, w, h) => { k.fillStyle = '#b88a57'; k.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 64) { k.fillStyle = 'rgba(255,230,190,.18)'; k.fillRect(x, 0, 30, h); k.fillStyle = 'rgba(80,50,20,.35)'; k.fillRect(x + 60, 0, 4, h); } });
  canvas.tex.wrapS = canvas.tex.wrapT = THREE.RepeatWrapping; canvas.tex.repeat.set(3, 1);
  const cm = new THREE.MeshLambertMaterial({ map: canvas.tex, side: THREE.DoubleSide });
  // back wall + slanted side walls + floor
  plane(g, 14, 7, cm, 0, 3.5, -3.6); for (const sd of [-1, 1]) { const m = plane(g, 8, 7, cm, sd * 5.6, 3.5, -0.2, -sd * 1.2); }
  ground(g, '#6a4a30', 20, 14);
  // entrance flap opening (left back) showing night, snowy pines, stars
  const nightM = new THREE.MeshBasicMaterial({ color: '#1c2450', fog: false }); const op = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-1.2, 0, 0), new THREE.Vector3(1.2, 0, 0), new THREE.Vector3(0, 4.2, 0)]), nightM); op.geometry.setIndex([0, 1, 2]); op.position.set(-3.4, 0, -3.55); g.add(op);
  const view = new THREE.Group(); view.position.set(-3.4, 0, -6); g.add(view); for (let i = 0; i < 5; i++) pine(view, -1.4 + i * 0.7, -hash(i, 2) * 1.5, 1.6 + hash(i, 3) * 1.2, true, '#1e3a3a'); ground(view, '#d8e0ea', 6, 4, 0.01);
  for (let i = 0; i < 30; i++) { const st = new THREE.Mesh(new THREE.CircleGeometry(0.025, 5), new THREE.MeshBasicMaterial({ color: '#fff6dc', fog: false })); st.position.set(-1 + hash(i, 4) * 2, 1.6 + hash(i, 5) * 2.4, -3.0); view.add(st); }
  for (const sd of [-1, 1]) { const flap = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 4.2, 0), new THREE.Vector3(sd * 1.2, 0, 0), new THREE.Vector3(sd * 1.7, 0, 0.25)]), mat(sd < 0 ? '#9c7146' : '#cc9c66', { side: THREE.DoubleSide })); flap.geometry.setIndex([0, 1, 2]); flap.geometry.computeVertexNormals(); flap.position.set(-3.4, 0, -3.5); g.add(flap); }
  // hanging rug with diamonds (canvas)
  const rugT = canvasTex(256, 340, (k, w, h) => { k.fillStyle = '#9a3a2e'; k.fillRect(0, 0, w, h); k.strokeStyle = '#e2b46a'; k.lineWidth = 8; k.strokeRect(12, 12, w - 24, h - 24); for (const y of [100, 240]) { k.fillStyle = '#e2b46a'; k.beginPath(); k.moveTo(128, y - 60); k.lineTo(196, y); k.lineTo(128, y + 60); k.lineTo(60, y); k.fill(); k.fillStyle = '#2e6e6a'; k.beginPath(); k.moveTo(128, y - 36); k.lineTo(168, y); k.lineTo(128, y + 36); k.lineTo(88, y); k.fill(); } });
  plane(g, 1.6, 2.1, new THREE.MeshLambertMaterial({ map: rugT.tex }), 0.6, 2.6, -3.55);
  // shelves with bottles + books (right), chest, table with herbs, stool, rug on floor
  for (const y of [1.2, 2.2]) box(g, '#5c3e2a', 2.6, 0.08, 0.5, 3.4, y, -3.2);
  const glowBottles = []; for (let i = 0; i < 5; i++) { const c = ['#6fbf8a', '#9a7ad0', '#5aa0c8', '#d07a6a', '#7ac8b0'][i]; const b = cyl(g, c, 0.11, 0.13, 0.42, 2.4 + i * 0.48, 2.28, -3.2, 8, { material: new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.25, transparent: true, opacity: 0.9 }) }); cyl(g, c, 0.04, 0.05, 0.14, 2.4 + i * 0.48, 2.7, -3.2, 6); if (i % 2) { const sp = glowSprite(c, 0.8, 0.35); sp.position.set(2.4 + i * 0.48, 2.5, -3.1); g.add(sp); glowBottles.push(sp); } }
  for (let i = 0; i < 7; i++) box(g, ['#8a3a30', '#3e5e8a', '#c8a040', '#4e7a4a', '#6a4a8a'][i % 5], 0.14, 0.4 + hash(i, 9) * 0.15, 0.32, 2.3 + i * 0.17, 1.28, -3.2);
  box(g, '#5a3a24', 1.2, 0.7, 0.7, 4.4, 0, -2.6); box(g, '#c8a040', 1.24, 0.06, 0.74, 4.4, 0.55, -2.6); box(g, '#c8a040', 0.18, 0.22, 0.04, 4.4, 0.3, -2.24);
  table(g, -1.6, -2.4, { w: 1.6, d: 0.8, top: '#8a5a34', withMap: false }); bottles(g, -2.1, -2.4, 3); for (let i = 0; i < 3; i++) box(g, '#6e9a58', 0.3, 0.05, 0.12, -1.3 + i * 0.12, 0.9, -2.5 + i * 0.05, i * 0.4);
  rug(g, 0, 0.4, 5, 3.2);
  const lamp = lantern(g, 1.6, 3.6, -1.2, { color: '#ffb35a', intensity: 3.2, dist: 10, glowSize: 3 });
  const dust = motes(S, { n: 120, box: [10, 4, 6], center: [0, 2, -1], color: '#ffe2b0', size: 0.035, rise: 0.06, seed: 11, opacity: 0.7 });
  return { scene: S, split: ['#ffc080', '#3a3a70'], tint: '#fff4e6', refs: { lamp },
    update(t) { lamp.light.intensity = 3.2 * (0.92 + 0.08 * Math.sin(t * 9) * Math.sin(t * 3.3)); lamp.group.rotation.z = Math.sin(t * 1.3) * 0.03; glowBottles.forEach((s, i) => s.material.opacity = 0.3 + 0.12 * Math.sin(t * 2 + i)); dust.userData.update(t); } };
}

// ================================================================ GREEN THRONE HALL
export function throneHall() {
  const B = base({ sky: ['#0e1e14', '#0e1e14'], fog: '#0e1a12', near: 16, far: 60, hemi: ['#a8d8a0', '#1a2a1a', 0.7], key: ['#d8f0a0', 0.6, [0, 14, 10]], shadowBox: 14 });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  const floorT = canvasTex(256, 256, (k) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { k.fillStyle = (i + j) % 2 ? '#22402d' : '#1c3626'; k.fillRect(i * 64, j * 64, 64, 64); } k.strokeStyle = '#10241a'; k.lineWidth = 3; for (let i = 0; i <= 4; i++) { k.beginPath(); k.moveTo(i * 64, 0); k.lineTo(i * 64, 256); k.stroke(); k.beginPath(); k.moveTo(0, i * 64); k.lineTo(256, i * 64); k.stroke(); } });
  floorT.tex.wrapS = floorT.tex.wrapT = THREE.RepeatWrapping; floorT.tex.repeat.set(10, 8); const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 32), new THREE.MeshLambertMaterial({ map: floorT.tex })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  box(g, '#1f3a2a', 30, 12, 0.5, 0, 0, -8); for (const sd of [-1, 1]) box(g, '#1a3224', 0.5, 12, 20, sd * 11, 0, 0);
  // tall diamond windows (emissive canvas)
  const winT = canvasTex(128, 320, (k, w, h) => { k.fillStyle = '#d9c25a'; k.fillRect(0, 0, w, h); k.fillStyle = '#2e5e2c'; k.fillRect(8, 8, w - 16, h - 16); for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { const x = 32 + c * 64, y = 48 + r * 72; k.fillStyle = '#89c24f'; k.beginPath(); k.moveTo(x, y - 26); k.lineTo(x + 16, y); k.lineTo(x, y + 26); k.lineTo(x - 16, y); k.fill(); } k.fillStyle = '#d9c25a'; k.fillRect(w / 2 - 4, 0, 8, h); });
  const winM = new THREE.MeshBasicMaterial({ map: winT.tex, fog: false }); for (const x of [-6, -2.6, 2.6, 6]) { plane(g, 1.5, 3.8, winM, x, 4.6, -7.74); const sp = glowSprite('#c8e87a', 5, 0.22); sp.position.set(x, 4.6, -7.5); g.add(sp); }
  plane(g, 2.2, 2.2, winM, 0, 9.2, -7.74);
  // columns + gold bands, banners with original diamond emblem
  for (const x of [-8.2, -4.3, 4.3, 8.2]) for (const z of [-6, -2]) { cyl(g, '#2b4c37', 0.42, 0.48, 11, x, 0, z, 8); cyl(g, '#b99c3e', 0.5, 0.5, 0.2, x, 0.4, z, 8); cyl(g, '#b99c3e', 0.5, 0.5, 0.2, x, 8.4, z, 8); box(g, '#152a1e', 1.2, 0.5, 1.2, x, 0, z); }
  const banT = canvasTex(128, 320, (k, w, h) => { k.fillStyle = '#2e6a38'; k.beginPath(); k.moveTo(0, 0); k.lineTo(w, 0); k.lineTo(w, h); k.lineTo(w / 2, h - 40); k.lineTo(0, h); k.fill(); k.fillStyle = '#b99c3e'; k.fillRect(0, 0, w, 16); k.beginPath(); k.moveTo(64, 90); k.lineTo(100, 150); k.lineTo(64, 210); k.lineTo(28, 150); k.fill(); k.fillStyle = '#2e6a38'; k.beginPath(); k.moveTo(64, 118); k.lineTo(84, 150); k.lineTo(64, 182); k.lineTo(44, 150); k.fill(); });
  const banners = []; for (const x of [-8.2, 8.2]) { const b = plane(g, 1.3, 3.3, new THREE.MeshLambertMaterial({ map: banT.tex, transparent: true, side: THREE.DoubleSide }), x, 6.2, -5.45); banners.push(b); }
  // dais stairs + aisle carpet with gold edges
  for (let i = 0; i < 4; i++) { box(g, i % 2 ? '#2a4a34' : '#24412e', 7 - i * 0.8, 0.18, 1.1 - i * 0.05, 0, i * 0.18, -4.6 + i * 0 - (3 - i) * 0.0, 0); }
  box(g, '#2f6a3a', 2.4, 0.02, 14, 0, 0, 3); for (const sx of [-1.25, 1.25]) box(g, '#b99c3e', 0.12, 0.03, 14, sx, 0, 3, 0, { cast: false });
  // throne (on the dais): back, seat, armrests, gold trims, diamond
  const th = new THREE.Group(); th.position.set(0, 0, -4.9); g.add(th);
  box(th, '#2f6a3a', 2.4, 3.6, 0.4, 0, 0.7, -0.35); box(th, '#b99c3e', 2.5, 0.16, 0.44, 0, 4.25, -0.35); cone(th, '#2f6a3a', 0.9, 0.9, 0, 4.3, -0.35, 4).rotation.y = Math.PI / 4;
  box(th, '#2a5a33', 1.8, 0.55, 1.1, 0, 0.7, 0.2); box(th, '#b99c3e', 1.84, 0.08, 1.14, 0, 1.25, 0.2); for (const sx of [-1.05, 1.05]) { box(th, '#24562e', 0.4, 1.15, 1.2, sx, 0.7, 0.2); box(th, '#b99c3e', 0.48, 0.1, 1.26, sx, 1.85, 0.2); }
  const dia = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), mat('#d9c25a', { emissive: '#8a7a20', ei: 0.6 })); dia.scale.set(0.8, 1.2, 0.3); dia.position.set(0, 3.4, -0.12); th.add(dia);
  // candelabras + braziers (flicker)
  const flames = []; for (const x of [-2.6, 2.6]) { cyl(g, '#b99c3e', 0.05, 0.08, 2.4, x, 0.72, -4.2, 6); box(g, '#b99c3e', 1.1, 0.06, 0.06, x, 3.0, -4.2); for (const dx of [-0.5, 0, 0.5]) { cyl(g, '#efe3cb', 0.05, 0.05, 0.3, x + dx, 3.06, -4.2, 6); const f = glowSprite('#ffc860', 0.55, 0.9); f.position.set(x + dx, 3.46, -4.2); g.add(f); flames.push(f); } const L = new THREE.PointLight('#ffb35a', 1.6, 7, 1.6); L.position.set(x, 3.6, -3.8); g.add(L); flames.push(L); }
  for (const x of [-5.8, 5.8]) { cyl(g, '#3a2a1e', 0.35, 0.2, 1.2, x, 0, -1.5, 8); const f = glowSprite('#ff9a40', 1.6, 0.85); f.position.set(x, 1.6, -1.5); g.add(f); flames.push(f); smokeColumn(S, x, 1.8, -1.5, { n: 5, size: 0.18, rise: 0.5, opacity: 0.25 }); }
  const sh1 = lightShaft(g, -2.6, 9, -7, { w: 1.4, h: 9, color: '#d8f0a0', opacity: 0.08, rz: 0.12 }); const sh2 = lightShaft(g, 2.6, 9, -7, { w: 1.4, h: 9, color: '#d8f0a0', opacity: 0.08, rz: -0.12 });
  const dust = motes(S, { n: 140, box: [14, 7, 8], center: [0, 3, -3], color: '#e8f0a0', size: 0.04, rise: 0.05, seed: 21, opacity: 0.55 });
  return { scene: S, split: ['#e8f0a0', '#1a3a3a'], tint: '#f6fff0', refs: { throne: th },
    update(t) { flames.forEach((f, i) => { const fl = 0.85 + 0.15 * Math.sin(t * 11 + i * 1.7) * Math.sin(t * 4.3 + i); if (f.isSprite) f.scale.setScalar((f.userData.s ||= f.scale.x) * fl); else f.intensity = 1.6 * fl; }); banners.forEach((b, i) => b.rotation.y = Math.sin(t * 0.9 + i) * 0.04); dust.userData.update(t); } };
}

// ================================================================ ESU ORIGIN LAB with PORTAL
export function lab() {
  const B = base({ sky: ['#2a2a20', '#2a2a20'], fog: '#1e1e16', near: 14, far: 50, hemi: ['#d8d0b0', '#2a2418', 0.75], key: ['#ffe8c0', 0.7, [-6, 10, 8]], shadowBox: 12 });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  const plank = canvasTex(256, 256, (k) => { for (let i = 0; i < 8; i++) { k.fillStyle = i % 2 ? '#3a3328' : '#423a2c'; k.fillRect(i * 32, 0, 32, 256); k.fillStyle = '#2c261e'; k.fillRect(i * 32 + 30, 0, 2, 256); } }); plank.tex.wrapS = plank.tex.wrapT = THREE.RepeatWrapping; plank.tex.repeat.set(8, 6);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 24), new THREE.MeshLambertMaterial({ map: plank.tex })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  box(g, '#4a4a36', 24, 8, 0.4, 0, 0, -5.5); box(g, '#38382a', 24, 2.2, 0.42, 0, 0, -5.48); for (const sd of [-1, 1]) box(g, '#424230', 0.4, 8, 14, sd * 9, 0, 1);
  for (let x = -10; x <= 10; x += 2.4) box(g, '#2a2a20', 0.06, 2.2, 0.44, x, 0, -5.46, 0, { cast: false });
  // shelves with books + jars (left wall)
  for (const y of [2.6, 3.8]) { box(g, '#3a2a1e', 3.2, 0.1, 0.5, -5.8, y, -5.1); for (let i = 0; i < 9; i++) box(g, ['#7a3a30', '#3e5e6a', '#9a7a3a', '#4e6a3a', '#6a4a6a'][(i + y * 3 | 0) % 5], 0.2, 0.4 + hash(i, y * 10) * 0.25, 0.34, -7.1 + i * 0.3, y + 0.1, -5.1); }
  // chalkboard with an original sine plot + blueprint
  const cb = canvasTex(512, 300, (k, w, h) => { k.fillStyle = '#2e5a44'; k.fillRect(0, 0, w, h); k.strokeStyle = 'rgba(230,240,230,.85)'; k.lineWidth = 5; k.beginPath(); k.moveTo(40, 150); for (let x = 0; x < 300; x += 6) k.lineTo(40 + x, 150 - Math.sin(x / 22) * 90 * Math.exp(-x / 200)); k.stroke(); k.beginPath(); k.moveTo(40, 40); k.lineTo(40, 260); k.lineTo(360, 260); k.stroke(); k.beginPath(); k.arc(430, 120, 50, 0, 7); k.stroke(); for (let i = 0; i < 4; i++) { k.beginPath(); k.moveTo(380, 210 + i * 18); k.lineTo(380 + 40 + i * 20, 210 + i * 18); k.stroke(); } });
  box(g, '#5a4030', 3.3, 2.0, 0.08, 4.6, 2.2, -5.25); plane(g, 3.1, 1.8, new THREE.MeshLambertMaterial({ map: cb.tex }), 4.6, 3.2, -5.2);
  const bp = canvasTex(256, 200, (k, w, h) => { k.fillStyle = '#2e4e7a'; k.fillRect(0, 0, w, h); k.strokeStyle = '#cfe0f0'; k.lineWidth = 4; k.strokeRect(10, 10, w - 20, h - 20); k.beginPath(); k.arc(128, 100, 56, 0, 7); k.stroke(); k.beginPath(); k.arc(128, 100, 22, 0, 7); k.stroke(); for (let i = 0; i < 8; i++) { k.beginPath(); k.moveTo(128, 100); k.lineTo(128 + Math.cos(i * 0.785) * 76, 100 + Math.sin(i * 0.785) * 76); k.stroke(); } });
  plane(g, 1.5, 1.2, new THREE.MeshLambertMaterial({ map: bp.tex }), -3.2, 4.6, -5.25);
  // PORTAL (back centre-right): interior disc (canvas swirl + horned silhouette) behind a steel ring with bolts
  const P = new THREE.Group(); P.position.set(1.6, 2.6, -4.4); g.add(P);
  const swirl = canvasTex(512, 512, () => {}); const swirlM = new THREE.MeshBasicMaterial({ map: swirl.tex, fog: false }); const inner = new THREE.Mesh(new THREE.CircleGeometry(1.95, 48), swirlM); inner.position.z = -0.05; P.add(inner);
  const ringM = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.28, 8, 40), mat('#7f8a90')); P.add(ringM); const ringB = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.36, 4, 40), mat('#5c666c')); ringB.position.z = -0.12; P.add(ringB);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const b = box(P, i % 4 ? '#b86a3a' : '#d8d0b8', 0.24, 0.24, 0.16, Math.cos(a) * 2.1, Math.sin(a) * 2.1 - 0.12, 0.2); b.rotation.z = a; }
  box(g, '#5c666c', 3.4, 0.5, 1.2, 1.6, 0, -4.4); box(g, '#5c666c', 1.8, 0.4, 0.8, 1.6, 0.5, -4.4);
  const rimGlow = glowSprite('#9bff6a', 7, 0.35); rimGlow.position.set(1.6, 2.6, -4.2); g.add(rimGlow);
  const pL = new THREE.PointLight('#7dff5a', 3, 12, 1.4); pL.position.set(1.6, 2.6, -3.4); g.add(pL);
  // copper coil stacks either side, with glowing caps
  const caps = []; for (const x of [-1.4, 4.6]) { cyl(g, '#5c666c', 0.22, 0.25, 3.2, x, 0, -4.3, 8); for (let i = 0; i < 12; i++) cyl(g, i % 2 ? '#b86a3a' : '#8a4a26', 0.42, 0.42, 0.14, x, 0.3 + i * 0.22, -4.3, 12); ico(g, '#cfd8dc', 0.3, x, 3.45, -4.3); const c = glowSprite('#b8ff9a', 1.4, 0.7); c.position.set(x, 3.45, -4.2); g.add(c); caps.push(c); }
  // cables from the ceiling into the ring
  for (let i = 0; i < 6; i++) { const cur = new THREE.CatmullRomCurve3([new THREE.Vector3(-2 + i * 0.5, 8, -5), new THREE.Vector3(-1 + i * 0.6, 6, -4.9), new THREE.Vector3(0.4 + i * 0.4, 4.9, -4.6)]); const tb = new THREE.Mesh(new THREE.TubeGeometry(cur, 16, 0.05 + (i % 3) * 0.015, 5), mat('#1e1e1a')); g.add(tb); }
  // workbench with gear (right), stool, lamp
  table(g, 6.2, -2.6, { w: 2.2, d: 0.9, top: '#6a4a30', withMap: false }); bottles(g, 5.6, -2.7, 4); box(g, '#7f8a90', 0.5, 0.35, 0.4, 6.9, 0.86, -2.6); cyl(g, '#2a2a28', 0.18, 0.18, 0.05, 6.9, 1.21, -2.6, 10);
  cyl(g, '#5a3a24', 0.25, 0.25, 0.6, 4.8, 0, -1.6, 8); const desk = lantern(g, 7.1, 1.4, -2.9, { color: '#ffd28a', intensity: 1.2, dist: 5, hang: false });
  // foreground console (occluder, left-front)
  const con = new THREE.Group(); con.position.set(-3.6, 0, 2.4); con.rotation.y = 0.5; g.add(con); box(con, '#4e5a54', 1.6, 1.2, 0.9, 0, 0, 0); box(con, '#6e7a74', 1.7, 0.1, 1.0, 0, 1.2, 0);
  const scr = canvasTex(256, 128, () => {}); const scrM = new THREE.MeshBasicMaterial({ map: scr.tex }); const sm = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.4), scrM); sm.position.set(-0.3, 0.85, 0.46); con.add(sm);
  const leds = []; for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.06, 10), new THREE.MeshBasicMaterial({ color: ['#d04a3a', '#e2b43a', '#4aca6a'][i] })); l.position.set(0.3 + i * 0.18, 0.95, 0.46); con.add(l); leds.push(l); }
  box(con, '#2a2a28', 0.06, 0.4, 0.06, 0.5, 0.6, 0.46); ico(con, '#c8503a', 0.08, 0.5, 1.02, 0.46);
  const sparks = motes(S, { n: 80, box: [5, 4, 2], center: [1.6, 2.6, -3.8], color: '#b8ff9a', size: 0.06, rise: 0.4, seed: 31, opacity: 0.0 });
  const dust = motes(S, { n: 90, box: [14, 5, 8], center: [0, 2.4, -1], color: '#ffe8b8', size: 0.035, rise: 0.05, seed: 32, opacity: 0.5 });
  let power = 0.4, demon = 0;
  function drawSwirl(t) { const k = swirl.canvas.getContext('2d'), w = 512, c = 256; k.fillStyle = '#0a2a12'; k.fillRect(0, 0, w, w);
    for (let i = 0; i < 9; i++) { const r = 240 * (1 - i / 9); k.save(); k.translate(c, c); k.rotate(t * (0.6 + i * 0.25) * (i % 2 ? 1 : -1)); k.strokeStyle = i % 2 ? `rgba(63,214,90,${0.45 + 0.4 * power})` : `rgba(30,138,54,${0.5 + 0.4 * power})`; k.lineWidth = 22 - i * 1.6; k.setLineDash([r * 1.3, r * 0.5]); k.beginPath(); k.arc(0, 0, r, 0, Math.PI * 2); k.stroke(); k.restore(); }
    if (demon > 0) { k.save(); k.globalAlpha = demon; k.translate(c, c + 40); k.scale(1 + demon * 0.25, 1 + demon * 0.25); k.fillStyle = '#120604'; k.beginPath(); k.moveTo(-110, 140); k.quadraticCurveTo(-120, -10, -60, -50); k.lineTo(-100, -150); k.lineTo(-30, -70); k.quadraticCurveTo(0, -84, 30, -70); k.lineTo(100, -150); k.lineTo(60, -50); k.quadraticCurveTo(120, -10, 110, 140); k.fill(); k.fillStyle = '#ffd23a'; k.beginPath(); k.moveTo(-40, -20); k.lineTo(-12, -8); k.lineTo(-40, 0); k.fill(); k.beginPath(); k.moveTo(40, -20); k.lineTo(12, -8); k.lineTo(40, 0); k.fill(); k.restore(); }
    const gr = k.createRadialGradient(c, c, 0, c, c, 170); gr.addColorStop(0, `rgba(244,255,224,${0.55 * power})`); gr.addColorStop(1, 'rgba(155,255,106,0)'); k.fillStyle = gr; k.fillRect(0, 0, w, w); swirl.tex.needsUpdate = true; }
  function drawScreen(t) { const k = scr.canvas.getContext('2d'); k.fillStyle = '#16241c'; k.fillRect(0, 0, 256, 128); k.strokeStyle = '#9bff6a'; k.lineWidth = 4; k.beginPath(); for (let x = 0; x < 256; x += 8) k.lineTo(x, 64 - Math.sin(t * 5 + x / 18) * 40 * power); k.stroke(); scr.tex.needsUpdate = true; }
  return { scene: S, split: ['#d8ffb0', '#2a2a4a'], tint: '#fbfff4', refs: { portal: P },
    setPower(p, d) { power = p; demon = d; },
    update(t) { drawSwirl(t); drawScreen(t); pL.intensity = 1.5 + 4.5 * power + Math.sin(t * 17) * 0.4 * power; rimGlow.material.opacity = 0.2 + 0.4 * power; rimGlow.scale.setScalar(6 + 3 * power); caps.forEach((c, i) => c.material.opacity = 0.4 + 0.5 * power * (0.8 + 0.2 * Math.sin(t * 13 + i))); leds.forEach((l, i) => l.visible = ((Math.floor(t * 4) + i) % 2) === 0 || i === 2); sparks.material.opacity = Math.max(0, power - 0.5) * 1.4; sparks.userData.update(t); dust.userData.update(t); } };
}

// ================================================================ BALCONY at dusk over a Latverian town
export function balcony() {
  const B = base({ sky: ['#3b2e6e', '#e7a27a'], fog: '#8a6a9a', near: 30, far: 160, hemi: ['#c8a8e8', '#3a2a4a', 0.95], key: ['#ffc890', 1.25, [12, 8, -10]], shadowBox: 12 });
  const S = B.scene, g = new THREE.Group(); S.add(g); stars(S, 160, 14, 150, 0.35);
  const moon = disc(S, '#ffe2b0', 4, -24, 30, -120, 6);
  // stone floor + back wall pieces
  const stT = canvasTex(256, 256, (k) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { k.fillStyle = ['#8a809e', '#7e7494', '#857b99'][(i + j) % 3]; k.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } }); stT.tex.wrapS = stT.tex.wrapT = THREE.RepeatWrapping; stT.tex.repeat.set(8, 4);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(24, 10), new THREE.MeshLambertMaterial({ map: stT.tex })); fl.rotation.x = -Math.PI / 2; fl.position.z = 0.5; fl.receiveShadow = true; g.add(fl); box(g, '#6a6080', 24, 0.6, 10, 0, -0.6, 0.5);
  // balustrade along the back edge (z = -3)
  box(g, '#b9b0c4', 22, 0.18, 0.5, 0, 1.0, -3.2); box(g, '#8f86a0', 22, 0.12, 0.6, 0, 0, -3.2); for (let i = 0; i < 44; i++) { const x = -10.75 + i * 0.5; cyl(g, '#b9b0c4', 0.09, 0.13, 0.5, x, 0.1, -3.2, 6); cyl(g, '#b9b0c4', 0.13, 0.09, 0.4, x, 0.6, -3.2, 6); }
  for (const x of [-11, -5.5, 5.5, 11]) { box(g, '#a49ab4', 0.7, 1.3, 0.7, x, 0, -3.2); box(g, '#b9b0c4', 0.85, 0.15, 0.85, x, 1.3, -3.2); ico(g, '#b9b0c4', 0.25, x, 1.62, -3.2); }
  // planters with flowers
  for (const x of [-4, 4]) { box(g, '#7a5a8a', 0.9, 0.5, 0.5, x, 0, -2.6); for (let i = 0; i < 5; i++) ico(g, ['#e2607a', '#f2c14e', '#e88aa8'][i % 3], 0.12, x - 0.32 + i * 0.16, 0.6, -2.6); }
  // town below: houses with lit windows on terraced hills, castle towers, mountains
  const town = new THREE.Group(); town.position.set(0, -10, -30); S.add(town);
  for (let i = 0; i < 46; i++) { const x = (hash(i, 51) - 0.5) * 70, z = -hash(i, 52) * 25, h = 2 + hash(i, 53) * 3; house(town, x, z, { w: 2.2, h, d: 2.2, c: '#5a4a7a', roof: '#3a2e5a', lit: hash(i, 54) > 0.4 ? 1 : 0.1, win: '#ffd27a' }); }
  ground(town, '#3a2e52', 160, 80, 0); for (const [x, h] of [[-14, 12], [-10, 9], [-6, 14]]) { box(town, '#2a2246', 2.2, h, 2.2, x, 0, -14); cone(town, '#2a2246', 1.7, 2.6, x, h, -14, 4); box(town, '#ffd27a', 0.4, 0.6, 0.05, x, h * 0.7, -12.88, 0, { cast: false, emissive: '#ffb050', ei: 1.2 }); }
  for (let i = 0; i < 9; i++) hill(S, -90 + i * 22, -110 - hash(i, 61) * 30, 22 + hash(i, 62) * 10, 26 + hash(i, 63) * 22, i % 2 ? '#5b4a86' : '#47396e');
  // hanging lanterns + foreground pillar (occluder)
  const lamps = [lantern(g, 7.6, 3.3, -1.6, { intensity: 1.6, dist: 7 }), lantern(g, -7.6, 3.3, -1.6, { intensity: 1.6, dist: 7 })];
  box(g, '#5e5470', 1.0, 9, 1.0, -7.4, 0, 2.6); box(g, '#4a4060', 1.1, 0.3, 1.1, -7.4, 0, 2.6);
  const glowTown = glowSprite('#ffb070', 60, 0.18); glowTown.position.set(0, -6, -45); S.add(glowTown);
  const motesB = motes(S, { n: 70, box: [16, 5, 8], center: [0, 2.5, -1], color: '#ffd8b0', size: 0.04, rise: 0.04, seed: 41, opacity: 0.5 });
  return { scene: S, split: ['#ffb070', '#4a3a8a'], tint: '#fff2f0', refs: {},
    update(t) { lamps.forEach((l, i) => { l.group.rotation.z = Math.sin(t * 1.1 + i) * 0.05; l.light.intensity = 1.6 * (0.9 + 0.1 * Math.sin(t * 7 + i)); }); motesB.userData.update(t); } };
}
export const SETS3D = { cosmos, village, tent, throneHall, lab, balcony };
