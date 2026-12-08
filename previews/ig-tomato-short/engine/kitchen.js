// kitchen.js: a dark modern kitchen set for "Dull blade vs 24 tomatoes". It's original and low-poly.
// Contents: a stone counter, a black board with 24 tomatoes (each built as two hemispheres, so it can fall open),
// 3 whetstones (400/1000/6000), a hanging paper sheet, a paper tube and the knife.
// State-driven by the timeline:
// - knife {p,r,edge,glint}
// - cutT (slow-mo cut clock)
// - roll (hook tomato)
// - bonk
// - slurry / sparkle (per stone)
// - paperT
// - tubeT
// - labels
import { THREE, mat, box, cyl, glowSprite, motes, hash } from './world.js';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const bounce = (u) => { const n = 7.5625, d = 2.75; if (u < 1 / d) return n * u * u; if (u < 2 / d) return n * (u -= 1.5 / d) * u + 0.75; if (u < 2.5 / d) return n * (u -= 2.25 / d) * u + 0.9375; return n * (u -= 2.625 / d) * u + 0.984375; };
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
export const BOARD = { x: 0.35, y: 0.93, z: 0.12 };
export const STONES = [{ x: -1.05, g: 400, c: '#b8683e' }, { x: -0.72, g: 1000, c: '#d6c29a' }, { x: -0.39, g: 6000, c: '#eeeae2' }];
export const PAPER = { x: 1.32, y: 1.62, z: 0.05 }; export const TUBE = { x: 1.0, z: 0.12 };
// tomato grid: 4 rows (z) x 6 cols (x); ripple order follows the sweep along x
export const TOM = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) TOM.push({ x: BOARD.x - 0.44 + c * 0.176 + (r % 2) * 0.025, z: BOARD.z - 0.23 + r * 0.153, c, r, i: TOM.length });

function kitchen() {
  const S = new THREE.Scene(); S.background = new THREE.Color('#0d0c10'); S.fog = new THREE.Fog('#0d0c10', 6, 16);
  S.add(new THREE.HemisphereLight('#c8c0d8', '#2a2018', 0.75));
  const key = new THREE.DirectionalLight('#ffe8cc', 2.1); key.position.set(1.5, 5, 3); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 4; key.shadow.bias = -0.0004;
  Object.assign(key.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4, near: 0.5, far: 12 }); key.target.position.set(0, 0.9, 0); S.add(key, key.target);
  const rim = new THREE.DirectionalLight('#8aa8ff', 0.6); rim.position.set(-3, 2.5, -3); S.add(rim);
  const g = new THREE.Group(); S.add(g);
  // room: dark floor, slate wall with vertical slats, upper cabinets with a warm LED strip, open shelves with jars
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), mat('#1a1816')); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  box(g, '#24232a', 8, 3.4, 0.1, 0, 0, -2.3); for (let i = 0; i < 30; i++) box(g, '#2c2b33', 0.05, 3.4, 0.04, -4 + i * 0.27, 0, -2.24, 0, { cast: false });
  for (let i = 0; i < 5; i++) { box(g, '#1d1e24', 0.95, 0.75, 0.38, -2.0 + i * 1.0, 1.95, -2.05); box(g, '#33343c', 0.03, 0.3, 0.02, -1.6 + i * 1.0, 2.1, -1.85, 0, { cast: false }); }
  box(g, '#ffcf8a', 5, 0.02, 0.05, 0, 1.94, -1.88, 0, { cast: false, emissive: '#ffb860', ei: 1.4 });
  for (let i = 0; i < 9; i++) cyl(g, ['#3a5a4a', '#6a4a2a', '#2a3a5a', '#7a6a4a'][i % 4], 0.06, 0.06, 0.18 + (i % 3) * 0.05, -2.2 + i * 0.5, 1.4, -2.15, 10);
  box(g, '#2a2620', 4.4, 0.04, 0.3, 0, 1.38, -2.12);
  // island counter: dark cabinets + light stone top
  box(g, '#202128', 3.4, 0.86, 0.86, 0, 0, 0); for (let i = 0; i < 6; i++) box(g, '#2a2b33', 0.02, 0.7, 0.02, -1.4 + i * 0.56, 0.08, 0.44, 0, { cast: false });
  box(g, '#d9d5cd', 3.5, 0.05, 0.95, 0, 0.86, 0); box(g, '#c8c4bc', 3.5, 0.012, 0.95, 0, 0.91, 0, 0, { cast: false });
  // back counter + pendant lamps
  box(g, '#1c1d22', 7, 0.9, 0.6, 0, 0, -1.95); box(g, '#cfcac0', 7, 0.04, 0.62, 0, 0.9, -1.95);
  const lamps = []; for (const x of [-1.0, 0.35, 1.3]) { cyl(g, '#111', 0.005, 0.005, 1.0, x, 2.3, 0.0, 4, { cast: false }); cyl(g, '#141418', 0.14, 0.05, 0.14, x, 2.16, 0, 14); const s = glowSprite('#ffd8a0', 0.9, 0.55); s.position.set(x, 2.14, 0); g.add(s); lamps.push(s); }
  // board
  box(g, '#121214', 1.25, 0.03, 0.74, BOARD.x, 0.9, BOARD.z); box(g, '#1e1e22', 1.25, 0.004, 0.74, BOARD.x, 0.93, BOARD.z, 0, { cast: false });
  // tomatoes: two halves around a pivot at the bottom contact point; cut faces textured with a cross-section
  const R = 0.075; const skin = new THREE.MeshLambertMaterial({ color: '#d8321f', emissive: '#3a0a04', emissiveIntensity: 0.25 });
  const faceT = canvasTex(256, 256, (k) => { const gr = k.createRadialGradient(128, 128, 20, 128, 128, 128); gr.addColorStop(0, '#ff8a5a'); gr.addColorStop(0.7, '#f0502e'); gr.addColorStop(1, '#c62a18'); k.fillStyle = gr; k.beginPath(); k.arc(128, 128, 126, 0, 7); k.fill();
    k.fillStyle = '#ffb08a'; k.beginPath(); k.arc(128, 128, 30, 0, 7); k.fill(); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.4; k.save(); k.translate(128 + Math.cos(a) * 66, 128 + Math.sin(a) * 66); k.rotate(a); k.fillStyle = '#ff7048'; k.beginPath(); k.ellipse(0, 0, 36, 26, 0, 0, 7); k.fill();
      k.fillStyle = '#ffd8a0'; for (let j = 0; j < 6; j++) { k.beginPath(); k.ellipse(-18 + j * 7, (j % 2 ? 6 : -6), 4.5, 3, 0.4, 0, 7); k.fill(); } k.restore(); }
    k.strokeStyle = '#ff9a70'; k.lineWidth = 6; for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.4 + Math.PI / 4; k.beginPath(); k.moveTo(128, 128); k.lineTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110); k.stroke(); } });
  const faceM = new THREE.MeshLambertMaterial({ map: faceT, emissive: '#5a1a0a', emissiveIntensity: 0.35 });
  const calyxM = mat('#3f7a2e');
  const toms = TOM.map((t) => { const root = new THREE.Group(); root.position.set(t.x, 0.93, t.z); g.add(root); const halves = [];
    for (const side of [1, -1]) { const piv = new THREE.Group(); piv.position.set(0, 0, side * 0.002); root.add(piv); const h = new THREE.Group(); h.position.y = R * 0.92; piv.add(h);
      const sp = new THREE.Mesh(new THREE.SphereGeometry(R, 18, 12, side > 0 ? 0 : Math.PI, Math.PI), skin); sp.scale.y = 0.88; sp.castShadow = true; h.add(sp);
      const fc = new THREE.Mesh(new THREE.CircleGeometry(R * 0.98, 24), faceM); fc.scale.y = 0.88; if (side > 0) fc.rotation.y = Math.PI; fc.position.z = side * 0.0005; h.add(fc);
      const cx = new THREE.Mesh(new THREE.ConeGeometry(R * 0.35, R * 0.18, 5, 1, false, side > 0 ? 0 : Math.PI, Math.PI), calyxM); cx.position.y = R * 0.9; h.add(cx);
      halves.push({ piv, side }); }
    return { root, halves, t }; });
  // juice droplets (instanced)
  const ND = 12; const drops = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.006, 1), new THREE.MeshLambertMaterial({ color: '#ff5a32', emissive: '#8a1a08', emissiveIntensity: 0.6 }), TOM.length * ND); drops.frustumCulled = false; S.add(drops); const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V1 = new THREE.Vector3(), SC = new THREE.Vector3();
  // whetstones on wooden bases, slurry film, sparkle glints, floating grit labels
  const stones = STONES.map((st, i) => { const grp = new THREE.Group(); grp.position.set(st.x, 0.91, 0.1); grp.scale.setScalar(1.4); g.add(grp); box(grp, '#5a3a24', 0.25, 0.025, 0.1, 0, 0, 0); box(grp, st.c, 0.22, 0.035, 0.075, 0, 0.025, 0);
    const sl = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.07), new THREE.MeshLambertMaterial({ color: i ? '#c8b89a' : '#8a4a2a', transparent: true, opacity: 0, emissive: '#222', depthWrite: false })); sl.rotation.x = -Math.PI / 2; sl.position.y = 0.0615; grp.add(sl);
    const sparks = []; for (let j = 0; j < 5; j++) { const s = glowSprite('#ffffff', 0.03, 0); s.position.set(-0.09 + j * 0.045, 0.07, (hash(j, i) - 0.5) * 0.05); grp.add(s); sparks.push(s); }
    const lt = canvasTex(256, 128, (k) => { k.font = '86px Lilita'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineWidth = 14; k.strokeStyle = '#140A1A'; k.strokeText(String(st.g), 128, 66); k.fillStyle = '#FFD93A'; k.fillText(String(st.g), 128, 66); });
    const lab = new THREE.Sprite(new THREE.SpriteMaterial({ map: lt, transparent: true, depthTest: false, fog: false, toneMapped: false })); lab.scale.set(0.16, 0.08, 1); lab.position.set(0, 0.17, 0); lab.renderOrder = 20; grp.add(lab);
    return { grp, sl, sparks, lab }; });
  // hanging paper (8 pieces that read as one sheet until the cut) + rod; paper tube (two half shells)
  box(g, '#3a3a40', 0.02, 0.85, 0.02, PAPER.x - 0.22, 0.91, PAPER.z); box(g, '#3a3a40', 0.02, 0.85, 0.02, PAPER.x + 0.22, 0.91, PAPER.z); box(g, '#3a3a40', 0.46, 0.015, 0.015, PAPER.x, 1.66, PAPER.z, 0, { cast: false });
  const papM = new THREE.MeshLambertMaterial({ color: '#f4efe4', side: THREE.DoubleSide, emissive: '#2a2622' }); const pieces = []; const PW = 0.3, PH = 0.4;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(PW / 2, PH / 4), papM); m.castShadow = true; const home = [PAPER.x - PW / 4 + c * PW / 2, PAPER.y - PH / 8 - r * PH / 4, PAPER.z]; m.position.set(...home); g.add(m); pieces.push({ m, home, c, r, k: r * 2 + c }); }
  const tube = []; for (const side of [0, 1]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.3, 20, 1, true, side * Math.PI + Math.PI / 2, Math.PI), papM); m.castShadow = true; const piv = new THREE.Group(); piv.position.set(TUBE.x, 0.91, TUBE.z); m.position.y = 0.15; piv.add(m); g.add(piv); tube.push({ piv, side }); }
  // knife: handle at origin, blade along +x; edge strip + glint for the "sharpness" read
  const knife = new THREE.Group(); knife.scale.setScalar(1.5); S.add(knife); box(knife, '#2a1a12', 0.13, 0.024, 0.02, -0.065, -0.012, 0); box(knife, '#c8a050', 0.012, 0.03, 0.024, 0.002, -0.015, 0, 0, { cast: false });
  const bladeShape = new THREE.Shape(); bladeShape.moveTo(0, 0.014); bladeShape.lineTo(0.27, 0.012); bladeShape.quadraticCurveTo(0.31, 0.006, 0.33, -0.018); bladeShape.lineTo(0.0, -0.03); bladeShape.lineTo(0, 0.014);
  const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(bladeShape, { depth: 0.003, bevelEnabled: false }), new THREE.MeshLambertMaterial({ color: '#b8bec8', emissive: '#4a5260', emissiveIntensity: 0.7 })); blade.position.z = -0.0015; blade.castShadow = true; knife.add(blade);
  const edgeM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.1, fog: false, toneMapped: false }); const edge = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.0035, 0.0045), edgeM); edge.position.set(0.155, -0.026, 0); edge.rotation.z = 0.03; knife.add(edge);
  const glint = glowSprite('#ffffff', 0.12, 0); glint.position.set(0.24, -0.02, 0.01); knife.add(glint); const streak = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.003), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, fog: false, depthWrite: false })); streak.position.copy(glint.position); knife.add(streak);
  const dust = motes(S, { n: 120, box: [4, 2, 2], center: [0, 1.4, -0.3], color: '#ffe2b0', size: 0.012, rise: 0.03, seed: 7, opacity: 0.45 });
  return { scene: S, split: ['#ffcf9a', '#2a2a6a'], bloom: 0.42, refs: { knife },
    update(t, st = {}) { dust.userData.update(t); lamps.forEach((s, i) => s.material.opacity = 0.5 + 0.04 * Math.sin(t * 2 + i));
      // knife
      const kn = st.knife; knife.visible = !!kn; if (kn) { knife.position.set(...kn.p); knife.rotation.set(...kn.r); edgeM.opacity = 0.08 + 0.85 * (kn.edge || 0); glint.material.opacity = kn.glint || 0; glint.scale.setScalar(0.02 + 0.05 * (kn.glint || 0)); streak.material.opacity = 0.5 * (kn.glint || 0); streak.rotation.z = t * 0.6; }
      // tomatoes
      const ct = st.cutT; const bonk = st.bonk || 0;
      toms.forEach(({ root, halves, t: tm }, i) => { let x = tm.x, rz = 0;
        if (st.roll && i === 5) { const k = st.roll; x += k * 0.5; rz = -k * 0.5 / 0.075; }
        root.position.set(x, 0.93, tm.z); root.rotation.set(0, 0, rz); const sq = 1 - bonk * 0.12 * Math.sin(t * 40 + i); root.scale.set(1 + (1 - sq) * 0.6, sq, 1 + (1 - sq) * 0.6);
        const u = ct === undefined ? 0 : clamp((ct - tm.c * 0.13 - tm.r * 0.035 - hash(i, 3) * 0.03) / 0.5);
        halves.forEach(({ piv, side }) => { const e = bounce(u); piv.rotation.x = side * e * (Math.PI / 2 - 0.08); piv.position.z = side * (0.002 + e * 0.032); });
        for (let j = 0; j < ND; j++) { const id = i * ND + j; const life = ct === undefined ? -1 : (ct - tm.c * 0.13 - tm.r * 0.035 - hash(i, 3) * 0.03) - hash(id, 5) * 0.08;
          if (life < 0 || life > 0.9) { M4.makeScale(0, 0, 0); drops.setMatrixAt(id, M4); continue; } const vx = (hash(id, 6) - 0.5) * 0.25, vy = 0.35 + hash(id, 7) * 0.45, vz = (hash(id, 8) - 0.5) * 0.5;
          V1.set(x + vx * life, 1.0 + vy * life - 1.6 * life * life, tm.z + vz * life); if (V1.y < 0.935) V1.y = 0.935; const s = (1 - life / 0.9) * (0.7 + hash(id, 9) * 0.9); SC.set(s, s * (1 + 0.6 * Math.abs(vy - 3.2 * life)), s); M4.compose(V1, Q, SC); drops.setMatrixAt(id, M4); } });
      drops.instanceMatrix.needsUpdate = true;
      // stones
      stones.forEach((s, i) => { const sl = (st.slurry || [])[i] || 0, sp = (st.sparkle || [])[i] || 0; s.sl.material.opacity = 0.55 * sl; s.sparks.forEach((g2, j) => { const ph = Math.max(0, Math.sin(t * 7 + j * 2.1 + i)); g2.material.opacity = sp * ph * ph; g2.scale.setScalar(0.015 + 0.04 * sp * ph); }); s.lab.visible = !!(st.labels && st.labels[i]); if (s.lab.visible) s.lab.material.opacity = st.labels[i]; });
      // paper sheet: pieces drift apart after the cut (slow)
      const pt = st.paperT; pieces.forEach(({ m, home, c, r, k }) => { if (pt === undefined || pt < 0) { m.position.set(...home); m.rotation.set(0, 0, 0); return; } const d = pt, sx = c ? 1 : -1;
        m.position.set(home[0] + sx * (0.02 + d * 0.06 * (1 + r * 0.3)), home[1] - d * d * 0.12 * (1 + hash(k, 11)) - d * 0.02, home[2] + (hash(k, 12) - 0.5) * d * 0.2); m.rotation.set((hash(k, 13) - 0.5) * d * 2, (hash(k, 14) - 0.5) * d * 3, sx * d * (0.6 + hash(k, 15))); });
      const tt = st.tubeT; tube.forEach(({ piv, side }) => { const u = tt === undefined || tt < 0 ? 0 : clamp(tt / 0.8); const e = bounce(u); piv.rotation.z = (side ? -1 : 1) * e * 1.2; piv.position.x = TUBE.x + (side ? 1 : -1) * e * 0.06; });
    } };
}
export const SETS3D = { kitchen };
