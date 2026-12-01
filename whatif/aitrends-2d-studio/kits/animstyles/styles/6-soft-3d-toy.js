// 6. Soft 3D toy cartoon — the Toon 3D look pushed further: a rounder, squashier vinyl-toy guy built from capsules and
// spheres on the shared rig (same joint angles, turned 3/4 to camera), oversized eyes with highlights and lids, sculpted
// brows and a morphing mouth driven by the TTS envelope, whole-body squash & stretch exaggerated 1.3x, a fresnel rim
// light on every material, soft shadows, pastel set (rolling hills, lollipop trees, puffy clouds), 3D dust puffs,
// orbiting 3D stars and a camera shake on impact.
import * as THREE from 'three';
import { pose, fk, peel, T, LEN, prog, E, clamp, lerp } from '../rig.js';
import { CAM } from '../draw2d.js';
const U = 1 / 100;                                   // 100 rig px = 1 unit
const toY = py => (1460 - py) * U, toX = px => (px - 540) * U;
function rimMat(color, o = {}) {
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: o.rough ?? 0.45, metalness: 0, ...(o.emissive ? { emissive: new THREE.Color(o.emissive), emissiveIntensity: o.ei ?? 0.4 } : {}) });
  const rim = new THREE.Color(o.rim || '#cfe8ff');
  m.onBeforeCompile = (sh) => { sh.uniforms.uRim = { value: rim }; sh.fragmentShader = 'uniform vec3 uRim;\n' + sh.fragmentShader.replace('#include <dithering_fragment>',
    '#include <dithering_fragment>\n float fr = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.6); gl_FragColor.rgb += uRim * fr * ' + (o.rimK ?? 0.55).toFixed(2) + ';'); };
  return m;
}
export default {
  id: '6-soft-3d-toy', name: 'Soft 3D toy cartoon', fps: 24,
  setup(cv) {
    const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(1080, 1920, false);
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
    const scene = new THREE.Scene();
    const sky = document.createElement('canvas'); sky.width = 4; sky.height = 256; const sg = sky.getContext('2d'); const gr = sg.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#7ec8ff'); gr.addColorStop(0.7, '#cfeaff'); gr.addColorStop(1, '#fff1dc'); sg.fillStyle = gr; sg.fillRect(0, 0, 4, 256);
    scene.background = new THREE.CanvasTexture(sky); scene.background.colorSpace = THREE.SRGBColorSpace;
    const cam = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.5, 200); 
    scene.add(new THREE.HemisphereLight('#dff0ff', '#7aa060', 1.3));
    const key = new THREE.DirectionalLight('#fff4e0', 2.6); key.position.set(-6, 14, 12); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -8, right: 8, top: 10, bottom: -4, near: 1, far: 50 }); key.shadow.radius = 6; key.shadow.bias = -0.0005; scene.add(key);
    const back = new THREE.DirectionalLight('#bfe0ff', 1.6); back.position.set(4, 6, -10); scene.add(back);
    const S = (m) => { m.castShadow = m.receiveShadow = true; return m; };
    // set
    const ground = S(new THREE.Mesh(new THREE.PlaneGeometry(240, 240), rimMat('#8fd46a', { rough: 0.9, rimK: 0 }))); ground.rotation.x = -Math.PI / 2; ground.position.z = 0; scene.add(ground);
    for (const [x, z, r, c] of [[-6, -14, 7, '#7cc95a'], [3, -18, 9, '#6cbf55'], [10, -13, 6, '#86d064'], [-12, -20, 10, '#74c45c']]) { const h = S(new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), rimMat(c, { rough: 0.9, rimK: 0.25 }))); h.scale.y = 0.45; h.position.set(x, -0.5, z); scene.add(h); }
    for (const [x, z, s] of [[-3.6, -3, 1], [-5.6, -5, 0.8], [4.6, -6, 0.9]]) { const tr = S(new THREE.Mesh(new THREE.CylinderGeometry(0.18 * s, 0.24 * s, 2.4 * s, 12), rimMat('#a8744a'))); tr.position.set(x, 1.2 * s, z); scene.add(tr);
      const cn = S(new THREE.Mesh(new THREE.SphereGeometry(1.2 * s, 32, 20), rimMat('#4fbf6a', { rimK: 0.5 }))); cn.position.set(x, 3.0 * s, z); scene.add(cn); }
    const cloudM = rimMat('#ffffff', { emissive: '#ffffff', ei: 0.35, rimK: 0.2 });
    for (const [x, y, z] of [[-3, 13, -12], [3.5, 15.5, -14]]) for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), cloudM); c.position.set(x + i * 1.0 - 1.5, y + Math.sin(i * 2) * 0.3, z); c.scale.setScalar(0.9 + (i % 2) * 0.4); scene.add(c); }
    // ---- the guy
    const MAT = { skin: rimMat('#ffc9a0', { rough: 0.5, rim: '#ffe6d0' }), shirt: rimMat('#ff6b4a'), pants: rimMat('#4a7cff'), shoe: rimMat('#ffffff', { rough: 0.35 }), hair: rimMat('#5b3420'), white: rimMat('#ffffff', { rough: 0.15, rimK: 0.1 }), black: new THREE.MeshStandardMaterial({ color: '#141018', roughness: 0.15 }), mouth: new THREE.MeshStandardMaterial({ color: '#5a1622', roughness: 0.6 }), tongue: rimMat('#ff7a88') };
    const root = new THREE.Group(), yaw = new THREE.Group(); yaw.rotation.y = -0.85; root.add(yaw); scene.add(root);
    const cap = (m, r) => { const o = S(new THREE.Mesh(new THREE.CapsuleGeometry(r, 1, 8, 20), m)); yaw.add(o); return o; };
    const placeSeg = (o, a, b, z, r) => { const ax = a[0] * U * 1.32, ay = a[1] * U * 1.32, bx = b[0] * U * 1.32, by = b[1] * U * 1.32; o.position.set((ax + bx) / 2, (ay + by) / 2, z); const L = Math.hypot(bx - ax, by - ay); o.scale.set(1, Math.max(0.01, L) / 1, 1); o.rotation.set(0, 0, Math.atan2(by - ay, bx - ax) - Math.PI / 2); };
    // capsule geometry length 1 + 2r: scale.y stretches the whole thing; good enough for chunky toy limbs
    const limbs = { aBu: cap(MAT.shirt, 0.27), aBl: cap(MAT.skin, 0.21), lBu: cap(MAT.pants, 0.32), lBl: cap(MAT.pants, 0.29), aFu: cap(MAT.shirt, 0.27), aFl: cap(MAT.skin, 0.21), lFu: cap(MAT.pants, 0.32), lFl: cap(MAT.pants, 0.29) };
    const handB = S(new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 16), MAT.skin)), handF = handB.clone(), thumb = S(new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.18, 6, 12), MAT.skin)); handF.add(thumb); thumb.position.set(0.05, 0.25, 0.08); yaw.add(handB, handF);
    const shoeB = S(new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 16), MAT.shoe)), shoeF = shoeB.clone(); shoeB.scale.set(1.5, 0.75, 1); shoeF.scale.set(1.5, 0.75, 1); yaw.add(shoeB, shoeF);
    const body = S(new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), MAT.shirt)); yaw.add(body);
    const belt = S(new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45), MAT.pants)); body.add(belt); belt.scale.setScalar(1.02);
    const head = new THREE.Group(); yaw.add(head); const HR = 1.3;
    head.add(S(new THREE.Mesh(new THREE.SphereGeometry(HR, 48, 32), MAT.skin)));
    const nose = S(new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 16), MAT.skin)); nose.position.set(HR * 0.9, -0.12, 0.5); head.add(nose);
    const ear = S(new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14), MAT.skin)); ear.position.set(-0.3, -0.05, -HR * 0.95); ear.scale.set(0.8, 1.1, 0.5); head.add(ear);
    for (const [x, y, z, s] of [[-0.4, 1.2, 0, 0.62], [0.3, 1.32, 0.15, 0.52], [-0.9, 0.9, -0.1, 0.55], [0.75, 1.05, 0.35, 0.4], [-0.2, 1.1, -0.6, 0.5]]) { const h = S(new THREE.Mesh(new THREE.SphereGeometry(s, 20, 14), MAT.hair)); h.position.set(x, y, z); head.add(h); }
    const eyes = [[0.62, 0.3, 0.88], [1.08, 0.33, 0.22]].map(([x, y, z], i) => {
      const g = new THREE.Group(); g.position.set(x, y, z); g.lookAt(new THREE.Vector3(x, y, z).multiplyScalar(3)); head.add(g);
      const wht = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 20), MAT.white); wht.scale.set(1, 1.25, 0.6); g.add(wht);
      const pup = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), MAT.black); pup.position.z = 0.2; pup.scale.set(1, 1.15, 0.6); g.add(pup);
      const hl = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff' })); hl.position.set(0.07, 0.09, 0.15); pup.add(hl);
      const lid = new THREE.Mesh(new THREE.SphereGeometry(0.45, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2), MAT.skin); g.add(lid);
      const brow = S(new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.34, 6, 12), MAT.hair)); brow.rotation.z = Math.PI / 2; head.add(brow);
      return { g, wht, pup, lid, brow, base: [x, y, z], i }; });
    const mouthG = new THREE.Group(); mouthG.position.set(1.0, -0.6, 0.62); mouthG.lookAt(new THREE.Vector3(1.0, -0.6, 0.62).multiplyScalar(3)); head.add(mouthG);
    const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 16), MAT.mouth); mouthG.add(mouth); const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 12), MAT.tongue); tongue.position.set(0, -0.08, 0.05); mouth.add(tongue);
    // peel, dust, stars
    const peelG = new THREE.Group(); scene.add(peelG); const yel = rimMat('#ffd83a', { rim: '#fff5c0' });
    for (const a of [-1.2, 1.15, 0]) { const l = S(new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), yel)); l.scale.set(0.7, 1.7, 0.35); l.position.set(Math.sin(a) * 0.32, Math.cos(a) * 0.32, 0); l.rotation.z = -a; peelG.add(l); }
    const stem = S(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.25), rimMat('#6b4a1e'))); stem.position.y = -0.18; peelG.add(stem);
    const dustM = new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: 1, transparent: true }); const dust = [...Array(18)].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 12), dustM.clone()); scene.add(d); d.visible = false; return d; });
    const starShape = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.22 : 0.5; i ? starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r) : starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const starG = new THREE.ExtrudeGeometry(starShape, { depth: 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }); const starM = rimMat('#ffd21f', { emissive: '#ffb000', ei: 0.6 });
    const stars = [...Array(4)].map(() => { const s = new THREE.Mesh(starG, starM); scene.add(s); return s; });
    return { render(t) {
      const P = pose(t);
      // push squash & stretch further than the 2D styles
      P.sy = 1 + (P.sy - 1) * 1.3; P.sx = 1 + (P.sx - 1) * 1.3;
      { const k = prog(t, 4.25, 4.6) * (1 - prog(t, T.flop + 0.25, T.flop + 0.5)); P.aFs -= 10 * k; }   // 3/4 view: keep the thumbs-up clear of the face
      const F = fk(P), J = F.local;
      root.position.set(toX(P.x), P.y * U * 1.32, 0); root.rotation.z = P.rot * Math.PI / 180; root.scale.set(P.sx, P.sy, (P.sx + P.sy) / 2);
      // body: an egg from hip to neck
      const n = J.neck; body.position.set(n[0] * U * 0.66, n[1] * U * 0.6, 0); body.scale.set(1.12, 1.45, 1.0); body.rotation.z = -P.torso * Math.PI / 180;
      head.position.set(J.head[0] * U * 1.32, J.head[1] * U * 1.32 + 0.05, 0); head.rotation.z = J.headAng * Math.PI / 180;
      const zB = -0.45, zF = 0.45;
      placeSeg(limbs.aBu, J.armB.sh, J.armB.el, zB); placeSeg(limbs.aBl, J.armB.el, J.armB.hand, zB);
      placeSeg(limbs.aFu, J.armF.sh, J.armF.el, zF); placeSeg(limbs.aFl, J.armF.el, J.armF.hand, zF);
      placeSeg(limbs.lBu, J.legB.hip, J.legB.knee, zB * 0.7); placeSeg(limbs.lBl, J.legB.knee, J.legB.foot, zB * 0.7);
      placeSeg(limbs.lFu, J.legF.hip, J.legF.knee, zF * 0.7); placeSeg(limbs.lFl, J.legF.knee, J.legF.foot, zF * 0.7);
      for (const o of Object.values(limbs)) o.scale.y = Math.max(0.05, o.scale.y - 0.3);
      const sp = (o, p, z) => o.position.set(p[0] * U * 1.32, p[1] * U * 1.32, z);
      sp(handB, J.armB.hand, zB); sp(handF, J.armF.hand, zF); handF.rotation.z = P.thumb > 0 ? 0 : J.armF.ang * Math.PI / 180 + Math.PI; thumb.visible = P.thumb > 0; thumb.scale.setScalar(1.4);
      const mid = (L) => [(L.foot[0] + L.toe[0]) / 2, (L.foot[1] + L.toe[1]) / 2];
      sp(shoeB, mid(J.legB), zB * 0.7); shoeB.rotation.z = Math.atan2(J.legB.toe[1] - J.legB.foot[1], J.legB.toe[0] - J.legB.foot[0]); sp(shoeF, mid(J.legF), zF * 0.7); shoeF.rotation.z = Math.atan2(J.legF.toe[1] - J.legF.foot[1], J.legF.toe[0] - J.legF.foot[0]);
      // face
      for (const e of eyes) { const open = P.squint > 0.5 ? 0.12 : Math.max(0.06, P.eyeOpen), wide = 1 + 0.3 * P.eyeWide;
        e.g.scale.set(wide, wide, wide); e.wht.scale.set(1, 1.25, 0.6);
        e.lid.rotation.x = -Math.PI / 2 + (1 - open) * 0.0; e.lid.scale.set(1, 1, 1); e.lid.position.set(0, 0, 0); e.lid.rotation.set(Math.PI * (0.5 - 0.5 * open) - Math.PI / 2 + 0.0, 0, 0); e.lid.visible = open < 0.95; e.lid.scale.set(1.02, 1.27, 0.64);
        const dz = P.dizzy > 0.5 ? [Math.cos(t * 14 + e.i * 3) * 0.14, Math.sin(t * 14 + e.i * 3) * 0.14] : [P.lookX * 0.12, P.lookY * 0.14];
        e.pup.position.set(dz[0], dz[1], 0.2); e.pup.visible = open > 0.15;
        e.brow.position.set(e.base[0] - 0.05, e.base[1] + 0.68 + 0.22 * P.browRaise + 0.12 * P.eyeWide, e.base[2] + 0.08); e.brow.rotation.set(0, e.i ? 0.4 : -0.5, Math.PI / 2 + (e.i ? -1 : 1) * 0.35 * P.browTilt); }
      // the open eyelid: a hemisphere rotated down over the eye as it closes
      for (const e of eyes) { const open = P.squint > 0.5 ? 0.12 : Math.max(0.04, P.eyeOpen); e.lid.rotation.set(-Math.PI / 2 + Math.PI * (1 - open) * 0.5 - 0.0, 0, 0); }
      const w = 1.0 + 0.5 * (P.mouthWide || 0) - 0.35 * P.mouthRound, h = 0.2 + 1.2 * P.mouthOpen;
      mouth.scale.set(w, h, 0.45); mouth.position.y = 0.04 * P.smile; mouthG.rotation.z = 0; tongue.visible = P.mouthOpen > 0.3;
      // peel
      const pe = peel(t); peelG.position.set(toX(pe.x), toY(pe.y) + 0.12, 0.6); peelG.rotation.set(0.3, 0, -pe.rot * Math.PI / 180); 
      // dust puffs (3D spheres) at slip / land / flop
      let di = 0; for (const [x, t0, sz] of [[560, T.slip, 0.6], [700, T.land, 1.3], [640, T.flop + 0.2, 0.7]]) { const a = t - t0; for (let i = 0; i < 6; i++, di++) { const d = dust[di]; d.visible = a > 0 && a < 0.8; if (!d.visible) continue; const k = a / 0.8, ang = Math.PI + i / 5 * Math.PI;
        d.position.set(toX(x) + Math.cos(ang) * (0.4 + 2.2 * E.out(k)) * sz * 1.3, 0.25 + Math.sin(ang) * -0.5 * k * sz + 0.3 * k, 0.8 + (i % 2) * 0.6); d.scale.setScalar((1.1 - 0.7 * k) * sz * 1.2); d.material.opacity = 1 - k; } }
      // stars orbit the head
      const sk = clamp((t - T.land - 0.3) * 3); const hw = new THREE.Vector3(); head.getWorldPosition(hw);
      stars.forEach((s, i) => { s.visible = sk > 0; const a = t * 4.2 + i * Math.PI / 2; s.position.set(hw.x + Math.cos(a) * 1.5 * sk, hw.y + 1.9 + Math.sin(a * 2) * 0.1, Math.sin(a) * 1.0 * sk); s.rotation.set(0, a * 2, a); s.scale.setScalar(sk * (1.1 + 0.25 * Math.sin(a))); });
      const shk = CAM(t).shake * U;
      cam.position.set(0.2 + shk, 5.7 + shk * 0.6, 30.5); cam.lookAt(0.2, 4.7, 0);
      R.render(scene, cam);
    } };
  },
};
