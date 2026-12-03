// ocean.js: Log #001 dioramas. It's an original low-poly sea at micro scale. Colours are picked to separate cleanly into the riso inks.
// State (all optional):
// - jelly {p, pulse, sink 0..1, fold 0..1 (bell -> blob), scale}
// - speck {p}
// - polyp 0..1 (grow)
// - buds 0..1 (baby jellies leaving)
// - fish 0..1 (shadow pass)
// - floor (bool)
import { THREE, mat, glowSprite, motes, hash } from './world.js';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
function bellGeo(r) { const g = new THREE.SphereGeometry(r, 28, 12, 0, Math.PI * 2, 0, Math.PI * 0.52); return g; }
function makeJelly(r = 2.5, o = {}) {
  const j = new THREE.Group(); const bellM = new THREE.MeshLambertMaterial({ color: o.color || '#FFC4E2', emissive: '#7A2050', emissiveIntensity: 0.25, transparent: true, opacity: 0.82, side: THREE.DoubleSide, depthWrite: false });
  const bell = new THREE.Mesh(bellGeo(r), bellM); j.add(bell);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.99, r * 0.045, 6, 40), mat('#FF7AC4')); rim.rotation.x = Math.PI / 2; rim.position.y = -r * 0.06; j.add(rim);
  const gut = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.22, r * 0.3, r * 0.7, 10), mat('#FF48B0', { emissive: '#8a1050', ei: 0.4 })); gut.position.y = r * 0.25; j.add(gut);
  for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(r * 0.08, r * 0.06, r * 1.8), mat('#FF48B0')); c.position.y = r * 0.62; c.rotation.y = i * Math.PI / 4; j.add(c); }
  const NT = o.tentacles ?? 48, seg = 8; const pos = new Float32Array(NT * seg * 2 * 3); const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const tent = new THREE.LineSegments(tg, new THREE.LineBasicMaterial({ color: '#FFE6F2', transparent: true, opacity: 0.9 })); j.add(tent);
  j.userData = { bell, rim, gut, tent, r, NT, seg, pos,
    update(t, pulse = 1) { const ph = t * 2.4; const p = Math.sin(ph) * 0.12 * pulse; bell.scale.set(1 - p, 1 + p * 1.2, 1 - p); rim.scale.set(1 - p, 1 - p, 1); let k = 0;
      for (let i = 0; i < NT; i++) { const a = i / NT * Math.PI * 2; let x = Math.cos(a) * r * (1 - p), z = Math.sin(a) * r * (1 - p), y = -r * 0.06; const L = r * (0.9 + 0.5 * hash(i, 3));
        for (let s = 0; s < seg; s++) { const u = (s + 1) / seg; const nx = Math.cos(a) * r * (1 - p) * (1 - u * 0.25) + Math.sin(t * 1.7 + i + u * 3) * 0.18 * u, ny = -r * 0.06 - L * u * (0.85 + 0.15 * Math.cos(ph - u * 2)), nz = Math.sin(a) * r * (1 - p) * (1 - u * 0.25) + Math.cos(t * 1.3 + i * 0.7 + u * 3) * 0.18 * u;
          pos[k++] = x; pos[k++] = y; pos[k++] = z; pos[k++] = nx; pos[k++] = ny; pos[k++] = nz; x = nx; y = ny; z = nz; } }
      tg.attributes.position.needsUpdate = true; } };
  return j;
}
function ocean() {
  const S = new THREE.Scene(); const bg = new THREE.Color('#0F6E84'); S.background = bg; S.fog = new THREE.Fog('#137C90', 14, 60);
  // gradient dome (light from above)
  const dg = new THREE.SphereGeometry(120, 24, 16); const cols = []; const P = dg.attributes.position; const top = new THREE.Color('#7FE0E6'), mid = new THREE.Color('#1593A8'), bot = new THREE.Color('#0B3A5A');
  for (let i = 0; i < P.count; i++) { const k = P.getY(i) / 120; const c = k > 0 ? mid.clone().lerp(top, Math.pow(k, 0.8)) : mid.clone().lerp(bot, Math.pow(-k, 0.6)); cols.push(c.r, c.g, c.b); }
  dg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); S.add(new THREE.Mesh(dg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false })));
  S.add(new THREE.HemisphereLight('#E8FFFF', '#204860', 1.2)); const key = new THREE.DirectionalLight('#FFF6E0', 1.6); key.position.set(4, 30, 8); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6;
  Object.assign(key.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 80 }); key.target.position.set(0, -6, 0); S.add(key, key.target);
  // light shafts from the surface
  const beamC = document.createElement('canvas'); beamC.width = 64; beamC.height = 256; { const k = beamC.getContext('2d'); const gx = k.createLinearGradient(0, 0, 64, 0); gx.addColorStop(0, 'rgba(255,255,255,0)'); gx.addColorStop(0.5, 'rgba(255,255,255,1)'); gx.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = gx; k.fillRect(0, 0, 64, 256);
    k.globalCompositeOperation = 'destination-in'; const gy = k.createLinearGradient(0, 0, 0, 256); gy.addColorStop(0, 'rgba(0,0,0,1)'); gy.addColorStop(1, 'rgba(0,0,0,0)'); k.fillStyle = gy; k.fillRect(0, 0, 64, 256); }
  const beamT = new THREE.CanvasTexture(beamC); const shafts = []; for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4 + hash(i, 1) * 3, 34), new THREE.MeshBasicMaterial({ map: beamT, color: '#F2FFF6', transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
    m.position.set(-16 + i * 4, 6, -10 - hash(i, 2) * 10); m.rotation.z = 0.22; S.add(m); shafts.push(m); }
  const ringC = document.createElement('canvas'); ringC.width = ringC.height = 64; { const k = ringC.getContext('2d'); k.strokeStyle = '#fff'; k.lineWidth = 5; k.beginPath(); k.arc(32, 32, 24, 0, 7); k.stroke(); k.fillStyle = '#fff'; k.beginPath(); k.arc(24, 22, 6, 0, 7); k.fill(); }
  const NB = 90; const bubG = new THREE.BufferGeometry(); bubG.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(NB * 3), 3)); const bubbles = new THREE.Points(bubG, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(ringC), size: 0.22, transparent: true, opacity: 0.9, depthWrite: false, color: '#F4FFFF' })); S.add(bubbles);
  const snow = motes(S, { n: 520, box: [40, 30, 30], center: [0, 2, -4], color: '#F6FFF8', size: 0.06, rise: -0.12, seed: 5, opacity: 0.85 });
  // the speck (a sand grain Mote clings to)
  const speck = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), mat('#F2C46A')); speck.castShadow = true; S.add(speck); speck.visible = false;
  // jellies: the hero + baby buds
  const jelly = makeJelly(2.5); S.add(jelly); const babies = []; for (let i = 0; i < 6; i++) { const b = makeJelly(0.42, { tentacles: 16, color: '#FFD6EA' }); S.add(b); b.visible = false; babies.push(b); }
  const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 1), mat('#FF7AC4', { emissive: '#7a1a4a', ei: 0.3 })); { const p = blob.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const f = 0.8 + 0.35 * hash(i, 9); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * 0.7, p.getZ(i) * f); } blob.geometry.computeVertexNormals(); } blob.castShadow = true; S.add(blob); blob.visible = false;
  // seafloor diorama: sand, pebbles, rocks, a sponge, sea-grass blades
  const floor = new THREE.Group(); S.add(floor); const FY = -8;
  const sg = new THREE.PlaneGeometry(80, 80, 60, 60); sg.rotateX(-Math.PI / 2); const sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) sp.setY(i, Math.sin(sp.getX(i) * 0.5) * 0.25 + Math.cos(sp.getZ(i) * 0.4) * 0.3); sg.computeVertexNormals();
  const sand = new THREE.Mesh(sg, mat('#EAC77E')); sand.position.y = FY; sand.receiveShadow = true; floor.add(sand);
  for (let i = 0; i < 40; i++) { const r = 0.15 + hash(i, 21) * 0.9; const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), mat(['#F2D9A0', '#E8B860', '#D8E8E0', '#F7A8CF'][i % 4])); const a = hash(i, 22) * 7, d = 3 + hash(i, 23) * 18; m.position.set(Math.cos(a) * d, FY + r * 0.4, Math.sin(a) * d - 4); m.rotation.set(i, i * 2, 0); m.castShadow = true; floor.add(m); }
  for (const [x, z, s] of [[-7, -6, 2.4], [8, -9, 3], [-12, -14, 4]]) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), mat('#6FB7B8')); m.scale.y = 0.6; m.position.set(x, FY + s * 0.3, z); m.castShadow = true; floor.add(m); }
  const grass = []; for (let i = 0; i < 22; i++) { const h = 3 + hash(i, 31) * 5; const m = new THREE.Mesh(new THREE.BoxGeometry(0.25, h, 0.06), mat(i % 3 ? '#2FB59A' : '#FFD23F')); m.geometry.translate(0, h / 2, 0); const a = hash(i, 32) * 7, d = 6 + hash(i, 33) * 14; m.position.set(Math.cos(a) * d, FY, Math.sin(a) * d - 6); floor.add(m); grass.push(m); }
  floor.visible = false;
  // polyp colony: a stolon on the floor with upright stalks; heads are small cups with a tentacle crown
  const colony = new THREE.Group(); colony.position.set(0, FY, 0); S.add(colony); const stalks = [];
  for (let i = 0; i < 7; i++) { const st = new THREE.Group(); const h = 2.2 + hash(i, 41) * 2.0; const a = (i - 3) * 0.5; st.position.set(Math.sin(a) * 1.6 + (i - 3) * 0.5, 0, Math.cos(a) * 0.8 - 0.6);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, h, 7), mat('#FF7AC4')); stem.geometry.translate(0, h / 2, 0); st.add(stem);
    const head = new THREE.Group(); head.position.y = h; const cup = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), mat('#FFD23F')); cup.scale.y = 1.3; head.add(cup);
    for (let k = 0; k < 9; k++) { const tt = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.55, 4), mat('#FFF0B0')); tt.geometry.translate(0, 0.27, 0); tt.position.y = 0.3; tt.rotation.set(0.9 * Math.cos(k * 0.7), k / 9 * Math.PI * 2, 0.9 * Math.sin(k * 0.7)); head.add(tt); }
    st.add(head); colony.add(st); stalks.push({ st, h, head }); }
  const stolon = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.12, 6, 30, Math.PI * 1.4), mat('#FF7AC4')); stolon.rotation.x = Math.PI / 2; stolon.position.y = 0.08; colony.add(stolon); colony.visible = false;
  // fish (a big silhouette passing overhead; it casts a shadow on the floor)
  const fish = new THREE.Group(); const fb = new THREE.Mesh(new THREE.SphereGeometry(6, 16, 10), mat('#1F2A44')); fb.scale.set(1.9, 0.75, 0.55); fish.add(fb); const tail = new THREE.Mesh(new THREE.ConeGeometry(3.4, 5, 4), mat('#1F2A44')); tail.rotation.z = Math.PI / 2; tail.position.x = -13; fish.add(tail);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 8), mat('#FFD23F')); eye.position.set(8, 1.2, 2.9); fish.add(eye); fb.castShadow = tail.castShadow = true; S.add(fish); fish.visible = false;
  return { scene: S, refs: { jelly },
    update(t, st = {}) { snow.userData.update(t); shafts.forEach((m, i) => { m.material.opacity = (0.16 + 0.08 * Math.sin(t * 0.6 + i * 1.3)) * (st.shafts ?? 1); m.position.x = -16 + i * 4 + Math.sin(t * 0.2 + i) * 0.8; });
      const bp = bubG.attributes.position; const bc = st.bubbleAt || [0, -4, 0]; for (let i = 0; i < NB; i++) { const life = ((t * (0.25 + hash(i, 51) * 0.3) + hash(i, 52)) % 1); bp.setXYZ(i, bc[0] + (hash(i, 53) - 0.5) * 14 + Math.sin(t * 2 + i) * 0.15, bc[1] + life * 22, bc[2] + (hash(i, 54) - 0.5) * 10); } bp.needsUpdate = true;
      floor.visible = !!st.floor; grass.forEach((m, i) => m.rotation.z = Math.sin(t * 1.2 + i) * 0.15);
      speck.visible = !!st.speck; if (st.speck) { speck.position.set(...st.speck.p); speck.rotation.set(t * 0.3, t * 0.5, 0); }
      const J = st.jelly; jelly.visible = !!J && (J.fold ?? 0) < 0.98; blob.visible = !!J && (J.fold ?? 0) > 0.02;
      if (J) { const f = J.fold || 0, s = (J.scale || 1); jelly.position.set(...J.p); jelly.scale.setScalar(s * (1 - f * 0.85)); jelly.rotation.set(Math.sin(t * 0.6) * 0.08 + (J.tilt || 0), t * 0.15, Math.cos(t * 0.5) * 0.06); jelly.userData.update(t, J.pulse ?? 1);
        blob.position.set(J.p[0], J.p[1] - 0.6 * f, J.p[2]); blob.scale.setScalar(Math.max(0.01, f) * s); blob.rotation.y = t * 0.2; }
      const pk = st.polyp || 0; colony.visible = pk > 0; stalks.forEach(({ st: g, head }, i) => { const u = clamp(pk * 1.6 - i * 0.09); g.scale.set(1, Math.max(0.01, u), 1); head.scale.setScalar(clamp(u * 1.2)); g.rotation.z = Math.sin(t * 0.8 + i) * 0.06; });
      const bk = st.buds; babies.forEach((b, i) => { b.visible = bk !== undefined && bk > i * 0.1; if (!b.visible) return; const s0 = stalks[(i * 2 + 1) % stalks.length]; const u = clamp((bk - i * 0.1) * 1.4); const base = new THREE.Vector3(); s0.head.getWorldPosition(base);
        b.position.set(base.x + Math.sin(i * 2 + t) * u * 1.2, base.y + 0.4 + u * u * 9, base.z + Math.cos(i * 1.7) * u * 0.8); b.scale.setScalar(0.3 + 0.7 * clamp(u * 3)); b.userData.update(t + i, 1.5); });
      fish.visible = st.fish !== undefined; if (fish.visible) { const k = st.fish; fish.position.set(-40 + 80 * k, 7 + Math.sin(k * 6) * 0.5, -2); fish.rotation.z = Math.sin(t * 3) * 0.03; tail.rotation.y = Math.sin(t * 8) * 0.4; } } };
}
export const SETS3D = { ocean };
