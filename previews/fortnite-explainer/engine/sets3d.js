// sets3d.js — Fortnite fan-history sets on the spidey-theory world.js kit (low-poly, flat-shaded, soft shadows, glow, particles).
// Original generic designs: an island, a flying blue bus with a balloon, a purple storm wall, a black hole, a concert stage.
// Each builder returns { scene, update(t, state), refs, split }.
import { THREE, mat, box, cyl, cone, ico, ground, barrel, crate, lantern, glowSprite, lightShaft, house, hill, skyDome, disc, motes, smokeColumn, hash, blob, bunting, water, waves, cloud, sunRays } from './world.js';

const clampU = x => Math.max(0, Math.min(1, x));
function base({ sky, fog, near = 40, far = 260, hemi, key, shadowBox = 30 }) {
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(fog, near, far); scene.background = new THREE.Color(fog);
  skyDome(scene, sky[0], sky[1], 300); scene.add(new THREE.HemisphereLight(hemi[0], hemi[1], hemi[2]));
  const k = new THREE.DirectionalLight(key[0], key[1]); k.position.set(...key[2]); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.radius = 5; k.shadow.bias = -0.0006;
  Object.assign(k.shadow.camera, { left: -shadowBox, right: shadowBox, top: shadowBox, bottom: -shadowBox, near: 1, far: 160 }); scene.add(k); scene.add(k.target); return { scene, key: k };
}
function stars(scene, n, seed, r = 280, minPh = 0.1) { const a = []; for (let i = 0; i < n; i++) { const th = hash(i, seed) * Math.PI * 2, ph = minPh + hash(i, seed + 1) * (1.5 - minPh); a.push(Math.cos(th) * Math.cos(ph) * r, Math.sin(ph) * r, Math.sin(th) * Math.cos(ph) * r); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); const p = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#fff6dc', size: 0.9, fog: false, transparent: true, opacity: 0.9 })); scene.add(p); return p; }
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; if (draw) draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { tex: t, canvas: c }; };
function tree(g, x, z, h = 3, kind = 0) { cyl(g, '#6a4a30', 0.14, 0.2, h * 0.4, x, 0, z, 6); if (kind) { for (let i = 0; i < 3; i++) cone(g, i % 2 ? '#3f8a4a' : '#4f9a52', h * (0.36 - i * 0.08), h * 0.4, x, h * (0.3 + i * 0.22), z, 7); } else { ico(g, '#4f9a4a', h * 0.34, x, h * 0.62, z).scale.set(1, 0.9, 1); ico(g, '#64ac56', h * 0.24, x + h * 0.14, h * 0.8, z + 0.2); } }

// generic flying blue bus hanging under a hot-air balloon (no logos)
export function flyingBus() {
  const b = new THREE.Group(); const bus = new THREE.Group(); b.add(bus);
  box(bus, '#3a7ad8', 6.4, 2.2, 2.4, 0, 0.5, 0); box(bus, '#2f62b0', 6.5, 0.5, 2.45, 0, 0.5, 0); box(bus, '#e8eef6', 6.42, 0.18, 2.42, 0, 1.9, 0); box(bus, '#3a7ad8', 6.0, 0.35, 2.2, 0, 2.7, 0);
  for (let i = 0; i < 5; i++) for (const z of [-1.21, 1.21]) box(bus, '#bfe4ff', 0.9, 0.7, 0.04, -2.3 + i * 1.15, 1.6, z, 0, { cast: false, emissive: '#3a6a8a', ei: 0.4 });
  box(bus, '#bfe4ff', 0.04, 0.8, 1.8, 3.22, 1.55, 0, 0, { cast: false }); for (const z of [-0.8, 0.8]) { const l = ico(bus, '#fff2b0', 0.16, 3.25, 0.95, z, { material: mat('#fff2b0', { emissive: '#ffd060', ei: 1 }) }); }
  for (const x of [-2.2, 2.2]) for (const z of [-1.25, 1.25]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.32, 10), mat('#26262c')); w.rotation.x = Math.PI / 2; w.position.set(x, 0.5, z); bus.add(w); }
  box(bus, '#c84a3a', 0.25, 0.25, 2.5, -3.28, 0.75, 0);
  // balloon + ropes + thrusters
  const bal = new THREE.Group(); b.add(bal); const env = new THREE.Mesh(new THREE.IcosahedronGeometry(3.4, 1), mat('#e8eef6')); env.scale.set(1, 1.15, 1); env.position.y = 9.2; env.castShadow = true; bal.add(env);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const st = new THREE.Mesh(new THREE.BoxGeometry(0.5, 7.4, 0.12), mat(i % 2 ? '#3a7ad8' : '#e8eef6')); st.position.set(Math.cos(a) * 3.1, 9.2, Math.sin(a) * 3.1); st.lookAt(0, 9.2, 0); bal.add(st); }
  for (const [x, z] of [[-2.6, -1], [2.6, -1], [-2.6, 1], [2.6, 1]]) { const len = Math.hypot(x * 0.6, 4.6); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, len, 4), mat('#3a2a20')); r.position.set(x * 0.7, 5.3, z * 0.8); r.rotation.z = Math.atan2(x * 0.4, 4.6); bus.add(r); }
  const fl = []; for (const x of [-3.6]) { const th = glowSprite('#7ad8ff', 2.4, 0.8); th.position.set(x, 1.0, 0); bus.add(th); fl.push(th); }
  b.userData.update = (t) => { bal.rotation.z = Math.sin(t * 1.1) * 0.04; bus.rotation.z = Math.sin(t * 1.1 - 0.4) * 0.05; bus.position.y = Math.sin(t * 1.7) * 0.15; fl.forEach(s => s.scale.setScalar(2.2 + Math.sin(t * 23) * 0.3)); };
  return b;
}

// ================================================================ ISLAND (day | dusk): terrain, beach, town, trees, lake, mountain; bus, storm, rift
export function island(variant = 'day') {
  const dusk = variant === 'dusk';
  const B = dusk ? base({ sky: ['#2a2060', '#f08a5a'], fog: '#8a5a7a', near: 60, far: 320, hemi: ['#c8a0d8', '#3a2a3a', 0.85], key: ['#ffb070', 1.3, [-40, 30, -60]], shadowBox: 40 })
    : base({ sky: ['#4a9ae0', '#cfe8f6'], fog: '#bcdcee', near: 120, far: 520, hemi: ['#d8ecff', '#7a6a40', 1.15], key: ['#fff2d8', 1.7, [40, 60, 30]], shadowBox: 40 });
  const S = B.scene, g = new THREE.Group(); S.add(g); if (dusk) stars(S, 220, 7, 290, 0.45);
  const sea = water(S, { c: dusk ? '#3a3a6a' : '#3f9ad0', y: -1.2, w: 700, d: 700, seg: 70 });
  // terrain: displaced disc, flat (y=0) inside r<18 so actors stand on level ground
  const geo = new THREE.CircleGeometry(80, 64, 0, Math.PI * 2); geo.rotateX(-Math.PI / 2); const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), r = Math.hypot(x, z); let y = r < 18 ? 0 : Math.max(0, (Math.sin(x * 0.11) + Math.cos(z * 0.09)) * 2.2 * Math.min(1, (r - 18) / 14)); if (r > 66) y = -1.4 * (r - 66) / 14; pos.setY(i, y); }
  geo.computeVertexNormals(); const terr = new THREE.Mesh(geo, mat(dusk ? '#5a7a4a' : '#7ab85a')); terr.receiveShadow = true; g.add(terr);
  const beach = new THREE.Mesh(new THREE.RingGeometry(68, 82, 48), mat('#ecd29a')); beach.rotation.x = -Math.PI / 2; beach.position.y = -0.9; g.add(beach);
  // central plaza + paths
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(9, 24), mat('#c8b894')); plaza.rotation.x = -Math.PI / 2; plaza.position.y = 0.02; plaza.receiveShadow = true; g.add(plaza);
  for (const a of [0.3, 2.2, 4.1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 40), mat('#c8b894')); p.rotation.set(-Math.PI / 2, 0, a); p.position.set(Math.sin(a) * 24, 0.015, Math.cos(a) * 24); g.add(p); }
  const BASE_N = g.children.length;   // terrain, beach, plaza, paths stay put; everything after pops in for the rebuild time-lapse
  // town ring of houses, a clock tower, fountain, benches, barrels, crates, fences, bunting
  const hc = ['#e8dcc2', '#f0c8a0', '#c8d8e8', '#e8e0a8', '#d8b8c8'], rc = ['#c84a3a', '#3a6aa8', '#4a8a4a', '#8a4a8a', '#d8902a'];
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.2, r = 14 + (i % 3) * 1.2; house(g, Math.cos(a) * r, Math.sin(a) * r, { w: 3.4, h: 3 + (i % 4) * 0.8, d: 3.2, c: hc[i % 5], roof: rc[i % 5], ry: -a + Math.PI / 2, lit: dusk ? 1 : 0.3 }); }
  box(g, '#e8dcc2', 2.4, 7, 2.4, -1, 0, -11); cone(g, '#c84a3a', 2.1, 2.4, -1, 7, -11, 4).rotation.y = Math.PI / 4; const clk = new THREE.Mesh(new THREE.CircleGeometry(0.8, 24), mat('#f6f0dc')); clk.position.set(-1, 5.6, -9.78); g.add(clk);
  cyl(g, '#b8b0a0', 1.8, 2.0, 0.6, 0, 0, 0, 12); cyl(g, '#5aa8d8', 1.55, 1.55, 0.04, 0, 0.6, 0, 12); cyl(g, '#b8b0a0', 0.25, 0.3, 1.6, 0, 0.6, 0, 8); const spray = glowSprite('#bfe8ff', 1.6, 0.5); spray.position.set(0, 2.4, 0); g.add(spray);
  for (const [x, z, ry] of [[4.5, 3, 0.4], [-4.6, 2.6, -0.5], [3.8, -4.2, 2.6]]) { const bn = new THREE.Group(); box(bn, '#8a5a34', 1.6, 0.1, 0.5, 0, 0.45, 0); box(bn, '#8a5a34', 1.6, 0.5, 0.08, 0, 0.55, -0.22); for (const sx of [-0.7, 0.7]) box(bn, '#3a3a40', 0.08, 0.45, 0.45, sx, 0, 0); bn.position.set(x, 0, z); bn.rotation.y = ry; g.add(bn); }
  barrel(g, 8.6, 6.2); barrel(g, 9.2, 5.6, 0.9); crate(g, 7.8, 7.0, 0.9, 0.3); crate(g, -8.4, 6.4, 1, -0.4); crate(g, -8.0, 7.2, 0.7, 0.2, '#b8864a', 0.6);
  bunting(g, -8, 8, 4.4, -6, ['#f2c14e', '#3a7ad8', '#d8463a', '#6aa84a', '#efe6d0'], 0.8);
  for (let i = 0; i < 9; i++) { const x = -9 + i * 2.2; box(g, '#c8a878', 0.12, 0.9, 0.12, x, 0, 11.5); } box(g, '#c8a878', 18, 0.1, 0.08, 0, 0.75, 11.5); box(g, '#c8a878', 18, 0.1, 0.08, 0, 0.4, 11.5);
  // trees / forest / lake / mountain / dock / lighthouse
  for (let i = 0; i < 90; i++) { const a = hash(i, 3) * Math.PI * 2, r = 22 + hash(i, 4) * 40; const x = Math.cos(a) * r, z = Math.sin(a) * r; if (x > 20 && x < 44 && z > -26 && z < -6) continue; tree(g, x, z, 2.6 + hash(i, 5) * 2.6, i % 3 === 0 ? 1 : 0); }
  const lake = new THREE.Mesh(new THREE.CircleGeometry(11, 24), mat(dusk ? '#4a4a8a' : '#4fa8e0')); lake.rotation.x = -Math.PI / 2; lake.position.set(32, 0.4, -16); lake.scale.set(1, 0.7, 1); g.add(lake);
  for (const [x, z, r, h] of [[-46, -30, 16, 22], [-30, -48, 12, 16], [-56, -10, 10, 13]]) { hill(g, x, z, r, h, dusk ? '#6a6a7a' : '#8a8a8a'); cone(g, '#f4f6f8', r * 0.35, h * 0.32, x, h * 0.68, z, 7, { cast: false }); }
  box(g, '#8a5a34', 3, 0.3, 14, 52, -0.6, 30, 0.8); cyl(g, '#e8e0d0', 1.2, 1.6, 9, 60, -1, 40, 10); cyl(g, '#c84a3a', 1.25, 1.25, 1.5, 60, 4, 40, 10); const beacon = glowSprite('#fff0b0', 6, dusk ? 0.9 : 0.3); beacon.position.set(60, 9.5, 40); g.add(beacon);
  [[-60, 46, -90], [10, 52, -110], [70, 44, -80], [-20, 40, 60]].forEach(([x, y, z], i) => cloud(S, x, y, z, 3 + i * 0.4, dusk ? '#f0b8c8' : '#ffffff'));
  if (!dusk) sunRays(S, 90, 120, -160, { r: 10 });
  else { const m = disc(S, '#ffe2b0', 9, -100, 90, -200, 6); }
  // the bus (animated by shots) and the storm wall (radius from state)
  const bus = flyingBus(); bus.position.set(0, 42, 0); S.add(bus);
  const buildables = g.children.slice(BASE_N).map(o => ({ o, s: o.scale.clone(), th: Math.min(0.92, Math.hypot(o.position.x, o.position.z) / 70 + hash(o.id, 171) * 0.12) }));
  const cracks = new THREE.Group(); g.add(cracks); const crM = new THREE.MeshBasicMaterial({ color: '#ffe0a0', fog: false }); const crackSegs = [];
  for (let r = 0; r < 5; r++) { let x = 0, z = 0, a = r / 5 * Math.PI * 2 + 0.3; for (let i = 0; i < 9; i++) { const L = 3 + hash(r * 9 + i, 172) * 3; a += (hash(r * 9 + i, 173) - 0.5) * 0.9; const nx = x + Math.cos(a) * L, nz = z + Math.sin(a) * L;
    const m = new THREE.Mesh(new THREE.BoxGeometry(L + 0.2, 0.06, 0.35), crM); m.position.set((x + nx) / 2, 0.3 + Math.max(0, Math.hypot(nx, nz) - 18) * 0.05, (z + nz) / 2); m.rotation.y = -a; m.userData.ord = i / 9; cracks.add(m); crackSegs.push(m); x = nx; z = nz; } }
  const crackGlow = glowSprite('#ffb060', 40, 0); crackGlow.position.set(0, 2, 0); cracks.add(crackGlow); cracks.visible = false;
  const stT = canvasTex(512, 256); const stormM = new THREE.MeshBasicMaterial({ map: stT.tex, side: THREE.DoubleSide, fog: false, toneMapped: false });
  const storm = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 64, 1, true), stormM); storm.scale.set(60, 70, 60); storm.position.y = 35; S.add(storm); storm.visible = false;
  const stormRim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 4, 64), new THREE.MeshBasicMaterial({ color: '#e8a8ff', transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, fog: false })); stormRim.rotation.x = Math.PI / 2; S.add(stormRim);
  
  const windP = motes(S, { n: 220, box: [44, 12, 16], center: [0, 5, -14], color: '#e8c8ff', size: 0.09, rise: 0.0, seed: 61, opacity: 0 });
  // rift in the sky (tease): emissive crack panels + glow
  const rift = new THREE.Group(); rift.position.set(-30, 60, -120); S.add(rift); rift.visible = false; const rM = new THREE.MeshBasicMaterial({ color: '#fff6e0', fog: false }); const rifts = [];
  for (let i = 0; i < 9; i++) { const seg = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 10 + hash(i, 71) * 8), rM); seg.position.set(-20 + i * 5, Math.sin(i * 1.7) * 6, 0); seg.rotation.z = (hash(i, 72) - 0.5) * 1.6; rift.add(seg); rifts.push(seg); }
  const riftG = glowSprite('#ffd8a0', 90, 0.6); rift.add(riftG);
  const dust = motes(S, { n: 120, box: [40, 10, 40], center: [0, 4, 0], color: dusk ? '#ffd0b0' : '#fff8e0', size: 0.06, rise: 0.05, seed: 62, opacity: 0.5 });
  // props toggled per shot: floating purple cube, rocket (with trail), Save-the-World style fort walls
  const cube = new THREE.Group(); const cm = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 3), new THREE.MeshLambertMaterial({ color: '#7a3ad8', emissive: '#4a1a9a', emissiveIntensity: 0.8, flatShading: true })); cube.add(cm);
  const cg = glowSprite('#b07aff', 12, 0.55); cube.add(cg); for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.12), new THREE.MeshBasicMaterial({ color: '#e8d0ff', fog: false })); r.position.set(0, -1 + i * 0.4, 1.52); cube.add(r); } S.add(cube); cube.visible = false;
  const rocket = new THREE.Group(); cyl(rocket, '#f2f2f2', 0.9, 0.9, 8, 0, 0, 0, 10); cone(rocket, '#d8463a', 0.9, 2.6, 0, 8, 0, 10); for (let i = 0; i < 4; i++) { const f = box(rocket, '#d8463a', 0.12, 2.2, 1.4, Math.cos(i * Math.PI / 2) * 1.0, 0, Math.sin(i * Math.PI / 2) * 1.0); f.rotation.y = -i * Math.PI / 2; }
  for (let i = 0; i < 3; i++) cyl(rocket, '#3a6aa8', 0.92, 0.92, 0.35, 0, 2 + i * 2, 0, 10, { cast: false }); const flameR = glowSprite('#ffb040', 7, 0.95); flameR.position.y = -1.5; rocket.add(flameR); const smokeR = smokeColumn(S, 0, 0, 0, { n: 10, size: 1.6, rise: -1.2, life: 3, opacity: 0.55, wind: 0.6, seed: 9 }); S.add(rocket); rocket.visible = false;
  const fort = new THREE.Group(); for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.22; const w = box(fort, i % 2 ? '#a8763e' : '#9a6a36', 2.4, 2.6, 0.25, Math.sin(a) * 9, 0, -Math.cos(a) * 9 + 3, -a); for (let k = 0; k < 3; k++) box(fort, '#6a4826', 2.42, 0.1, 0.27, Math.sin(a) * 9, 0.5 + k * 0.8, -Math.cos(a) * 9 + 3, -a, { cast: false }); } box(fort, '#8a8a92', 1.4, 3.6, 1.4, -4, 0, -4); cone(fort, '#5a5a62', 1.1, 1, -4, 3.6, -4, 4); S.add(fort); fort.visible = false;
  function drawStorm(t) { const k = stT.canvas.getContext('2d'); const gr = k.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(40,8,80,0.97)'); gr.addColorStop(1, 'rgba(110,30,180,0.95)'); k.fillStyle = gr; k.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 26; i++) { const x = ((hash(i, 80) * 512 + t * (30 + hash(i, 81) * 50)) % 560) - 24, y = hash(i, 82) * 256; k.strokeStyle = `rgba(230,180,255,${0.25 + 0.3 * hash(i, 83)})`; k.lineWidth = 3 + hash(i, 84) * 6; k.beginPath(); k.moveTo(x, y); k.bezierCurveTo(x + 40, y - 20, x + 80, y + 20, x + 140, y); k.stroke(); }
    const band = k.createLinearGradient(0, 150, 0, 256); band.addColorStop(0, 'rgba(200,140,255,0)'); band.addColorStop(0.7, 'rgba(225,175,255,.75)'); band.addColorStop(1, 'rgba(250,225,255,.95)'); k.fillStyle = band; k.fillRect(0, 150, 512, 106);
    for (let i = 0; i < 40; i++) { const x = (hash(i, 85) * 512 + t * 60) % 512; k.fillStyle = `rgba(255,235,255,${0.2 + 0.3 * hash(i, 86)})`; k.fillRect(x, 0, 2 + hash(i, 87) * 3, 256); }
    for (let i = 0; i < 6; i++) { if (((t * 3 + i * 1.7) % 4) > 0.5) continue; let x = hash(i + Math.floor(t * 3), 88) * 512, y = 0; k.strokeStyle = 'rgba(255,250,255,.95)'; k.lineWidth = 3; k.beginPath(); k.moveTo(x, y); while (y < 200) { y += 18; x += (hash(i, y) - 0.5) * 30; k.lineTo(x, y); } k.stroke(); }
    stT.tex.needsUpdate = true; }
  return { scene: S, split: dusk ? ['#ffb080', '#3a2a7a'] : ['#fff0c8', '#4a6a9a'], bloom: dusk ? 0.3 : 0.1, refs: { bus, storm },
    update(t, st = {}) { waves(sea, t, 0.22); bus.userData.update(t); if (st.bus) { bus.position.set(...st.bus.p); bus.rotation.y = st.bus.ry ?? 0; bus.visible = true; } else bus.visible = !!dusk && false;
      if (dusk && st.busParked) { bus.visible = true; bus.position.set(...st.busParked); bus.rotation.y = 0.5; }
      storm.visible = !!st.storm; stormRim.visible = !!st.storm; windP.material.opacity = 0;
      if (st.storm) { const R = st.storm.r; storm.scale.set(R, 70, R); storm.position.set(st.storm.c[0], 35, st.storm.c[1]); drawStorm(t); stormRim.scale.setScalar(R); stormRim.position.set(st.storm.c[0], 0.3, st.storm.c[1]); windP.material.opacity = 0.7 * (st.storm.wind || 0); windP.userData.update(t * 6); }
      rift.visible = !!st.rift; if (st.rift) { rifts.forEach((s, i) => { s.scale.y = Math.min(1, Math.max(0, (st.rift - i * 0.06) * 2)); }); riftG.material.opacity = 0.3 + 0.5 * st.rift; }
      dust.userData.update(t); spray.material.opacity = 0.4 + 0.15 * Math.sin(t * 5);
      cube.visible = !!st.cube; if (st.cube) { cube.position.set(...st.cube); cube.rotation.set(t * 0.4, t * 0.6, t * 0.2); cg.material.opacity = 0.45 + 0.15 * Math.sin(t * 4); }
      rocket.visible = !!st.rocket; if (st.rocket) { rocket.position.set(...st.rocket.p); rocket.rotation.z = st.rocket.tilt || 0; flameR.visible = !!st.rocket.fire; flameR.scale.setScalar(6 + Math.sin(t * 30) * 1.2); smokeR.update(t); }
      fort.visible = !!st.fort;
      const bk = st.build ?? 1; buildables.forEach(({ o, s: s0, th }) => { const u = clampU((bk - th) / 0.08); const e = u < 1 ? 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2) : 1; o.scale.set(s0.x * e, s0.y * e, s0.z * e); o.visible = u > 0.001; });
      const fl = st.flip || 0; g.rotation.set(0, 0, fl); g.position.set(0, Math.sin(Math.min(Math.PI, Math.abs(fl))) * 14, 0);
      cracks.visible = !!st.crack; if (st.crack) { crackSegs.forEach(m => { const u = clampU((st.crack - m.userData.ord * 0.7) / 0.3); m.scale.set(u, 1, 0.6 + 0.6 * u); m.visible = u > 0; }); crackGlow.material.opacity = 0.5 * st.crack;
        g.position.x = Math.sin(t * 37) * 0.25 * st.crack; g.position.y += Math.sin(t * 29) * 0.15 * st.crack; } } };
}

// ================================================================ BLACK HOLE (the game swallowed): accretion disk, debris spiralling in
export function blackhole() {
  const B = base({ sky: ['#02030c', '#0a0a24'], fog: '#02030c', near: 80, far: 400, hemi: ['#6a5ab8', '#05050a', 0.6], key: ['#ffb070', 0.8, [10, 20, 30]] });
  const S = B.scene; stars(S, 1200, 11, 300, -1.5);
  const core = new THREE.Mesh(new THREE.SphereGeometry(6, 32, 16), new THREE.MeshBasicMaterial({ color: '#000000', fog: false })); core.position.set(0, 4, -30); S.add(core);
  const dT = canvasTex(512, 512); const disk = new THREE.Mesh(new THREE.RingGeometry(6.6, 20, 96, 1), new THREE.MeshBasicMaterial({ map: dT.tex, transparent: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false, fog: false }));
  disk.position.copy(core.position); disk.rotation.x = -1.25; S.add(disk);
  const halo = new THREE.Mesh(new THREE.RingGeometry(6.0, 7.6, 96), new THREE.MeshBasicMaterial({ color: '#ffd8a0', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide })); halo.position.copy(core.position); S.add(halo);
  const big = glowSprite('#ff9a50', 70, 0.35); big.position.copy(core.position); S.add(big); const pur = glowSprite('#7a4ad8', 110, 0.3); pur.position.copy(core.position); S.add(pur);
  // debris: island chunks (rock + grass cap + tiny tree), houses, a small bus; spiral in on log orbits
  const deb = []; for (let i = 0; i < 26; i++) { const d = new THREE.Group(); const s = 0.6 + hash(i, 91) * 1.8; const r = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), mat('#6a5a4a')); d.add(r); const cap = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.9, s * 0.9, s * 0.25, 7), mat('#7ab85a')); cap.position.y = s * 0.6; d.add(cap);
    if (i % 3 === 0) { cone(d, '#4f9a4a', s * 0.5, s * 1.2, 0, s * 0.7, 0, 6); } if (i % 5 === 1) box(d, '#e8dcc2', s, s * 0.9, s, 0, s * 0.7, 0); S.add(d); deb.push({ d, a0: hash(i, 92) * Math.PI * 2, r0: 18 + hash(i, 93) * 26, sp: 0.15 + hash(i, 94) * 0.2, y: (hash(i, 95) - 0.5) * 8 }); }
  const mini = flyingBus(); mini.scale.setScalar(0.35); S.add(mini);
  // cold open: an island slab being torn into the hole, a full-size bus spinning in, rocks flying past camera
  const slab = new THREE.Group(); { const sg = new THREE.CylinderGeometry(9, 5, 3, 14, 1); const top = new THREE.Mesh(sg, mat('#6a5a4a')); top.position.y = -1.5; slab.add(top); const grass = new THREE.Mesh(new THREE.CylinderGeometry(9.05, 9.05, 0.4, 14), mat('#7ab85a')); slab.add(grass);
    const hc = ['#e8dcc2', '#f0c8a0', '#c8d8e8', '#e8e0a8'], rc = ['#c84a3a', '#3a6aa8', '#4a8a4a', '#d8902a']; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; house(slab, Math.cos(a) * 5.2, Math.sin(a) * 5.2, { w: 2.2, h: 2.2 + (i % 3) * 0.6, d: 2, c: hc[i % 4], roof: rc[i % 4], ry: -a + Math.PI / 2, lit: 0.6 }); }
    box(slab, '#e8dcc2', 1.4, 4.6, 1.4, 0, 0.2, 0); cone(slab, '#c84a3a', 1.2, 1.6, 0, 4.8, 0, 4); for (let i = 0; i < 10; i++) { const a = hash(i, 141) * 7, r = 2.5 + hash(i, 142) * 6; tree(slab, Math.cos(a) * r, Math.sin(a) * r, 1.6 + hash(i, 143), i % 2); } }
  S.add(slab); slab.visible = false;
  const chunks = []; for (let i = 0; i < 16; i++) { const c = new THREE.Group(); const s = 0.5 + hash(i, 151) * 1.3; c.add(new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), mat('#6a5a4a'))); const cp = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.85, s * 0.85, s * 0.3, 6), mat('#7ab85a')); cp.position.y = s * 0.55; c.add(cp); if (i % 3 === 0) tree(c, 0, 0, s * 1.6, 1); S.add(c); c.visible = false; chunks.push(c); }
  const bigBus = flyingBus(); S.add(bigBus); bigBus.visible = false;
  const flyers = []; for (let i = 0; i < 22; i++) { const s = 0.25 + hash(i, 161) * 0.9; const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), mat(i % 4 ? '#5a4a3e' : '#7ab85a')); S.add(m); m.visible = false; flyers.push(m); }
  const strands = motes(S, { n: 400, box: [60, 20, 40], center: [0, 4, -30], color: '#ffc890', size: 0.12, rise: 0, seed: 97, opacity: 0.6 });
  function drawDisk(t) { const k = dT.canvas.getContext('2d'); k.clearRect(0, 0, 512, 512); k.save(); k.translate(256, 256);
    for (let i = 0; i < 48; i++) { const r = 70 + hash(i, 98) * 180, a0 = hash(i, 99) * 7 + t * (2.4 - r / 200); k.strokeStyle = `hsla(${20 + hash(i, 100) * 40},100%,${55 + hash(i, 101) * 25}%,${0.35 + hash(i, 102) * 0.5})`; k.lineWidth = 3 + hash(i, 103) * 10; k.beginPath(); k.arc(0, 0, r, a0, a0 + 1 + hash(i, 104) * 2); k.stroke(); }
    k.restore(); dT.tex.needsUpdate = true; }
  return { scene: S, split: ['#ffb070', '#2a1a5a'], refs: { core },
    update(t, st = {}) { const hole = st.hole !== false; [core, disk, halo, big, mini].forEach(o => o.visible = hole); deb.forEach(o => o.d.visible = hole); pur.material.opacity = hole ? 0.3 : 0.5; drawDisk(t); disk.rotation.z = -t * 0.25; halo.material.opacity = 0.75 + 0.15 * Math.sin(t * 3);
      deb.forEach((o, i) => { const life = ((t * o.sp * 0.25 + hash(i, 96)) % 1); const r = o.r0 * (1 - life * 0.85), a = o.a0 + t * o.sp * 3 / Math.max(0.3, r / 20); o.d.position.set(Math.cos(a) * r, 4 + o.y * (1 - life) + Math.sin(a) * r * 0.25, -30 + Math.sin(a) * r * 0.5); o.d.rotation.set(t * 0.7 + i, t * 0.5 + i, 0); o.d.scale.setScalar(1 - life * 0.7); });
      const ml = (t * 0.06) % 1; const mr = 30 * (1 - ml * 0.8), ma = 2 + t * 0.2; mini.position.set(Math.cos(ma) * mr, 6 + Math.sin(ma) * 4, -30 + Math.sin(ma) * mr * 0.5); mini.rotation.set(t * 0.3, t * 0.6, t * 0.2); mini.userData.update(t);
      strands.userData.update(t); strands.rotation.y = t * 0.3;
      if (st.hum !== undefined && hole) { const p = 1 + st.hum * 0.12 * Math.sin(t * 14); halo.scale.setScalar(p); big.scale.setScalar(70 * p); } else { halo.scale.setScalar(1); big.scale.setScalar(70); }
      const C = core.position; const rip = st.rip; slab.visible = !!rip; chunks.forEach(c => c.visible = !!rip);
      if (rip) { const k = rip.k, e = k * k; const p0 = rip.p0 || [0, 0, 12]; const p = p0.map((v, i) => v + (C.getComponent(i) - v) * e);
        slab.position.set(...p); slab.rotation.set(0.5 + k * 1.4, t * 0.4 + k * 2, 0.3 * Math.sin(t)); const sq = Math.max(0.05, 1 - e * 0.9); slab.scale.set(sq, sq, sq * (1 + k * 2.2));
        chunks.forEach((c, i) => { const lag = clampU(k * 1.6 - hash(i, 152) * 0.6); const off = [Math.cos(i * 2.3) * 9, Math.sin(i * 1.7) * 3, Math.sin(i * 2.3) * 9]; const q = [p[0] + off[0], p[1] + off[1], p[2] + off[2]];
          c.position.set(...q.map((v, j) => v + (C.getComponent(j) - v) * lag * lag)); c.rotation.set(t * 2 + i, t * 1.5 + i, 0); c.scale.setScalar(Math.max(0.05, 1 - lag * 0.95)); c.visible = lag < 0.98; }); }
      bigBus.visible = !!st.bus; if (st.bus) { bigBus.position.set(...st.bus.p); bigBus.rotation.set(st.bus.r[0], st.bus.r[1], st.bus.r[2]); bigBus.scale.setScalar(st.bus.s || 1); bigBus.userData.update(t); }
      flyers.forEach(m => m.visible = !!st.fly); if (st.fly) { const cp = st.fly.cam; flyers.forEach((m, i) => { const life = (t * (0.55 + hash(i, 162) * 0.5) + hash(i, 163)) % 1; const a = [C.x + (hash(i, 164) - 0.5) * 14, C.y + (hash(i, 165) - 0.5) * 8, C.z + 6];
        const b = [cp[0] + (hash(i, 166) - 0.5) * 10, cp[1] + (hash(i, 167) - 0.5) * 7, cp[2] + 4]; const e = life * life; m.position.set(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e); m.rotation.set(t * 3 + i, t * 2 + i, 0); }); } } };
}

// ================================================================ CONCERT: island-beach stage at night, LED wall, light towers, lasers, fireworks
export function concert() {
  const B = base({ sky: ['#0a0a2a', '#3a1a5a'], fog: '#140a2a', near: 40, far: 240, hemi: ['#8a6ad8', '#1a0a2a', 0.8], key: ['#c8a0ff', 0.6, [-20, 30, 20]], shadowBox: 30 });
  const S = B.scene, g = new THREE.Group(); S.add(g); stars(S, 500, 13, 280, 0.15);
  ground(g, '#2a2a3a', 200, 200); const sand = new THREE.Mesh(new THREE.CircleGeometry(40, 32), mat('#4a3a5a')); sand.rotation.x = -Math.PI / 2; sand.position.y = 0.01; sand.receiveShadow = true; g.add(sand);
  // stage
  box(g, '#1e1e2a', 22, 1.6, 9, 0, 0, -14); box(g, '#ff4fa8', 22.2, 0.15, 9.2, 0, 1.6, -14, 0, { emissive: '#ff4fa8', ei: 0.8 }); for (let i = 0; i < 6; i++) box(g, '#2a2a3a', 3, 0.2, 1.2, -7.5 + i * 3, 0, -9.2, 0, { cast: false });
  const led = canvasTex(512, 256); const ledM = new THREE.MeshBasicMaterial({ map: led.tex, fog: false }); const wall = new THREE.Mesh(new THREE.PlaneGeometry(20, 10), ledM); wall.position.set(0, 7.2, -18.4); g.add(wall); box(g, '#14141e', 21, 11, 0.6, 0, 1.6, -18.9);
  // light towers with moving beams
  const beams = []; for (const x of [-13, 13]) { for (let k = 0; k < 4; k++) box(g, '#3a3a4a', 0.2, 14, 0.2, x + (k % 2 ? 0.8 : -0.8), 0, -12 + (k > 1 ? 0.8 : -0.8)); box(g, '#3a3a4a', 2, 0.3, 2, x, 14, -12);
    for (let j = 0; j < 3; j++) { const bm = lightShaft(g, x, 14, -12, { w: 1.6, h: 26, color: ['#5af0ff', '#ff4fa8', '#f2d23c'][j], opacity: 0.16 }); beams.push({ bm, x, j }); const s = glowSprite(['#5af0ff', '#ff4fa8', '#f2d23c'][j], 2.4, 0.9); s.position.set(x - 0.6 + j * 0.6, 13.8, -11.2); g.add(s); } }
  // speaker stacks, crates, cables, crowd barrier
  for (const x of [-10, 10]) for (let i = 0; i < 3; i++) { box(g, '#1a1a22', 2, 1.4, 1.6, x, 1.6 + i * 1.4, -11); cyl(g, '#3a3a48', 0.45, 0.45, 0.05, x, 2.3 + i * 1.4, -10.18, 12).rotation.x = Math.PI / 2; }
  for (let i = 0; i < 18; i++) box(g, '#5a5a6a', 1.2, 1.1, 0.3, -10.2 + i * 1.2, 0, -7.6);
  const lasers = []; for (let i = 0; i < 8; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 60), new THREE.MeshBasicMaterial({ color: i % 2 ? '#5af0ff' : '#8aff6a', transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, fog: false })); l.position.set(0, 2.4, -16); g.add(l); lasers.push(l); }
  const fw = []; for (let i = 0; i < 6; i++) { const s = glowSprite(['#ff4fa8', '#5af0ff', '#f2d23c', '#8aff6a'][i % 4], 1, 0); S.add(s); fw.push(s); }
  const confetti = motes(S, { n: 260, box: [30, 16, 20], center: [0, 8, -6], color: '#ffe0f0', size: 0.12, rise: -0.6, seed: 111, opacity: 0.8 });
  function drawLed(t) { const k = led.canvas.getContext('2d'); for (let y = 0; y < 16; y++) for (let x = 0; x < 32; x++) { const v = Math.sin(x * 0.4 + t * 3) + Math.cos(y * 0.5 - t * 2) + Math.sin((x + y) * 0.25 + t); k.fillStyle = `hsl(${(200 + v * 60 + t * 30) % 360},90%,${30 + 25 * (v + 3) / 6}%)`; k.fillRect(x * 16, y * 16, 15, 15); } led.tex.needsUpdate = true; }
  return { scene: S, split: ['#ff8ad8', '#2a1a6a'], refs: {},
    update(t) { drawLed(t); beams.forEach(({ bm, x, j }) => { bm.rotation.z = Math.sin(t * 0.9 + j * 2 + x) * 0.6; bm.rotation.y = Math.cos(t * 0.7 + j) * 0.5; });
      lasers.forEach((l, i) => { l.rotation.y = Math.sin(t * 1.3 + i) * 0.7; l.rotation.x = -0.15 + Math.cos(t * 1.1 + i * 0.7) * 0.12; });
      fw.forEach((s, i) => { const ph = ((t * 0.5 + i / 6) % 1); s.position.set(-16 + i * 6.5, 12 + ph * 14, -24); s.scale.setScalar(2 + ph * 16); s.material.opacity = ph > 0.55 ? (1 - ph) * 1.6 : 0.05; });
      confetti.userData.update(t); } };
}
// ================================================================ STUDIO: the host's explainer stage (neon hex backdrop, desk, monitors, LED floor ring)
export function studio() {
  const B = base({ sky: ['#0e1430', '#1a2050'], fog: '#0e1430', near: 20, far: 80, hemi: ['#a8b8ff', '#20162a', 0.9], key: ['#fff0e0', 1.1, [6, 10, 10]], shadowBox: 10 });
  const S = B.scene, g = new THREE.Group(); S.add(g);
  const hexT = canvasTex(512, 256, (k) => { k.fillStyle = '#16204a'; k.fillRect(0, 0, 512, 256); k.strokeStyle = 'rgba(90,240,255,.35)'; k.lineWidth = 3; for (let y = 0; y < 9; y++) for (let x = 0; x < 18; x++) { const cx = x * 30 + (y % 2) * 15, cy = y * 30; k.beginPath(); for (let i = 0; i < 6; i++) k.lineTo(cx + Math.cos(i * Math.PI / 3) * 14, cy + Math.sin(i * Math.PI / 3) * 14); k.closePath(); k.stroke(); } });
  const back = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 10, 40, 1, true, Math.PI * 0.75, Math.PI * 0.5), new THREE.MeshBasicMaterial({ map: hexT.tex, side: THREE.BackSide })); back.position.set(0, 5, 4); g.add(back);
  const fl = new THREE.Mesh(new THREE.CircleGeometry(14, 48), mat('#1a1e3a')); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  const ring = new THREE.Mesh(new THREE.RingGeometry(3.2, 3.45, 64), new THREE.MeshBasicMaterial({ color: '#5af0ff', fog: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.02; g.add(ring);
  const ring2 = new THREE.Mesh(new THREE.RingGeometry(5.2, 5.3, 64), new THREE.MeshBasicMaterial({ color: '#ff4fa8', fog: false })); ring2.rotation.x = -Math.PI / 2; ring2.position.y = 0.02; g.add(ring2);
  // monitors showing a tiny island map + a bar chart (canvas)
  const monT = canvasTex(512, 288); const mons = []; for (const [x, ry] of [[-5.2, 0.45], [0, 0], [5.2, -0.45]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.4), new THREE.MeshBasicMaterial({ map: monT.tex })); m.position.set(x, 3.6, -7.6 + Math.abs(x) * 0.35); m.rotation.y = ry; g.add(m); box(g, '#0a0c18', 4.4, 2.6, 0.12, x, 2.3, -7.7 + Math.abs(x) * 0.35, ry); mons.push(m); }
  box(g, '#2a2e52', 3.6, 1.0, 1.2, 3.8, 0, -2.6); box(g, '#5af0ff', 3.62, 0.06, 1.22, 3.8, 1.0, -2.6, 0, { emissive: '#5af0ff', ei: 1 }); for (const x of [-9, 9]) { const sp = lightShaft(g, x * 0.6, 10, -3, { w: 2.2, h: 11, color: x < 0 ? '#5af0ff' : '#ff4fa8', opacity: 0.1, rz: x < 0 ? -0.3 : 0.3 }); }
  const dust = motes(S, { n: 100, box: [16, 7, 10], center: [0, 3, -2], color: '#c8e8ff', size: 0.04, rise: 0.06, seed: 121, opacity: 0.5 });
  function drawMon(t) { const k = monT.canvas.getContext('2d'); k.fillStyle = '#0e1836'; k.fillRect(0, 0, 512, 288); k.fillStyle = '#3f9ad0'; k.fillRect(0, 0, 256, 288); k.fillStyle = '#7ab85a'; k.beginPath(); k.ellipse(128, 150, 90 + Math.sin(t) * 2, 80, 0, 0, 7); k.fill(); k.fillStyle = '#ecd29a'; k.lineWidth = 8; k.strokeStyle = '#ecd29a'; k.stroke();
    k.strokeStyle = '#b07aff'; k.lineWidth = 6; k.beginPath(); k.arc(128, 150, 60 + 20 * Math.sin(t * 0.7), 0, 7); k.stroke(); for (let i = 0; i < 6; i++) { const h = 40 + 30 * Math.abs(Math.sin(t * 0.8 + i)); k.fillStyle = ['#5af0ff', '#ff4fa8', '#f2d23c'][i % 3]; k.fillRect(280 + i * 36, 250 - h * 2, 26, h * 2); } monT.tex.needsUpdate = true; }
  return { scene: S, split: ['#ffb0d8', '#1a2a7a'], bloom: 0.25, refs: {}, update(t) { drawMon(t); ring.rotation.z = t * 0.2; dust.userData.update(t); } };
}
export const SETS3D = { studio, islandDay: () => island('day'), islandDusk: () => island('dusk'), blackhole, concert };
